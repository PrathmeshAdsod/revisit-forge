const actions = ['Call back', 'At risk', 'Needs review', 'Unchanged'];
const styles = ['call', 'risk', 'review', 'unchanged'];
function sourceLabel(source) {
  const revision = source.id.startsWith('file-')
    ? 'Jira attachment ' + source.id.slice(5)
    : 'v' + source.version;
  return source.title + ' · ' + revision;
}
function el(tag, value, cls) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  if (cls) node.className = cls;
  return node;
}
function button(label, fn, cls) {
  const node = el('button', label, cls);
  node.type = 'button';
  node.addEventListener('click', fn);
  return node;
}
function fold(label, cls) {
  const details = el('details', undefined, cls);
  details.append(el('summary', label));
  return details;
}
export function mount(root, call, open) {
  let request = 0;
  const announce = (msg) => {
    document.getElementById('announce').textContent = msg;
  };
  function link(label, url) {
    const a = el('a', label);
    a.href = url;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      open(url);
    });
    return a;
  }
  function reset(title, ctx) {
    root.replaceChildren();
    const header = el('header', undefined, 'header'),
      stack = el('div');
    if (ctx) stack.append(el('div', ctx, 'context'));
    const heading = el('h1', title);
    heading.tabIndex = -1;
    stack.append(heading);
    header.append(stack);
    root.append(header);
    return header;
  }
  function error(err) {
    reset('Evidence unavailable');
    const p = el('p', err?.message ?? 'Check access and try again.', 'notice');
    p.setAttribute('role', 'alert');
    root.append(p, button('Recheck now', refresh), changeSources());
  }
  function changeSources() {
    const controls = el('div');
    controls.append(button('Change sources', () => {
      const confirm = button('Stop watching this unit', () =>
        run('Removing source associations.', async (valid) => {
          await call('stop', {});
          if (valid()) await refresh();
        }),
      );
      controls.replaceChildren(
        el('p', 'Stop watching to choose a different source. Existing Jira follow-ups stay on this property.'),
        confirm, button('Cancel', refresh),
      );
      confirm.focus();
    }));
    return controls;
  }
  async function run(label, work) {
    const sequence = ++request;
    root.setAttribute('aria-busy', 'true');
    for (const b of root.querySelectorAll('button')) b.disabled = true;
    announce(label);
    try {
      await work(() => sequence === request);
    } catch (e) {
      if (sequence === request) error(e);
    } finally {
      if (sequence === request) {
        root.removeAttribute('aria-busy');
        for (const b of root.querySelectorAll('button')) b.disabled = false;
      }
    }
  }
  function refresh() {
    // Remove displayed evidence while renewing the viewer's access.
    const restoreFocus = root.contains(document.activeElement);
    reset('Checking property sources…');
    return run('Reading Jira and Confluence.', async (valid) => {
      const data = await call('report', {});
      if (valid()) {
        if (data.mode === 'empty') first(data.issue);
        else ready(data);
        if (restoreFocus && document.hasFocus()) root.querySelector('h1').focus();
        announce('Source check complete.');
      }
    });
  }
  function guide() {
    const d = fold('How to write the source notes', 'box');
    d.append(
      el(
        'p',
        'Publish dedicated pages for this unit. In tour notes, use a dated heading with the local IANA time zone, then one heading per client, such as “Tenant name — Passed” or “Tenant name — Shortlisted”. Put each reason beneath it.',
      ),
    );
    d.append(
      el(
        'p',
        'In the circular, date each change with “Effective YYYY-MM-DD” and use the same time zone. Record the earlier terms that applied on the tour date. Give explicit opening and closing times with am or pm, or say the dock is closed. State area in usable square feet.',
      ),
    );
    d.append(
      el(
        'p',
        'For a Jira .txt tour note, use UTF-8, a dated visit and time zone, then a client decision and its reason on separate lines. Only files up to 32 KiB are supported. A scanned PDF needs manual review.',
      ),
    );
    return d;
  }
  function first(issue) {
    reset('Watch this property', issue.key + ' · ' + issue.summary);
    root.append(
      el(
        'p',
        'Connect tour decisions to the landlord’s terms. When a recorded condition changes, the broker can see whom to call and why.',
        'lede',
      ),
    );
    const tools = el('div', undefined, 'toolbar');
    tools.append(
      button('Use my own data', () => choose(issue), 'primary'),
      button('Load sample project', () => sample(issue)),
    );
    root.append(tools, guide());
  }
  function choose(issue) {
    run('Finding linked pages.', async (valid) => {
      const { candidates } = await call('discover', {});
      if (!valid()) return;
      reset('Choose the evidence', issue.key).querySelector('h1').focus();
      root.append(
        el(
          'p',
          'Link the published Confluence circular and tour pages on this Jira issue. You can also attach one UTF-8 .txt tour note (32 KiB or less). Refresh after saving.',
          'lede',
        ),
      );
      const area = el('section', undefined, 'box');
      const circulars = candidates.filter((p) => !p.attachment);
      if (candidates.length < 2 || !circulars.length)
        area.append(
          el(
            'p',
            'Link a Confluence circular and a separate tour page or text attachment.',
          ),
        );
      else {
        const field = el('fieldset');
        field.append(el('legend', 'Tour decisions'));
        for (const p of candidates) {
          const label = el('label', undefined, 'check'),
            input = el('input');
          input.type = 'checkbox';
          input.name = 'tourPage';
          input.value = p.id;
          const ref = p.attachment ? 'Attachment ' + p.id.slice(5) : 'Page ' + p.id;
          label.append(input, document.createTextNode(' ' + p.title));
          const candidate = el('div', undefined, 'candidate');
          candidate.append(label, link('Open ' + ref.toLowerCase(), p.url));
          field.append(candidate);
        }
        const label = el('label', 'Landlord circular'),
          select = el('select');
        select.name = 'landlordCircular';
        select.append(new Option('Choose a page', ''));
        for (const p of circulars) select.append(new Option(p.title + ' · Page ' + p.id, p.id));
        label.append(select);
        area.append(field, label);
        const msg = el('p', undefined, 'meta');
        msg.id = 'source-selection-error';
        msg.setAttribute('role', 'alert');
        field.setAttribute('aria-describedby', msg.id);
        select.setAttribute('aria-describedby', msg.id);
        area.addEventListener('change', () => {
          msg.textContent = '';
        });
        area.append(
          button(
            'Watch this unit',
            () => {
              const notes = [...field.querySelectorAll(':checked')].map((i) => i.value);
              if (!notes.length || notes.length > 4) {
                msg.textContent = 'Choose between one and four tour decision pages.';
                field.querySelector('input').focus();
                return;
              }
              if (!select.value || notes.includes(select.value)) {
                msg.textContent = 'Choose a separate landlord circular from the list.';
                select.focus();
                return;
              }
              run('Saving source links.', async (valid) => {
                await call('enroll', { notes, circular: select.value });
                if (valid()) await refresh();
              });
            },
            'primary',
          ),
          msg,
        );
      }
      root.append(
        area,
        button('Refresh linked pages', () => choose(issue)),
        button('Back', refresh),
        guide(),
      );
    });
  }
  function sample(issue) {
    reset('Load a fictional sample', issue.key).querySelector('h1').focus();
    root.append(
      el(
        'p',
        'Create a separate fictional property in this Jira project and two published pages in a space you can edit. Only source records and their links are created.',
        'lede',
      ),
    );
    const label = el('label', 'Confluence space key'),
      input = el('input');
    input.name = 'spaceKey';
    input.autocomplete = 'off';
    input.spellcheck = false;
    label.append(input);
    const status = el('p', undefined, 'meta');
    status.id = 'sample-status';
    input.setAttribute('aria-describedby', status.id);
    status.setAttribute('role', 'status');
    root.append(
      label,
      button(
        'Create sample sources',
        () =>
          run('Setting up the sample.', async (valid) => {
            if (!input.value.trim()) {
              input.focus();
              status.textContent = 'Enter a space key.';
              return;
            }
            let result;
            const spaceKey = input.value.trim();
            input.readOnly = true;
            for (const stage of ['issue', 'notes', 'circular', 'finish']) {
              if (!valid()) return;
              result = await call('sample', { spaceKey, stage });
              if (!valid()) return;
              status.textContent = result.step;
            }
            reset('Sample property ready');
            root.append(
              link('Open the sample in Jira', result.url),
              el(
                'p',
                'On the property, open Revisit to review the dated terms and client decisions.',
                'meta',
              ),
            );
            root.querySelector('a').focus();
          }),
        'primary',
      ),
      button('Back', refresh),
      status,
    );
  }
  function quote(label, source, lines, date) {
    const section = el('section', undefined, 'passage');
    section.append(el('h3', label));
    lines.forEach((line) => section.append(el('blockquote', line)));
    section.append(link(sourceLabel(source), source.url), el('p', date, 'meta'));
    return section;
  }
  function rowView(row, data) {
    const d = fold('', 'row'),
      summary = d.firstChild;
    summary.append(
      el('span', row.client, 'client'),
      el('small', ' · ' + row.status),
      el('span', row.summary, 'sentence'),
    );
    const detail = el('div');
    d.append(detail);
    let loadNumber = 0;
    d.addEventListener('toggle', async () => {
      const attempt = ++loadNumber;
      detail.replaceChildren();
      detail.removeAttribute('aria-busy');
      if (!d.open) return;
      detail.setAttribute('aria-busy', 'true');
      detail.append(el('p', 'Checking access to evidence…', 'meta'));
      try {
        const verified = await call('evidence', { rowKey: row.key, signature: data.signature });
        if (d.open && d.isConnected && loadNumber === attempt) {
          detail.replaceChildren();
          renderEvidence(detail, verified, data);
          detail.removeAttribute('aria-busy');
          announce('Evidence ready.');
        }
      } catch (err) {
        if (d.isConnected && loadNumber === attempt) error(err);
      }
    });
    return d;
  }
  function renderEvidence(d, row, data) {
    const cols = el('div', undefined, 'evidence');
    cols.append(
      quote(
        'Tour decision',
        row.source,
        row.quotes,
        'Recorded ' + (row.date ?? 'date missing') + ' · ' + (row.zone ?? 'time zone missing'),
      ),
    );
    const evidence = el('div');
    const seen = new Set();
    for (const entry of row.evidence) {
      const after = entry.after;
      if (!after || seen.has(after.quote)) continue;
      seen.add(after.quote);
      evidence.append(
        quote(
          'Landlord terms',
          after.source,
          [after.quote],
          'Effective ' + after.date + ' · ' + row.zone,
        ),
      );
      if (entry.before && entry.before.quote !== after.quote) {
        const history = fold('Terms on the tour date');
        history.append(
          quote(
            'Earlier terms',
            entry.before.source,
            [entry.before.quote],
            'Effective ' + entry.before.date,
          ),
        );
        evidence.append(history);
      }
    }
    for (const fact of row.conflictingTerms ?? []) {
      if (seen.has(fact.quote)) continue;
      seen.add(fact.quote);
      evidence.append(quote('Conflicting landlord terms', fact.source, [fact.quote],
        'Effective ' + fact.date + ' · ' + row.zone));
    }
    if (!seen.size) {
      const current = data.revisions.at(-1);
      evidence.append(
        quote('Landlord circular', current, [], 'Open the source to resolve the missing evidence.'),
      );
    }
    cols.append(evidence);
    d.append(cols);
    if (['Call back', 'At risk'].includes(row.group)) {
      const action = el('div', undefined, 'toolbar');
      if (row.followUp) {
        action.append(link('Open Jira follow-up', row.followUp.url),
          el('span', [row.followUp.key, row.followUp.status].filter(Boolean).join(' · '), 'meta'));
        d.append(action);
        return d;
      }
      action.append(
        button(
          'Create follow-up',
          () => {
            const trigger = action.firstElementChild;
            const approve = button(
              'Approve and create',
              () =>
                run('Checking access and creating the linked work item.', async (valid) => {
                  const result = await call('approve', {
                    rowKey: row.key,
                    signature: data.signature,
                  });
                  if (!valid() || !action.isConnected) return;
                  action.replaceChildren(link('Open Jira follow-up', result.url));
                  action.firstChild.focus();
                  announce('The linked follow-up is ready.');
                }),
              'primary',
            );
            action.replaceChildren(
              el(
                'p',
                'Create a Jira subtask titled “Review changed property terms with the broker”. It links to this property. The client’s name and quoted passages stay in Revisit.',
              ),
              approve,
              button('Cancel', () => {
                action.replaceChildren(trigger);
                trigger.focus();
              }),
            );
            approve.focus();
          },
          'primary',
        ),
      );
      d.append(action);
    }
    return d;
  }
  function ready(data) {
    const header = reset('Property decisions', data.issue.key + ' · ' + data.issue.summary);
    header.append(button('Recheck now', refresh));
    const actionable = data.rows.some((r) => r.group === 'Call back' || r.group === 'At risk');
    if (!actionable)
      root.append(
        el(
          'p',
          data.rows.length
            ? 'No calls are ready from the available evidence.'
            : 'No decision headings were recognized. Review the linked tour notes.',
          'lede',
        ),
      );
    for (const [i, group] of actions.entries()) {
      const rows = data.rows.filter((r) => r.group === group);
      if (!rows.length) continue;
      const section =
        group === 'Unchanged'
          ? fold('Unchanged (' + rows.length + ')', 'group')
          : el('section', undefined, 'group');
      if (group !== 'Unchanged') {
        const h = el('h2');
        h.append(el('span', group, 'action-label ' + styles[i]));
        section.append(h);
      }
      rows.forEach((row) => section.append(rowView(row, data)));
      root.append(section);
    }
    const sources = fold('Source revisions and evaluation', 'fine');
    sources.append(
      el(
        'p',
        'Checked ' +
          new Date(data.checkedAt).toLocaleString() +
          '. ' +
          (data.eventAt
            ? 'Background check received ' + new Date(data.eventAt).toLocaleString() + '.'
            : 'No background receipt for these revisions yet. Recheck now reads the published sources.'),
        'meta',
      ),
    );
    for (const p of data.revisions) {
      const item = el('p');
      item.append(
        link(sourceLabel(p), p.url),
        document.createTextNode(' · Modified ' + new Date(p.modified).toLocaleString()),
      );
      sources.append(item);
    }
    sources.append(el('p', 'Circular at enrollment · v' + data.baselineVersion, 'meta'), guide());
    sources.append(changeSources());
    root.append(sources);
  }
  const regain = () => {
    if (document.hidden) {
      request++;
      announce('');
      reset('Checking property sources…');
    } else refresh();
  };
  document.addEventListener('visibilitychange', regain);
  refresh();
  return () => {
    request++;
    document.removeEventListener('visibilitychange', regain);
  };
}
