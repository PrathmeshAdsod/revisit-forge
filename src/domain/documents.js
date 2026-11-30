import { UserError } from './errors.js';
// Only read published, ordinary text. Never render ADF or follow instructions in it.
const validId = /^\d{1,24}$/;
export function id(value) {
  const normalized = String(value ?? '');
  if (!validId.test(normalized)) throw new UserError('A valid Atlassian record is required.');
  return normalized;
}

export function blocksFromAdf(value) {
  const document = typeof value === 'string' ? JSON.parse(value) : value;
  if (!document || document.type !== 'doc' || !Array.isArray(document.content))
    throw new UserError('This page has no readable published text.');
  if (JSON.stringify(document).length > 96000)
    throw new UserError('Use a source under 96,000 characters.');
  const blocks = [];
  const inline = (node) => {
    if (node.type === 'text') {
      if (node.marks?.some((mark) => mark.type === 'strike'))
        throw new UserError('Review crossed-out terms in the source.');
      return node.text;
    }
    if (node.type === 'hardBreak') return '\n';
    throw new UserError('Use plain text in the evidence passage.');
  };
  function walk(node) {
    if (node.type === 'paragraph' || node.type === 'heading') {
      const value = (node.content ?? []).map(inline).join('').trim();
      if (value.length > 1600)
        throw new UserError('Split long evidence passages into paragraphs under 1,600 characters.');
      if (value) blocks.push({ kind: node.type, text: value });
    } else if (['doc', 'bulletList', 'orderedList', 'listItem', 'blockquote'].includes(node.type)) {
      for (const child of node.content ?? []) walk(child);
    } else {
      throw new UserError(
        'This page contains unsupported blocks. Use headings, paragraphs or simple lists.',
      );
    }
  }
  walk(document);
  if (blocks.length > 100) throw new UserError('Keep each linked page to 100 text blocks.');
  return blocks;
}

// Collect only genuine Jira link fields and canonical URLs on the current site's origin.
export function linkedPages(origin, issue, remoteLinks) {
  const described = new Set();
  const web = new Set();
  const mirrored = new Set();
  function accept(raw, destination) {
    if (typeof raw !== 'string') return;
    let url;
    try {
      url = new URL(raw);
    } catch {
      return;
    }
    if (url.origin !== origin || url.username || url.password) return;
    const page =
      /^\/wiki\/spaces\/[^/]+\/pages\/(\d+)(?:\/|$)/.exec(url.pathname)?.[1] ??
      (url.pathname === '/wiki/pages/viewpage.action' && url.searchParams.get('pageId'));
    if (page && validId.test(page)) destination.add(page);
  }
  function walk(node) {
    if (!node) return;
    if (['inlineCard', 'blockCard', 'embedCard'].includes(node.type)) accept(node.attrs?.url, described);
    for (const mark of node.marks ?? []) if (mark.type === 'link') accept(mark.attrs?.href, described);
    for (const child of node.content ?? []) walk(child);
  }
  walk(issue.fields.description);
  for (const link of remoteLinks) {
    // Jira can retain its Confluence backlink after a description link is removed.
    const systemLink = link.application?.type === 'com.atlassian.confluence';
    accept(link.object?.url, systemLink ? mirrored : web);
  }
  const ids = new Set([...described, ...web, ...mirrored]);
  if (ids.size > 12)
    throw new UserError('Link at most 12 candidate Confluence pages on the issue.');
  return {
    pages: [...ids].sort(),
    descriptionPages: [...described],
    webPages: [...web],
    mirrorOnlyPages: [...mirrored].filter((page) => !described.has(page) && !web.has(page)),
  };
}

export function sourceRef(page) {
  return {
    id: page.id,
    title: page.title,
    version: page.version,
    modified: page.modified,
    url: page.url,
  };
}
