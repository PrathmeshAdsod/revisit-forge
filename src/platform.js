import { UserError } from './domain/errors.js';
import { asUser, asApp as appIdentity, route } from '@forge/api';
import { id, blocksFromAdf, linkedPages } from './domain/documents.js';
import { blocksFromText, isAttachment, maxTextBytes, supportedFile } from './domain/attachment.js';

export class SourceError extends UserError {
  constructor(message, status) {
    super(message);
    this.status = status;
    this.definitelyRejected = [400, 401, 403, 404, 409, 422, 429].includes(status);
  }
}
async function json(response) {
  if (!response.ok) {
    if ([401, 403, 404, 410].includes(response.status))
      throw new SourceError(
        'A required record is unavailable. Check your Jira access, linked pages and Confluence connection.',
        response.status,
      );
    if (response.status === 429)
      throw new SourceError('Atlassian is busy. Wait a moment and recheck.', response.status);
    throw new SourceError(
      'Atlassian could not complete the request (HTTP ' + response.status + ').',
      response.status,
    );
  }
  return response.status === 204 ? null : response.json();
}
const post = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify(body),
});
export function platform(asApp = false) {
  const client = asApp ? appIdentity() : asUser();
  const jira = async (url, opts) => json(await client.requestJira(url, opts));
  const wiki = async (url, opts) => json(await client.requestConfluence(url, opts));
  // The site origin is stable within one Forge invocation. Page permissions are checked on every read.
  let serverInfo;
  const siteInfo = () => (serverInfo ??= jira(route`/rest/api/3/serverInfo`));
  async function getIssue(issueId) {
    return jira(
      route`/rest/api/3/issue/${id(issueId)}?fields=summary,description,updated,project,issuetype,subtasks,attachment`,
    );
  }
  async function links(issue) {
    const [info, remote] = await Promise.all([
      siteInfo(),
      jira(route`/rest/api/3/issue/${id(issue.id)}/remotelink`),
    ]);
    const origin = new URL(info.baseUrl).origin;
    const links = linkedPages(origin, issue, remote);
    const files = (issue.fields.attachment ?? []).filter(supportedFile);
    return { origin, ...links, pages: links.pages.concat(files.map((file) => 'file-' + id(file.id))) };
  }
  async function textAttachment(ref, origin, metaOnly) {
    const fileId = id(ref.slice(5));
    const file = await jira(route`/rest/api/3/attachment/${fileId}`);
    if (String(file.id) !== fileId || !supportedFile(file))
      throw new UserError('Choose a UTF-8 .txt tour note of 32 KiB or less on this property.');
    const source = {
      id: ref,
      title: file.filename,
      version: 1,
      modified: file.created,
      url: origin + '/rest/api/3/attachment/content/' + fileId,
    };
    if (metaOnly) return source;
    const deadline = AbortSignal.timeout(8000);
    try {
      // Jira uploads are immutable. Size was checked against Jira's own metadata above.
      const response = await client.requestJira(
        route`/rest/api/3/attachment/content/${fileId}?redirect=false`,
        { redirect: 'manual', signal: deadline },
      );
      if (!response.ok) await json(response);
      if (Number(response.headers.get('content-length')) > maxTextBytes)
        throw new UserError('The attachment exceeds the 32 KiB limit.');
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength !== file.size)
        throw new UserError('The complete text attachment could not be read.');
      return { ...source, blocks: blocksFromText(bytes) };
    } catch (error) {
      if (deadline.aborted) throw new UserError('Jira took too long to return the attachment. Recheck now.');
      throw error;
    }
  }
  async function page(pageId, origin, { version, meta = false } = {}) {
    if (isAttachment(pageId)) return textAttachment(pageId, origin, meta);
    id(pageId);
    const params = new URLSearchParams();
    if (!meta) params.set('body-format', 'atlas_doc_format');
    if (version) params.set('version', String(version));
    const raw = await wiki(route`/wiki/api/v2/pages/${pageId}?${params}`);
    if (
      String(raw.id) !== pageId ||
      !Number.isInteger(raw.version?.number) ||
      (!version && raw.status !== 'current') ||
      (version && raw.version.number !== version)
    )
      throw new SourceError('A linked source revision is unavailable.');
    // Historical revisions can have a distinct Confluence viewpage identity.
    const supplied = raw._links?.webui;
    const url =
      typeof supplied === 'string' &&
      /^\/(?:spaces\/[^/]+\/pages\/\d+(?:\/[^?#]*)?|pages\/viewpage\.action\?pageId=\d+)$/.test(
        supplied,
      )
        ? origin + '/wiki' + supplied
        : origin + '/wiki/pages/viewpage.action?pageId=' + pageId;
    return {
      id: pageId,
      version: raw.version.number,
      title: raw.title,
      modified: raw.version.createdAt,
      url,
      ...(!meta && { blocks: blocksFromAdf(raw.body?.atlas_doc_format?.value) }),
    };
  }
  async function mayEdit(issueId) {
    const result = await jira(
      route`/rest/api/3/mypermissions?issueId=${id(issueId)}&permissions=EDIT_ISSUES`,
    );
    if (!result.permissions?.EDIT_ISSUES?.havePermission)
      throw new SourceError('Editing this property requires Jira Edit Issues permission.');
  }
  async function issueType(projectId, subtask) {
    const result = await jira(
      route`/rest/api/3/issue/createmeta/${id(projectId)}/issuetypes?maxResults=100`,
    );
    const types = (result.issueTypes ?? result.values ?? []).filter((t) => t.subtask === subtask);
    const type = types.find((t) => /^task$|^sub-?task$/i.test(t.name)) ?? types[0];
    if (!type)
      throw new SourceError(
        subtask
          ? 'Enable a subtask type and grant Create Issues in this project.'
          : 'Choose a project where you can create a standard issue.',
      );
    return id(type.id);
  }
  async function createIssue(fields, marker) {
    return jira(
      route`/rest/api/3/issue`,
      post({ fields, properties: [{ key: 'revisit.operation', value: { marker } }] }),
    );
  }
  async function markerFor(issueId) {
    const response = await client.requestJira(
      route`/rest/api/3/issue/${id(issueId)}/properties/revisit.operation`,
    );
    if (response.status === 404) return undefined;
    return (await json(response)).value?.marker;
  }
  return {
    getIssue,
    links,
    page,
    mayEdit,
    issueType,
    createIssue,
    markerFor,
    async findSampleIssue(project, marker) {
      if (!/^revisit-[a-f0-9]{20}$/.test(marker)) throw new UserError('Invalid sample marker.');
      const data = await jira(
        route`/rest/api/3/search/jql`,
        post({
          jql: 'project = ' + id(project) + ' AND labels = "' + marker + '"',
          fields: ['key'],
          maxResults: 5,
        }),
      );
      for (const issue of data.issues ?? [])
        if ((await markerFor(issue.id)) === marker) return id(issue.id);
    },
    async findSamplePage(space, title, stamp, origin) {
      const query = new URLSearchParams({
        'space-id': id(space),
        title,
        status: 'current',
        limit: '2',
      });
      const data = await wiki(route`/wiki/api/v2/pages?${query}`);
      for (const item of data.results ?? []) {
        const original = await page(id(item.id), origin, { version: 1 });
        if (original.blocks.some((block) => block.text === stamp)) return original.id;
      }
    },
    async space(key) {
      if (typeof key !== 'string' || !key.trim() || key.length > 128)
        throw new SourceError('Enter the Confluence space key.');
      const result = await wiki(route`/wiki/api/v2/spaces?keys=${key.trim()}&limit=2`);
      const space = result.results?.find((s) => s.key === key.trim() && s.status === 'current');
      if (!space) throw new SourceError('Choose a current Confluence space you can view and edit.');
      return id(space.id);
    },
    createPage: (spaceId, title, value) =>
      wiki(
        route`/wiki/api/v2/pages`,
        post({
          spaceId: id(spaceId),
          status: 'current',
          title,
          body: { representation: 'storage', value },
        }),
      ),
    async linkPage(issueId, pageId, origin) {
      return jira(
        route`/rest/api/3/issue/${id(issueId)}/remotelink`,
        post({
          globalId: 'revisit-page-' + id(pageId),
          object: {
            url: origin + '/wiki/pages/viewpage.action?pageId=' + pageId,
            title: 'Revisit source page',
          },
        }),
      );
    },
    async openIssue(issueId) {
      const issue = await getIssue(issueId);
      const info = await siteInfo();
      return new URL('/browse/' + encodeURIComponent(issue.key), info.baseUrl).href;
    },
    async followUp(childId, parentId) {
      const response = await client.requestJira(route`/rest/api/3/issue/${id(childId)}?fields=parent,status`);
      if ([401, 403, 404, 410].includes(response.status)) return null;
      const issue = await json(response);
      if (issue.id !== id(childId) || issue.fields?.parent?.id !== id(parentId)) return null;
      const info = await siteInfo();
      return {
        key: issue.key,
        status: issue.fields.status?.name,
        url: new URL('/browse/' + encodeURIComponent(issue.key), info.baseUrl).href,
      };
    },
  };
}
