import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setImmediate as settle } from 'node:timers/promises';
import { JSDOM } from 'jsdom';
import { mount } from '../ui/screen.js';
import {
  discover,
  enroll,
  report,
  follow,
  processEvent,
  stopWatching,
  overview,
  evidence,
} from '../src/workflow.js';
import { sampleStep } from '../src/sample.js';

const now = new Date('2026-11-29T12:00:00Z');
test.beforeEach((t) => t.mock.timers.enable({ apis: ['Date'], now }));
function memory() {
  const records = new Map();
  const generations = new Map();
  return {
    records,
    get: async (k) => structuredClone(records.get(k)),
    async set(k, v, opts) {
      if (opts?.keyPolicy === 'FAIL_IF_EXISTS' && records.has(k)) throw Error('exists');
      records.set(k, structuredClone(v));
    },
    async delete(k) {
      records.delete(k);
    },
    async reserve(entries, g) {
      if (entries.some(([k]) => records.has(k))) throw Error('exists');
      for (const [k, v] of entries) {
        records.set(k, structuredClone(v));
        generations.set(k, g);
      }
    },
    async release(keys, g) {
      if (keys.some((k) => generations.get(k) !== g)) throw Error('stale');
      for (const k of keys) {
        records.delete(k);
        generations.delete(k);
      }
    },
  };
}
const heading = (text) => ({ kind: 'heading', text });
const paragraph = (text) => ({ kind: 'paragraph', text });
function environment() {
  const store = memory();
  const source = new Map(),
    issues = new Map(),
    markers = new Map(),
    links = new Map();
  const origin = 'https://test.invalid';
  const denied = new Set();
  let writes = 0;
  const issue = (i, title) => {
    issues.set(i, {
      id: i,
      key: 'LAB-' + i,
      fields: { summary: title, project: { id: '99' }, subtasks: [] },
    });
    links.set(i, []);
  };
  const publish = (i, blocks) => {
    const versions = source.get(i) ?? [];
    versions.push({
      id: i,
      version: versions.length + 1,
      url: origin + '/wiki/' + i,
      title: 'Page ' + i,
      modified: now.toISOString(),
      blocks,
    });
    source.set(i, versions);
  };
  issue('1', 'Hearth Yard West');
  issue('2', 'Hearth Yard West Annex');
  const tour = [
    heading('Visits 2026-11-02 · UTC'),
    heading('Plover Bindery — Passed'),
    paragraph('Our delivery truck arrives Friday at 2 pm.'),
  ];
  publish('10', tour);
  const base = [
    heading('Landlord · UTC'),
    heading('Effective 2026-11-01'),
    paragraph('The Friday dock is closed.'),
  ];
  const revision = [
    heading('Effective 2026-11-12'),
    paragraph('Friday dock hours run from noon to 5 pm.'),
  ];
  publish('20', base);
  links.set('1', ['10', '20']);
  const api = {
    async getIssue(i) {
      if (!issues.has(i) || denied.has(i)) throw Error('Source unavailable.');
      return structuredClone(issues.get(i));
    },
    async mayEdit(i) {
      if (denied.has('edit' + i)) throw Error('Editing requires permission.');
    },
    async links(item) {
      const pages = [...links.get(item.id)];
      return { origin, pages, webPages: pages, descriptionPages: [], mirrorOnlyPages: [] };
    },
    async page(i, _origin, { version } = {}) {
      if (denied.has(i)) throw Error('Source unavailable.');
      const versions = source.get(i);
      return structuredClone(version ? versions[version - 1] : versions.at(-1));
    },
    async issueType(_p, sub) {
      return sub ? '4' : '3';
    },
    async createIssue(fields, marker) {
      writes++;
      const i = String(100 + writes);
      issue(i, fields.summary);
      markers.set(i, marker);
      if (fields.parent) {
        issues.get(i).fields.parent = { id: fields.parent.id };
        issues.get(fields.parent.id).fields.subtasks.push({ id: i });
      }
      return { id: i };
    },
    async markerFor(i) {
      return markers.get(i);
    },
    async openIssue(i) {
      await this.getIssue(i);
      return origin + '/browse/' + i;
    },
    async followUp(i, parentId) {
      if (denied.has(i) || issues.get(i)?.fields.parent?.id !== parentId) return null;
      return { key: issues.get(i).key, status: 'To Do', url: await this.openIssue(i) };
    },
    async space() {
      return '81';
    },
    async createPage(s, title, value) {
      const i = String(40 + source.size);
      publish(i, [paragraph(value)]);
      return { id: i };
    },
    async linkPage(i, p) {
      if (!links.get(i).includes(p)) links.get(i).push(p);
    },
    async findSamplePage() {},
    async findSampleIssue() {},
  };
  return {
    api,
    store,
    publish,
    issues,
    links,
    denied,
    source,
    markers,
    base,
    revision,
    tour,
    writes: () => writes,
  };
}
async function watched(f) {
  await enroll(f.api, f.store, '1', ['10'], '20');
  f.publish('20', [...f.base, ...f.revision]);
  return report(f.api, f.store, '1', { now });
}

