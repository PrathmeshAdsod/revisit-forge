import test from 'node:test';
import assert from 'node:assert/strict';
import { handler, sourceEvent } from '../src/index.js';

test('The production resolver and event entry points load with the installed Forge SDKs', async () => {
  assert.equal(typeof handler, 'function');
  assert.equal(typeof sourceEvent, 'function');
  const result = await handler({ call: { functionKey: 'report', payload: {} }, context: {} }, {});
  assert.equal(result.error, 'Sign in to view this property.');
});

test('An operator pause stops all resolver actions and source event reads', async () => {
  const original = process.env.REVISIT_PAUSED;
  process.env.REVISIT_PAUSED = '1';
  try {
    const context = { extension: { issue: { id: '1' } } };
    const runtime = { principal: { accountId: 'tester' } };
    for (const functionKey of ['report', 'evidence', 'discover', 'enroll', 'stop', 'approve', 'sample']) {
      const response = await handler({ call: { functionKey, payload: {} }, context }, runtime);
      assert.match(response.error, /paused while the app owner reviews usage/);
    }
    await sourceEvent({ eventType: 'avi:confluence:updated:page', content: { id: '2' } });
  } finally {
    if (original === undefined) delete process.env.REVISIT_PAUSED;
    else process.env.REVISIT_PAUSED = original;
  }
});
