import { UserError } from './domain/errors.js';
import { makeResolver } from '@forge/resolver';
import { store } from './store.js';
import { platform } from './platform.js';
import { id } from './domain/documents.js';
import {
  discover,
  enroll,
  evidence,
  follow,
  processEvent,
  overview,
  stopWatching,
} from './workflow.js';
import { sampleStep } from './sample.js';

function asViewer(fn) {
  return async ({ context, payload }) => {
    if (!context.accountId) return { error: 'Sign in to view this property.' };
    if (process.env.REVISIT_PAUSED === '1')
      return { error: 'Revisit is paused while the app owner reviews usage. Try again later.' };
    try {
      const issueId = id(context.extension?.issue?.id);
      return { data: await fn(platform(), store, issueId, payload ?? {}) };
    } catch (e) {
      if (e.name === 'NEEDS_AUTHENTICATION_ERR') throw e; // Forge handles the native consent flow.
      // Never return remote bodies, tokens, partial rows, counts, or error stacks.
      const expected = e instanceof UserError;
      return {
        error: expected ? e.message : 'The source check could not finish. Check access and retry.',
      };
    }
  };
}
export const handler = makeResolver({
  report: asViewer(overview),
  evidence: asViewer(evidence),
  discover: asViewer((a, s, i) => discover(a, i)),
  enroll: asViewer((a, s, i, p) => enroll(a, s, i, p.notes, p.circular)),
  stop: asViewer(stopWatching),
  approve: asViewer(follow),
  sample: asViewer(sampleStep),
});
export async function sourceEvent(event) {
  if (process.env.REVISIT_PAUSED === '1') return;
  // Re-evaluate exact opted-in records only. Background access can persist revision receipts only.
  await processEvent(platform(true), store, event);
}
