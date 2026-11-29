import test from 'node:test';
import assert from 'node:assert/strict';
import { handler, sourceEvent } from '../src/index.js';

test('The production resolver and event entry points load with the installed Forge SDKs', async () => {
  assert.equal(typeof handler, 'function');
  assert.equal(typeof sourceEvent, 'function');
  const result = await handler({ call: { functionKey: 'report', payload: {} }, context: {} }, {});
  assert.equal(result.error, 'Sign in to view this property.');
});
