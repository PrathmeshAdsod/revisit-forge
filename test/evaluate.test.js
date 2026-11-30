import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../src/domain/evaluate.js';
import { blocksFromAdf, linkedPages } from '../src/domain/documents.js';
import { notes, circular } from '../src/sample-fixtures.js';
const now = new Date('2026-11-29T12:00:00Z');
function page(id, lines, version = 1) {
  return {
    id,
    version,
    title: 'Evidence ' + id,
    url: 'https://example.invalid/page/' + id,
    blocks: lines.map(([tag, text]) => ({ kind: tag === 'p' ? 'paragraph' : 'heading', text })),
  };
}
function results(n = notes, c = circular, b = circular) {
  return evaluate({
    notes: [page('11', n, 3)],
    circular: page('22', c, 7),
    baseline: page('22', b),
    now,
  });
}
function groups(rows) {
  return Object.fromEntries(rows.map((r) => [r.client, r.group]));
}
test('Updated dock windows produce the two opposite actions and retain a poor fit', () => {
  const rows = results();
  assert.deepEqual(groups(rows), {
    'Cedar Bakery': 'Call back',
    'Elm Studio': 'Unchanged',
    'Northline Logistics': 'At risk',
  });
  assert.equal(rows[0].quotes[0], 'Our flour truck arrives Saturday at 9 am.');
  assert.equal(rows[0].evidence[0].after.source.version, 7);
  assert.equal(rows[0].evidence[0].before.date, '2026-11-01');
  assert.match(rows[0].summary, /changed from closed to open 8 am to 12 pm/);
  assert.match(rows.find((r) => r.client === 'Northline Logistics').summary, /6 pm instead of 8 pm/);
});
test('Parking edits preserve risk and the same action identity', () => {
  const updated = [...circular, ['p', 'Parking moves to the east lot.']];
  assert.deepEqual(
    results().map((r) => r.actionKey),
    results(notes, updated).map((r) => r.actionKey),
  );
});
test('Native wording edits, moved passages, and deletion change the evidence', () => {
  const later = circular.map(([tag, t]) => [tag, t.replace('8 am to noon', '10 am to noon')]);
  assert.equal(groups(results(notes, later))['Cedar Bakery'], 'Unchanged');
  assert.equal(groups(results(notes, later))['Northline Logistics'], 'At risk');
  const moved = [
    ...notes.slice(0, 1),
    ...notes.slice(3),
    notes[1],
    ['p', 'Our delivery truck unloads at 11 am on Saturday.'],
  ];
  const r = results(moved, later).find((r) => r.client === 'Cedar Bakery');
  assert.equal(r.group, 'Call back');
  assert.equal(r.quotes[0], moved.at(-1)[1]);
  assert.equal(groups(results(moved.slice(0, -1), later))['Cedar Bakery'], 'Needs review');
});
test('Unseen tenant, day, value and wording are extracted from the source', () => {
  const n = [
    ['h2', 'Tour on 2026-11-05 · Europe/Berlin'],
    ['p', 'Thistle Works declined because our truck arrives on Tuesday at 2:30 pm.'],
  ];
  const c = [
    ['h2', 'Europe/Berlin'],
    ['h3', 'Effective 2026-11-01'],
    ['p', 'Tuesday dock closed.'],
    ['h3', 'Effective 2026-11-14'],
    ['p', 'Tuesday receiving hours run from 1 pm to 4 pm.'],
  ];
  const r = results(n, c, c)[0];
  assert.equal(r.client, 'Thistle Works');
  assert.equal(r.group, 'Call back');
});
test('All blockers must clear and unsupported conditions require review', () => {
  const n = notes.map(([tag, t]) => [
    tag,
    t.replace('Saturday at 9 am.', 'Saturday at 9 am and we need at least 5,000 usable sq ft.'),
  ]);
  const stillBlocked = results(n).find((r) => r.client === 'Cedar Bakery');
  assert.equal(stillBlocked.group, 'Unchanged');
  assert.match(stillBlocked.summary, /5,000 sq ft minimum/);
  for (const extra of [
    ' and we need a crane.',
    ' and we need 100 sqm.',
    ' unless the gate is locked.',
  ]) {
    const mixed = notes.map(([tag, t]) => [tag, t.replace('9 am.', '9 am' + extra)]);
    assert.equal(groups(results(mixed))['Cedar Bakery'], 'Needs review');
  }
});
test('Conflicting schedules, effective dates, unspecified timezone and future changes are handled explicitly', () => {
  const ambiguous = [...circular, ['p', 'The Saturday dock is closed.']];
  const rows = results(notes, ambiguous);
  const cedar = rows.find(row => row.client === 'Cedar Bakery');
  assert.equal(cedar.group, 'Needs review');
  assert.match(cedar.summary, /conflicting terms/);
  assert.equal(cedar.conflictingTerms.length, 2);
  assert.ok(cedar.conflictingTerms.every(f => f.date === '2026-11-12' && f.source.id && f.source.version));
  assert.equal(cedar.conflictingTerms[1].quote, 'The Saturday dock is closed.');
  assert.equal(rows.find(row => row.client === 'Northline Logistics').conflictingTerms, undefined);
  const conflict = circular.map(([tag, t]) => [
    tag,
    t.replace('Revised dock access effective 2026-11-12', 'Effective 2026-11-10 or 2026-11-12'),
  ]);
  assert.equal(groups(results(notes, conflict))['Cedar Bakery'], 'Needs review');
  const future = circular.map(([tag, t]) => [tag, t.replace('2026-11-12', '2027-01-01')]);
  assert.equal(groups(results(notes, future))['Cedar Bakery'], 'Unchanged');
  assert.ok(results(notes, circular.slice(1)).every((r) => r.group === 'Needs review'));
});
test('Enrolled circular revision supplies baseline even after native page replacement', () => {
  const newOnly = [circular[0], ...circular.slice(5), ['p', 'The unit has 3,200 usable sq ft.']];
  assert.equal(
    groups(results(notes, newOnly, circular.slice(0, 5)))['Northline Logistics'],
    'At risk',
  );
});
test('Exact native text and same-site canonical links only', () => {
  const doc = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'A ' },
          { type: 'text', text: 'phrase.', marks: [{ type: 'strong' }] },
        ],
      },
    ],
  };
  assert.equal(blocksFromAdf(doc)[0].text, 'A phrase.');
  assert.throws(() => blocksFromAdf({ type: 'doc', content: [{ type: 'table' }] }));
  const issue = {
    fields: {
      description: {
        type: 'doc',
        content: [
          {
            type: 'inlineCard',
            attrs: { url: 'https://unit.invalid/wiki/spaces/S/pages/72/Tours' },
          },
        ],
      },
    },
  };
  assert.deepEqual(
    linkedPages('https://unit.invalid', issue, [
      { object: { url: 'https://different.invalid/wiki/spaces/S/pages/72/Tours' } },
      { object: { url: 'https://unit.invalid/wiki/pages/viewpage.action?pageId=73' } },
      { application: { type: 'com.atlassian.confluence' }, object: { url: 'https://unit.invalid/wiki/pages/viewpage.action?pageId=74' } },
    ]),
    { pages: ['72', '73', '74'], descriptionPages: ['72'], webPages: ['73'], mirrorOnlyPages: ['74'] },
  );
});