test('Broker uses the panel with original records, checks a published edit and approves one follow-up', async (t) => {
  const f = environment();
  const html = await readFile(new URL('../ui/index.html', import.meta.url), 'utf8');
  const dom = new JSDOM(html, { pretendToBeVisual: true });
  const { document, Option } = dom.window;
  Object.assign(globalThis, { document, Option });
  const root = document.getElementById('app');
  const visited = [];
  const services = {
    report: () => overview(f.api, f.store, '1'),
    discover: () => discover(f.api, '1'),
    enroll: ({ notes, circular }) => enroll(f.api, f.store, '1', notes, circular),
    evidence: (args) => evidence(f.api, f.store, '1', args),
    approve: (args) => follow(f.api, f.store, '1', args),
  };
  const dispose = mount(root, (name, args) => services[name](args), (url) => visited.push(url));
  t.after(() => {
    dispose();
    dom.window.close();
    delete globalThis.document;
    delete globalThis.Option;
  });
  async function click(label) {
    const target = [...root.querySelectorAll('button, a')].find((node) => node.textContent === label);
    assert.ok(target, label);
    target.click();
    await settle();
  }
  async function openDecision() {
    const row = root.querySelector('section.group .row');
    assert.ok(row);
    const toggled = new Promise((resolve) => row.addEventListener('toggle', resolve, { once: true }));
    row.open = true;
    await toggled;
    await settle();
  }
  await settle();
  assert.equal(root.querySelector('h1').textContent, 'Watch this property');
  await click('Use my own data');
  root.querySelector('input[value="10"]').checked = true;
  root.querySelector('select').value = '20';
  await click('Watch this unit');
  assert.match(root.textContent, /Unchanged \(1\)/);

  f.publish('20', [...f.base, ...f.revision]);
  await click('Recheck now');
  assert.match(root.textContent, /Call back/);
  await openDecision();
  assert.equal(root.querySelector('blockquote').textContent, f.tour.at(-1).text);
  assert.match(root.textContent, /Page 20 · v2/);
  assert.equal(f.writes(), 0);
  await click('Create follow-up');
  assert.equal(f.writes(), 0);
  await click('Approve and create');
  await click('Open Jira follow-up');
  await click('Recheck now');
  await openDecision();
  assert.doesNotMatch(root.textContent, /Create follow-up/);
  assert.match(root.textContent, /LAB-101 · To Do/);
  await click('Open Jira follow-up');
  assert.equal(f.writes(), 1);
  assert.equal(visited.length, 2);
  assert.equal(visited[0], visited[1]);

  f.denied.add('10');
  await click('Recheck now');
  assert.equal(root.querySelector('h1').textContent, 'Evidence unavailable');
  assert.doesNotMatch(root.textContent, /Plover Bindery|Call back|Unchanged \(1\)/);
});
test('Collapsed rows exclude excerpts; expanding after permission revocation returns no detail', async () => {
  const f = environment();
  await watched(f);
  const view = await overview(f.api, f.store, '1');
  assert.deepEqual(Object.keys(view.rows[0]).sort(), [
    'client',
    'group',
    'key',
    'status',
    'summary',
  ]);
  const selection = { rowKey: view.rows[0].key, signature: view.signature };
  assert.equal((await evidence(f.api, f.store, '1', selection)).quotes[0], f.tour.at(-1).text);
  f.denied.add('10');
  await assert.rejects(evidence(f.api, f.store, '1', selection));
});
test('A revoked task view after creation never frees the creation reservation', async () => {
  const f = environment(),
    r = await watched(f);
  const approval = { rowKey: r.rows[0].key, signature: r.signature };
  const open = f.api.openIssue.bind(f.api);
  f.api.openIssue = async () => {
    const err = Error('View denied.');
    err.definitelyRejected = true;
    throw err;
  };
  await assert.rejects(follow(f.api, f.store, '1', approval));
  f.api.openIssue = open;
  assert.ok((await follow(f.api, f.store, '1', approval)).url);
  assert.equal(f.writes(), 1);
});
test('Clean enrollment uses user-created records with no sample setup', async () => {
  const f = environment();
  assert.equal((await report(f.api, f.store, '1')).mode, 'empty');
  const r = await watched(f);
  assert.equal(r.rows[0].group, 'Call back');
  assert.equal(r.revisions[1].version, 2);
  assert.equal(r.baselineVersion, 1);
  assert.equal(f.writes(), 0);
});
test('Similar unit names, fourth tenant, duplicate bindings and tenant isolation', async () => {
  const f = environment();
  await watched(f);
  f.links.set('2', ['10', '20']);
  await assert.rejects(enroll(f.api, f.store, '2', ['10'], '20'));
  assert.equal((await report(f.api, f.store, '2')).mode, 'empty');
  const notes = [
    ...f.tour,
    ...['Merlin Looms', 'Teal Inks', 'Lark Foundry'].flatMap((n, i) => [
      heading(n + ' — Passed'),
      paragraph('Our truck arrives Friday at ' + (i + 1) + ' pm.'),
    ]),
  ];
  f.publish('10', notes);
  const r = await report(f.api, f.store, '1', { now });
  assert.equal(r.rows.length, 4);
  assert.equal(r.rows.find((r) => r.client === 'Lark Foundry').group, 'Call back');
  const other = environment();
  assert.equal((await report(other.api, other.store, '1')).mode, 'empty');
});
test('Revoked page access or removed link withholds all rows and blocks writes after a previous success', async () => {
  const f = environment(),
    r = await watched(f);
  const approved = { signature: r.signature, rowKey: r.rows[0].key };
  f.denied.add('10');
  await assert.rejects(report(f.api, f.store, '1'));
  await assert.rejects(follow(f.api, f.store, '1', approved));
  f.denied.clear();
  f.links.set('1', ['20']);
  await assert.rejects(report(f.api, f.store, '1'));
  assert.equal(f.writes(), 0);
  assert.doesNotMatch(JSON.stringify([...f.store.records.values()]), /Plover|truck/i);
});
test('A retained Confluence backlink cannot replace the source link selected at enrollment', async () => {
  const f = environment();
  let described = ['10'];
  f.api.links = async () => ({
    origin: 'https://test.invalid', pages: ['10', '20'], webPages: ['20'],
    descriptionPages: described, mirrorOnlyPages: described.length ? [] : ['10'],
  });
  const result = await watched(f);
  const approval = { rowKey: result.rows[0].key, signature: result.signature };
  described = [];
  await assert.rejects(overview(f.api, f.store, '1'), /no longer linked/);
  await assert.rejects(evidence(f.api, f.store, '1', approval), /no longer linked/);
  await assert.rejects(follow(f.api, f.store, '1', approval), /no longer linked/);
  const legacy = await f.store.get('property:1');
  delete legacy.descriptionPages;
  delete legacy.webPages;
  await f.store.set('property:1', legacy);
  await assert.rejects(overview(f.api, f.store, '1'), /no longer linked/);
  described = ['10'];
  assert.equal((await overview(f.api, f.store, '1')).rows[0].group, 'Call back');
  assert.equal(f.writes(), 0);
});
test('Simultaneous approvals, retries and ambiguous POST outcomes produce one safe child per action', async () => {
  const f = environment(),
    r = await watched(f);
  const approval = { signature: r.signature, rowKey: r.rows[0].key };
  const existing = f.api.createIssue.bind(f.api);
  let sent;
  f.api.createIssue = async (fields, marker) => {
    sent = fields;
    await existing(fields, marker);
    throw Error('Connection lost.');
  };
  await Promise.allSettled([
    follow(f.api, f.store, '1', approval),
    follow(f.api, f.store, '1', approval),
  ]);
  const first = await follow(f.api, f.store, '1', approval),
    second = await follow(f.api, f.store, '1', approval);
  assert.equal(first.url, second.url);
  assert.equal(f.writes(), 1);
  assert.deepEqual(sent.parent, { id: '1' });
  assert.doesNotMatch(JSON.stringify(sent), /Plover|truck|Call back|2 pm/i);
  f.publish('20', [...f.base, ...f.revision, paragraph('Parking is behind the building.')]);
  const refreshed = await report(f.api, f.store, '1', { now });
  await assert.rejects(follow(f.api, f.store, '1', approval));
  assert.equal(
    (await follow(f.api, f.store, '1', { ...approval, signature: refreshed.signature })).url,
    first.url,
  );
});
test('A concurrent edit is retried; stale and unrelated event receipts never replace the latest decision', async () => {
  const f = environment();
  await watched(f);
  const read = f.api.page.bind(f.api);
  let changed = false;
  f.api.page = async (i, o, opts) => {
    const p = await read(i, o, opts);
    if (i === '20' && !opts?.meta && !opts?.version && !changed) {
      changed = true;
      f.publish('20', [
        ...f.base,
        heading('Effective 2026-11-12'),
        paragraph('Friday dock hours run from 3 pm to 5 pm.'),
      ]);
    }
    return p;
  };
  const r = await report(f.api, f.store, '1', { now });
  assert.equal(r.revisions.at(-1).version, 3);
  assert.equal(r.rows[0].group, 'Unchanged');
  await processEvent(f.api, f.store, { content: { id: '20', version: 2 } });
  assert.ok((await report(f.api, f.store, '1')).eventAt);
  await processEvent(f.api, f.store, { content: { id: '66' } });
  assert.equal(f.writes(), 0);
  assert.doesNotMatch(JSON.stringify([...f.store.records.values()]), /Plover|Friday/i);
});
test('Only editors can enroll or stop watching; changing sources releases their exact IDs', async () => {
  const f = environment();
  f.denied.add('edit1');
  await assert.rejects(enroll(f.api, f.store, '1', ['10'], '20'));
  f.denied.clear();
  await watched(f);
  f.denied.add('edit1');
  await assert.rejects(stopWatching(f.api, f.store, '1'));
  f.denied.clear();
  await stopWatching(f.api, f.store, '1');
  assert.equal((await report(f.api, f.store, '1')).mode, 'empty');
  assert.equal(await f.store.get('source:10'), undefined);
});
test('Each ambiguous client entry discloses its own recorded words', async () => {
  const f = environment();
  await watched(f);
  f.publish('10', [...f.tour, heading('Plover Bindery — Passed'), paragraph('Our truck arrives Friday at 1 pm.')]);
  const view = await overview(f.api, f.store, '1');
  const quotes = [];
  for (const row of view.rows) {
    assert.equal(row.group, 'Needs review');
    const detail = await evidence(f.api, f.store, '1', { rowKey: row.key, signature: view.signature });
    quotes.push(...detail.quotes);
    assert.equal(detail.followUp, undefined);
  }
  assert.deepEqual(quotes.sort(), ['Our delivery truck arrives Friday at 2 pm.', 'Our truck arrives Friday at 1 pm.']);
});
test('Discovery distinguishes identically titled pages using their actual source identities and links', async () => {
  const f = environment();
  for (const ref of ['10', '20']) f.source.get(ref)[0].title = 'Unit records';
  const { candidates } = await discover(f.api, '1');
  assert.deepEqual(candidates.map(p => [p.title, p.id, p.url]), [
    ['Unit records', '10', 'https://test.invalid/wiki/10'],
    ['Unit records', '20', 'https://test.invalid/wiki/20'],
  ]);
});
test('An already approved action displays the current visible child only while it belongs to the property', async () => {
  const f = environment(), view = await watched(f);
  const args = { rowKey: view.rows[0].key, signature: view.signature };
  await follow(f.api, f.store, '1', args);
  assert.equal((await evidence(f.api, f.store, '1', args)).followUp.key, 'LAB-101');
  f.denied.add('101');
  assert.equal((await evidence(f.api, f.store, '1', args)).followUp, undefined);
  await assert.rejects(follow(f.api, f.store, '1', args), /could not be opened/);
  f.denied.clear();
  f.issues.get('101').fields.parent.id = '2';
  assert.equal((await evidence(f.api, f.store, '1', args)).followUp, undefined);
  await assert.rejects(follow(f.api, f.store, '1', args), /could not be opened/);
  assert.equal(f.writes(), 1);
});
test('Approval reads each unchanged body once and checks access to each revision again before posting', async () => {
  const f = environment(), view = await watched(f);
  const args = { rowKey: view.rows[0].key, signature: view.signature };
  const page = f.api.page.bind(f.api), bodies = [], checked = [];
  f.api.page = async (ref, origin, opts) => {
    (opts?.meta ? checked : bodies).push([ref, opts?.version]);
    return page(ref, origin, opts);
  };
  await follow(f.api, f.store, '1', args);
  assert.deepEqual(bodies, [['10', undefined], ['20', undefined], ['20', 1]]);
  for (const [ref, version] of bodies) assert.ok(checked.some(([r, v]) => r === ref && v === version));
});
test('Five-step judge walkthrough stays within the documented storage operation budget', async () => {
  const f = environment();
  await enroll(f.api, f.store, '1', ['10'], '20');
  const get = f.store.get.bind(f.store), set = f.store.set.bind(f.store);
  let reads = 0, writes = 0;
  f.store.get = (...args) => { reads++; return get(...args); };
  f.store.set = (...args) => { writes++; return set(...args); };
  await overview(f.api, f.store, '1');
  f.publish('20', [...f.base, ...f.revision]);
  await processEvent(f.api, f.store, { eventType: 'avi:confluence:updated:page', content: { id: '20' } });
  const view = await overview(f.api, f.store, '1');
  const args = { rowKey: view.rows[0].key, signature: view.signature };
  await evidence(f.api, f.store, '1', args);
  await follow(f.api, f.store, '1', args);
  assert.deepEqual({ reads, writes }, { reads: 20, writes: 3 });
});
test('An edit or historical permission loss between approval reads blocks the Jira write', async () => {
  for (const mode of ['edit', 'history-denied']) {
    const f = environment(), view = await watched(f);
    const args = { rowKey: view.rows[0].key, signature: view.signature };
    const save = f.store.set.bind(f.store), page = f.api.page.bind(f.api);
    f.store.set = async (...params) => {
      await save(...params);
      if (params[1]?.state !== 'pending') return;
      if (mode === 'edit') f.publish('10', [heading('Tour 2026-11-02 · UTC')]);
      else f.api.page = async (ref, origin, opts) => {
        if (opts?.version) throw Error('History unavailable.');
        return page(ref, origin, opts);
      };
    };
    await assert.rejects(follow(f.api, f.store, '1', args));
    assert.equal(f.writes(), 0);
  }
});
test('Repeated sample setup creates one issue and two pages and preserves edited source bodies', async () => {
  const f = environment();
  const step = (stage) => sampleStep(f.api, f.store, '1', { spaceKey: 'LAB', stage });
  await Promise.allSettled([step('issue'), step('issue')]);
  await step('issue');
  await step('notes');
  await step('circular');
  await step('finish');
  const initialPages = f.source.size;
  const noteId = f.links.get('101')[0];
  f.publish(noteId, [paragraph('Edited by the judge.')]);
  for (const stage of ['issue', 'notes', 'circular', 'finish']) await step(stage);
  assert.equal(f.writes(), 1);
  assert.equal(f.source.size, initialPages);
  assert.equal(f.source.get(noteId).at(-1).blocks[0].text, 'Edited by the judge.');
});
