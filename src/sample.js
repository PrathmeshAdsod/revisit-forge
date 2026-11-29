import { UserError } from './domain/errors.js';
import { claim, enroll } from './workflow.js';
import { fingerprint } from './domain/evaluate.js';
import { id } from './domain/documents.js';
import { notes, circular, unit } from './sample-fixtures.js';

async function record(store, key, create, recover) {
  const prior = await store.get(key);
  if (prior?.id) return prior.id;
  if (await claim(store, key, { state: 'pending' })) {
    let result;
    try {
      result = await create();
    } catch (e) {
      if (e.definitelyRejected) await store.delete(key);
      throw e;
    }
    const ref = id(result.id);
    await store.set(key, { id: ref });
    return ref;
  }
  const found = await recover();
  if (!found)
    throw new UserError(
      'Sample setup is awaiting confirmation. Retry after Jira and Confluence have indexed the new records.',
    );
  await store.set(key, { id: found });
  return found;
}
export async function sampleStep(api, store, entryId, { spaceKey, stage }) {
  if (!['issue', 'notes', 'circular', 'finish'].includes(stage))
    throw new UserError('Choose a sample setup step.');
  const entry = await api.getIssue(entryId);
  const project = id(entry.fields.project.id);
  const space = await api.space(spaceKey);
  const marker = 'revisit-' + fingerprint([project, space]).slice(0, 20);
  const base = 'sample:' + marker;
  const issueId = await record(
    store,
    base + ':issue',
    async () => {
      const type = await api.issueType(project, false);
      return api.createIssue(
        { summary: unit, issuetype: { id: type }, project: { id: project }, labels: [marker] },
        marker,
      );
    },
    () => api.findSampleIssue(project, marker),
  );
  const issue = await api.getIssue(issueId);
  if (stage === 'issue') return { step: 'Created or found the fictional property' };
  await api.mayEdit(issueId);
  const { origin } = await api.links(issue);
  if (stage === 'notes' || stage === 'circular') {
    const title =
      '[Revisit sample] ' +
      (stage === 'notes' ? 'Tour decisions' : 'Landlord circular') +
      ' · ' +
      issue.key;
    const stamp = 'Fictional Revisit sample ' + marker;
    const lines = stage === 'notes' ? notes : circular;
    const html =
      '<p>' +
      stamp +
      '</p>' +
      lines.map(([tag, text]) => '<' + tag + '>' + text + '</' + tag + '>').join('');
    const pageId = await record(
      store,
      base + ':' + stage,
      () => api.createPage(space, title, html),
      () => api.findSamplePage(space, title, stamp, origin),
    );
    await api.page(pageId, origin, { meta: true });
    // A completed link is never restored silently after a deliberate user removal.
    const linkKey = base + ':linked:' + stage;
    if (!(await store.get(linkKey))) {
      await api.linkPage(issueId, pageId, origin);
      await store.set(linkKey, true);
    }
    return { step: 'Confirmed ' + stage + ' source' };
  }
  if (stage !== 'finish') throw new UserError('Choose a sample setup step.');
  const noteId = await store.get(base + ':notes'),
    circularId = await store.get(base + ':circular');
  if (!noteId?.id || !circularId?.id)
    throw new UserError('Finish creating the two source pages before opening the sample.');
  await enroll(api, store, issueId, [noteId.id], circularId.id);
  return { url: await api.openIssue(issueId), step: 'Open the sample property' };
}
