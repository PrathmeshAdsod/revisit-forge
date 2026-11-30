import { UserError } from './domain/errors.js';
import { randomUUID } from 'node:crypto';
import { fingerprint, evaluate } from './domain/evaluate.js';
import { id } from './domain/documents.js';
import { isAttachment, tourRef } from './domain/attachment.js';

const unavailable =
  'A required source is no longer linked or accessible. Check the links and permissions in Jira and Confluence.';
export const configKey = (issueId) => 'property:' + id(issueId);
const reverseKey = (pageId) => 'source:' + tourRef(pageId);
const options = { keyPolicy: 'FAIL_IF_EXISTS' };
export async function claim(store, key, value) {
  try {
    await store.set(key, value, options);
    return true;
  } catch (e) {
    if ((await store.get(key)) !== undefined) return false;
    throw e;
  }
}
export async function discover(api, issueId) {
  const issue = await api.getIssue(issueId);
  await api.mayEdit(issueId);
  const links = await api.links(issue);
  if (links.pages.length > 12) throw new UserError('Use a property with at most 12 candidate pages and text files.');
  const candidates = [];
  for (const pageId of links.pages) {
    // A missing page should not disclose its metadata or prevent choosing visible pages.
    try {
      const p = await api.page(pageId, links.origin, { meta: true });
      candidates.push({ id: p.id, title: p.title, url: p.url, ...(isAttachment(p.id) && { attachment: true }) });
    } catch (err) {
      if (![403, 404, 410].includes(err.status)) throw err;
    }
  }
  return { candidates };
}
export async function enroll(api, store, issueId, notes, circular) {
  id(circular);
  if (!Array.isArray(notes) || notes.length < 1 || notes.length > 4)
    throw new UserError('Choose one to four tour pages.');
  const pageIds = [...notes.map(tourRef), circular];
  if (notes.filter(isAttachment).length > 1)
    throw new UserError('Choose at most one attached text tour note per property.');
  if (new Set(pageIds).size !== pageIds.length)
    throw new UserError('Choose different pages for the notes and circular.');
  const issue = await api.getIssue(issueId);
  await api.mayEdit(issueId);
  const links = await api.links(issue);
  if (pageIds.some((p) => !links.pages.includes(p))) throw new UserError(unavailable);
  const docs = [];
  for (const p of pageIds) docs.push(await api.page(p, links.origin));
  const cfg = {
    generation: randomUUID(),
    notes: notes.slice().sort(),
    circular,
    descriptionPages: pageIds.filter((p) => links.descriptionPages.includes(p)),
    webPages: pageIds.filter((p) => !links.descriptionPages.includes(p) && links.webPages.includes(p)),
    baselineVersion: docs.at(-1).version,
  };
  // One atomic enrollment. Every source belongs to one unit. No partial reservations.
  const previous = await store.get(configKey(issueId));
  if (
    previous &&
    previous.circular === cfg.circular &&
    JSON.stringify(previous.notes) === JSON.stringify(cfg.notes)
  )
    return previous;
  if (previous)
    throw new UserError(
      'This unit already has a source selection. Stop watching before choosing different pages.',
    );
  const records = [[configKey(issueId), cfg], ...pageIds.map((p) => [reverseKey(p), { issueId }])];
  try {
    await store.reserve(records, cfg.generation);
  } catch {
    throw new UserError(
      'Source selection changed or a page is already assigned to a unit. Reopen the property and choose dedicated pages.',
    );
  }
  return cfg;
}
export async function stopWatching(api, store, issueId) {
  await api.getIssue(issueId);
  await api.mayEdit(issueId);
  const cfg = await store.get(configKey(issueId));
  if (!cfg) return;
  // Concurrent stops cannot interleave release/re-enrollment with unrelated work.
  await store.release(
    [configKey(issueId), ...cfg.notes.map(reverseKey), reverseKey(cfg.circular)],
    cfg.generation,
  );
}
// Kept only inside a single resolver invocation. A fresh native access and version
// check is required even when reusing a previously parsed body for that viewer.
async function readRevision(api, ref, origin, version, bodies) {
  const key = ref + ':' + (version ?? 'current');
  const previous = bodies.get(key);
  if (previous) {
    const current = await api.page(ref, origin, { version, meta: true });
    if (current.version === previous.version) return { ...current, blocks: previous.blocks };
  }
  const current = await api.page(ref, origin, { version });
  bodies.set(key, { version: current.version, blocks: current.blocks });
  return current;
}
async function sources(api, issue, cfg, bodies) {
  const { origin, pages, descriptionPages, webPages, mirrorOnlyPages } = await api.links(issue);
  const ids = [...cfg.notes, cfg.circular];
  if (ids.some((p) => !pages.includes(p))) throw new UserError(unavailable);
  // Older enrollments lack link provenance. Require a visible description or web link
  // before relying on a retained Confluence backlink for those records.
  if (cfg.descriptionPages === undefined) {
    if (ids.some((p) => mirrorOnlyPages.includes(p))) throw new UserError(unavailable);
  } else if (
    cfg.descriptionPages.some((p) => !descriptionPages.includes(p)) ||
    cfg.webPages.some((p) => !webPages.includes(p))
  ) {
    throw new UserError(unavailable);
  }
  const all = [];
  for (let index = 0; index < ids.length; index += 2) {
    const pair = ids.slice(index, index + 2);
    all.push(...(await Promise.all(pair.map((p) => bodies
      ? readRevision(api, p, origin, undefined, bodies)
      : api.page(p, origin, { meta: true })))));
  }
  return {
    issue,
    origin,
    all,
    signature: fingerprint([issue.id, cfg, all.map((p) => [p.id, p.version])]),
  };
}
export async function report(api, store, issueId, { record = false, now = new Date(), bodies = new Map() } = {}) {
  const issue = await api.getIssue(issueId);
  const cfg = await store.get(configKey(issueId));
  if (!cfg) return { mode: 'empty', issue: { key: issue.key, summary: issue.fields.summary } };
  for (let attempt = 0; attempt < 2; attempt++) {
    const snapshot = await sources(api, attempt === 0 ? issue : await api.getIssue(issueId), cfg, bodies);
    const circular = snapshot.all.at(-1);
    const baseline =
      cfg.baselineVersion === circular.version
        ? circular
        : await readRevision(api, cfg.circular, snapshot.origin, cfg.baselineVersion, bodies);
    const rows = evaluate({ notes: snapshot.all.slice(0, -1), circular, baseline, now });
    const verify = await sources(api, await api.getIssue(issueId), cfg);
    const active = await store.get(configKey(issueId));
    if (fingerprint(active ?? null) !== fingerprint(cfg))
      throw new UserError('Source selection changed. Reopen Revisit.');
    if (verify.signature !== snapshot.signature) continue;
    // Receipts are keyed by the exact revision tuple. A late event can never replace a newer result.
    const receipt = 'checked:' + issueId + ':' + snapshot.signature;
    const eventAt = await store.get(receipt);
    if (record && !eventAt)
      await store.set(receipt, now.toISOString(), { ttl: { value: 30, unit: 'DAYS' } });
    return {
      mode: 'ready',
      issue: { key: verify.issue.key, summary: verify.issue.fields.summary },
      signature: fingerprint([
        snapshot.signature,
        rows.map((row) => [row.key, row.group, row.actionKey]),
      ]),
      rows,
      checkedAt: now.toISOString(),
      eventAt: eventAt ?? null,
      revisions: snapshot.all.map(({ id, title, version, modified, url }) => ({
        id,
        title,
        version,
        modified,
        url,
      })),
      baselineVersion: baseline.version,
    };
  }
  throw new UserError(
    'The evidence changed during both checks. Recheck now to use the newest revision.',
  );
}
export async function overview(api, store, issueId) {
  const result = await report(api, store, issueId);
  if (result.mode === 'empty') return result;
  return {
    ...result,
    rows: result.rows.map(({ key, client, status, group, summary }) => ({
      key,
      client,
      status,
      group,
      summary,
    })),
  };
}
export async function evidence(api, store, issueId, { rowKey, signature }) {
  const result = await report(api, store, issueId);
  if (result.signature !== signature)
    throw new UserError('Sources changed. Recheck now to see the latest decision.');
  const row = result.rows?.find((r) => r.key === rowKey);
  if (!row) throw new UserError('The requested decision is unavailable.');
  if (['Call back', 'At risk'].includes(row.group)) {
    const saved = await store.get(followKey(issueId, row));
    if (saved?.id) {
      const followUp = await api.followUp(saved.id, issueId);
      if (followUp) return { ...row, followUp };
    }
  }
  return row;
}
function followKey(issueId, row) {
  return 'follow:' + id(issueId) + ':' + fingerprint([issueId, row.actionKey]);
}
export async function follow(api, store, issueId, { rowKey, signature }) {
  const bodies = new Map();
  const current = await report(api, store, issueId, { bodies });
  const row = current.rows?.find((r) => r.key === rowKey);
  if (current.signature !== signature || !row || !['Call back', 'At risk'].includes(row.group))
    throw new UserError('The decision changed. Recheck and approve the current evidence.');
  const key = followKey(issueId, row);
  async function openChild(childId) {
    const task = await api.followUp(childId, issueId);
    if (!task) throw new UserError('The work item could not be opened for this property. Check Jira access and retry.');
    return { url: task.url };
  }
  const parent = await api.getIssue(issueId);
  // Existing work items remain openable if the project's create permissions later change.
  const operation = randomUUID();
  if (!(await claim(store, key, { state: 'pending', operation }))) {
    const prior = await store.get(key);
    if (prior?.id) return openChild(prior.id);
    // Unknown POST outcome. Inspect existing children, never repeat the creation blindly.
    for (const child of (parent.fields.subtasks ?? []).slice(-30)) {
      if (prior?.operation && (await api.markerFor(child.id)) === prior.operation) {
        const task = await openChild(child.id);
        await store.set(key, { id: child.id });
        return task;
      }
    }
    throw new UserError(
      'A follow-up is pending confirmation in Jira. Reopen the panel and retry to find the same item.',
    );
  }
  let submitted = false;
  let created = false;
  try {
    const fresh = await report(api, store, issueId, { bodies });
    if (
      fresh.signature !== signature ||
      fresh.rows?.find((r) => r.key === rowKey)?.actionKey !== row.actionKey
    )
      throw new UserError('The decision changed before approval. Recheck the evidence.');
    const type = await api.issueType(parent.fields.project.id, true);
    submitted = true;
    const task = await api.createIssue(
      {
        project: { id: parent.fields.project.id },
        parent: { id: issueId },
        issuetype: { id: type },
        summary: 'Review changed property terms with the broker',
      },
      operation,
    );
    created = true;
    await store.set(key, { id: id(task.id) });
    return await openChild(task.id);
  } catch (err) {
    if (!submitted || (!created && err.definitelyRejected)) await store.delete(key);
    throw err;
  }
}
export async function processEvent(api, store, event) {
  if (event.eventType === 'avi:jira:updated:issue') {
    const issueId = id(event.issue?.id);
    if (await store.get(configKey(issueId))) await report(api, store, issueId, { record: true });
    return;
  }
  const deletion = event.eventType === 'avi:jira:deleted:attachment';
  const pageId = String((deletion ? event.attachment?.id : event.content?.id) ?? '');
  if (!/^\d+$/.test(pageId)) return;
  const ref = await store.get(reverseKey(deletion ? 'file-' + pageId : pageId));
  if (!ref) return;
  try {
    await report(api, store, ref.issueId, { record: true });
  } catch (error) {
    // A deleted attachment has no readable revision to acknowledge.
    if (!deletion || !(error instanceof UserError)) throw error;
  }
}
