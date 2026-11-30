import { UserError } from './errors.js';
import { createHash } from 'node:crypto';
import { sourceRef } from './documents.js';

export const fingerprint = (value) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');
const datePattern = /\b\d{4}-\d{2}-\d{2}\b/g;
const zonePattern = /\b(?:UTC|[A-Z][A-Za-z_]+\/[A-Za-z_]+(?:\/[A-Za-z_]+)?)\b/g;
const dayPattern =
  /\b(weekdays?|saturdays?|sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?)\b/gi;
const clockPattern = /\b(noon|midnight|(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:am|pm))\b/gi;
const betweenClocks = new RegExp(
  '\\bbetween\\s+' + clockPattern.source + '\\s+and\\s+' + clockPattern.source,
  'gi',
);
const areaPattern =
  /\b(\d{1,3}(?:,\d{3})+|\d+)\s*(?:usable\s+)?(?:sq\.?\s*ft\.?|square\s+feet|ft²)(?!\w)/gi;
const unsure =
  /\b(?:might|maybe|possibly|pending|tbd|unless|except|occasionally|sometimes|subject to|approximately|roughly|tentative|alternatively|or|not|cannot|can't|never|no longer|by appointment|at most|maximum|less than|greater than|more than|up to|gross|rentable|overnight|holidays?)\b/i;
const conditionalAccess = /\b(?:if|provided|providing|approvals?|approv(?:es?|ed)|permission|consent|authori[sz]ation|reservations?|bookings?|appointments?|advance notice)\b/i;
const unscopedCondition = /^(?:(?:prior|advance|written|landlord|owner|manager|management)\s+)*(?:approval|permission|consent|authori[sz]ation|reservations?|booking|appointments?)\b|^(?:(?:advance|prior|written) notice (?:is )?required|by appointment|subject to|only if|provided that|unless|except|this (?:requires|depends)|these (?:hours|terms|windows) require)\b/i;
const dockSubject = /\b(?:dock|loading|receiving|deliveries|delivery)\b/i;
const areaSubject = /\b(?:area|floor|usable|size|square feet|sq\.?\s*ft|sqm)\b/i;
const parkingSubject = /^\s*(?:(?:visitor|staff|tenant|overnight|on-site|the)\s+)*parking\b/i;
const linkedAccess = /\b(?:dock|loading|unload\w*|receiv\w*|deliver\w*|access|entrance|floor|area|usable|truck|window)\b/i;
const statusPattern =
  /^(.*?)\s*(?:[—–|:]\s*|\s+-\s+|\s+)(?:(?:has|had)\s+)?(passed|declined|rejected|shortlisted|short-listed|on the shortlist)\b(.*)$/i;
const unique = (values) => [...new Set(values)];
const daysOf = (text) =>
  unique([...text.matchAll(dayPattern)].map((m) => m[1].toLowerCase().replace(/s$/, '')));
const clocksOf = (text) =>
  [...text.matchAll(clockPattern)].map((m) => {
    const clock = m[1].toLowerCase().replace(/\s/g, '');
    if (clock === 'noon') return 720;
    if (clock === 'midnight') return 0;
    const [, h, min, ampm] = /^(\d+)(?::(\d+))?(am|pm)$/.exec(clock);
    return ((+h % 12) + (ampm === 'pm' ? 12 : 0)) * 60 + +(min ?? 0);
  });
const areaOf = (text) =>
  [...text.matchAll(areaPattern)].map((m) => Number(m[1].replaceAll(',', '')));
function datesOf(text) {
  return unique(
    [...text.matchAll(datePattern)].map((m) => {
      const stamp = new Date(m[0] + 'T12:00:00Z');
      return Number.isFinite(+stamp) && stamp.toISOString().startsWith(m[0]) ? m[0] : '?';
    }),
  );
}
function metadata(page) {
  const zones = unique(
    page.blocks.flatMap((b) => [...b.text.matchAll(zonePattern)].map((m) => m[0])),
  );
  if (zones.length !== 1) return null;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zones[0] });
    return zones[0];
  } catch {
    return null;
  }
}
function localDate(now, zone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const named = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return [named.year, named.month, named.day].join('-');
}
function sentences(text) {
  // A unit abbreviation is part of the sentence. Keep the original block for quoting.
  return text.replace(/\bsq\.(?=\s*ft\b)/gi, 'sq').split(/(?<=[.!?])\s+|\n+/);
}
function pieces(text) {
  return text
    // Normalize only for parsing. The published paragraph remains the evidence quote.
    .replace(betweenClocks, 'from $1 to $2')
    .split(/;+|\s+(?:and|but|plus)\s+|,\s+(?=[A-Za-z])/i)
    .map((x) => x.trim())
    .filter(Boolean);
}
function requirement(clause) {
  if (
    unsure.test(clause) || conditionalAccess.test(clause) ||
    /\b(?:without|provided|if|except|excluding|doesn['’]t|can['’]t|won['’]t|only if|needs? (?:both|either))\b/i.test(
      clause,
    ) ||
    /\bwith(?:out)?\s+(?:a|an|the|additional|refrigerat\w*|cold)\b/i.test(clause)
  )
    return null;
  if (/\d\.\d|\b(?:with|subject to|as well as|in addition to|including|plus)\b/i.test(clause))
    return null;
  const areas = areaOf(clause),
    times = clocksOf(clause),
    days = daysOf(clause);
  if (
    areas.length === 1 &&
    areas[0] > 0 &&
    /\busable\b/i.test(clause) &&
    /\b(?:minimum|at least|needs?|requires?|no fewer than)\b/i.test(clause) &&
    !times.length
  ) {
    return { key: 'area', value: areas[0] };
  }
  if (
    times.length === 1 &&
    days.length === 1 &&
    !areas.length &&
    /\b(?:dock|deliver\w*|truck|receiv\w*|unload\w*|pickup|collection|loading)\b/i.test(clause) &&
    !/\b(?:after|before|until|between|from|earliest|latest)\b/i.test(clause)
  ) {
    return { key: days[0], value: times[0] };
  }
  return null;
}
function decisions(page) {
  const results = [];
  const zone = metadata(page);
  const source = sourceRef(page);
  let date, current;
  for (const { text, kind } of page.blocks) {
    const dates = datesOf(text);
    const match = statusPattern.exec(text);
    if (match && match[1].trim() && match[1].length <= 100) {
      current = {
        client: match[1].trim(),
        status: /short/i.test(match[2]) ? 'Shortlisted' : 'Passed',
        date: dates.length === 1 ? dates[0] : dates.length ? '?' : date,
        passages: [],
        requirements: [],
        source,
        zone,
      };
      results.push(current);
      const remainder = match[3]
        .replace(datePattern, '')
        .replace(/^[\s.|,:—–-]+|[\s.|,:—–-]+$/g, '');
      if (remainder) addPassage(current, text, remainder);
    } else if ((kind === 'heading' || !current) && dates.length) {
      date = dates.length === 1 ? dates[0] : '?';
      current = null;
    } else if (kind === 'heading') {
      current = null;
    } else if (current) addPassage(current, text, text);
  }
  return results;
}
function addPassage(row, quote, body) {
  row.passages.push(quote);
  for (const clause of sentences(body).flatMap(pieces)) {
    const req = requirement(clause);
    if (req) row.requirements.push(req);
    else row.unclear = true;
  }
}
function landlord(page) {
  const facts = [];
  const source = sourceRef(page);
  const restrictedDates = new Set();
  let effective;
  for (const { text, kind } of page.blocks) {
    const dates = datesOf(text);
    if (/\b(?:effective|in effect|as of|applies from)\b/i.test(text)) {
      effective = dates.length === 1 ? dates[0] : '?';
    } else if (kind === 'heading' && dates.length) effective = '?';
    // A separately stated parking rule does not change the receiving window.
    const statements = sentences(text).filter(
      (part) => !parkingSubject.test(part) || linkedAccess.test(part),
    );
    for (const statement of statements) {
      const qualifier = statement.trim();
      const requiresPermission = /^(?:(?:it|this|they|you)\s+)?(?:requires?|needs?|must)\b/i.test(qualifier) &&
        conditionalAccess.test(qualifier);
      if (
        (unscopedCondition.test(qualifier) || requiresPermission) &&
        !dockSubject.test(statement) && !areaSubject.test(statement) && !/\bparking\b/i.test(statement)
      ) {
        restrictedDates.add(effective);
      }
    }
    const restricted = statements.some((part) => unsure.test(part) || conditionalAccess.test(part));
    if (kind === 'heading' && !daysOf(text).length && !areaOf(text).length && !restricted) continue;
    for (const clause of statements.flatMap(pieces)) {
      const days = daysOf(clause);
      const area = areaOf(clause);
      const isArea = areaSubject.test(clause);
      const isDock = dockSubject.test(clause);
      if (!isArea && !isDock) continue;
      const keys = [
        ...(isArea ? ['area'] : []),
        ...(isDock ? (days.length ? days : ['any-day']) : []),
      ];
      for (const key of keys) {
        let value = null;
        if (
          !restricted &&
          !/\d\.\d|\b(?:excluding|without|only if|with permission|appointment)\b/i.test(clause) &&
          !(isDock && isArea)
        ) {
          if (key === 'area' && area.length === 1 && area[0] > 0 && /\busable\b/i.test(clause))
            value = area[0];
          const clocks = clocksOf(clause);
          if (key !== 'area' && days.length === 1) {
            const closure =
              /\b(?:closed|unavailable|inaccessible|no|shut(?:down)?|closure|blocked)\b/i.test(clause);
            if (closure) {
              // A timed closure does not establish the hours that the dock is open.
              if (!clocks.length && /\bclosed\b/i.test(clause)) value = { closed: true };
            } else if (
              clocks.length === 2 &&
              clocks[0] < clocks[1] &&
              /\b(?:to|until|through|between)\b|[–-]/i.test(clause)
            )
              value = { start: clocks[0], end: clocks[1] };
            else if (
              clocks.length === 1 &&
              /\b(?:until|clos(?:e|es|ing)(?:\s+(?:at|to))?)\s+/i.test(clause)
            )
              value = { end: clocks[0] };
          }
        }
        facts.push({ key, value, date: effective, quote: text, source });
      }
    }
  }
  // Without an explicit subject, an approval condition qualifies the whole dated notice.
  for (const fact of facts) {
    if (restrictedDates.has(undefined) || restrictedDates.has(fact.date)) fact.value = null;
  }
  return facts;
}
const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
function factAt(facts, key, date, conflicts) {
  const matches = facts.filter(
    (f) =>
      f.key === key ||
      (key !== 'area' && f.key === 'any-day') ||
      (weekdays.includes(key) && f.key === 'weekday') ||
      (key === 'weekday' && weekdays.includes(f.key)),
  );
  if (matches.some((f) => !f.date || f.date === '?')) return null;
  const active = matches.filter((f) => f.date <= date).sort((a, b) => b.date.localeCompare(a.date));
  const first = active[0];
  if (
    !first ||
    first.value === null ||
    first.key === 'any-day' ||
    (key === 'weekday' && first.key !== 'weekday')
  )
    return null;
  const other = active.find(
    (f) => f.date === first.date && JSON.stringify(f.value) !== JSON.stringify(first.value),
  );
  if (other) {
    if (conflicts && other.value !== null) conflicts.push(first, other);
    return null;
  }
  return first;
}
function fit(req, fact) {
  if (!fact) return null;
  if (req.key === 'area') return req.value <= fact.value;
  if (fact.value.closed || req.value >= fact.value.end) return false;
  if (fact.value.start === undefined) return null;
  return req.value >= fact.value.start;
}
function clock(minutes) {
  const h = Math.floor(minutes / 60);
  return (
    (h % 12 || 12) +
    (minutes % 60 ? ':' + String(minutes % 60).padStart(2, '0') : '') +
    (h < 12 ? ' am' : ' pm')
  );
}
function explain(req, fact, pass, previous) {
  if (req.key === 'area') {
    const prefix = previous
      ? 'Usable area changed from ' + previous.value.toLocaleString('en-US') + ' to '
      : 'The unit offers ';
    return (
      prefix +
      fact.value.toLocaleString('en-US') +
      ' usable sq ft against a ' +
      req.value.toLocaleString('en-US') +
      ' sq ft minimum.'
    );
  }
  const day = req.key.charAt(0).toUpperCase() + req.key.slice(1);
  let state = fact.value.closed
    ? 'is closed'
    : fact.value.start === undefined
      ? 'closes at ' + clock(fact.value.end)
      : 'runs from ' + clock(fact.value.start) + ' to ' + clock(fact.value.end);
  if (previous) {
    const prior = previous.value;
    if (prior.closed && !fact.value.closed && fact.value.start !== undefined) {
      state =
        'changed from closed to open ' + clock(fact.value.start) + ' to ' + clock(fact.value.end);
    } else if (!prior.closed && fact.value.closed) {
      state = 'is now closed';
    } else if (prior.end !== fact.value.end && prior.start === fact.value.start) {
      state = 'now closes at ' + clock(fact.value.end) + ' instead of ' + clock(prior.end);
    } else {
      state = 'now ' + state;
    }
  }
  return (
    day +
    ' dock access ' +
    state +
    ', ' +
    (pass ? 'covering' : 'excluding') +
    ' the ' +
    clock(req.value) +
    ' delivery.'
  );
}
export function evaluate({ notes, circular, baseline = circular, now = new Date() }) {
  const zone = metadata(circular),
    oldZone = baseline === circular ? zone : metadata(baseline);
  const today = zone ? localDate(now, zone) : '';
  const latest = landlord(circular),
    earlier = baseline === circular ? latest : landlord(baseline);
  const all = notes.flatMap(decisions);
  if (all.length > 24 || all.some((d) => d.requirements.length > 8))
    throw new UserError(
      'Use up to 24 decisions per unit and eight recorded requirements per decision.',
    );
  const occurrences = new Map();
  const rows = all.map((d) => {
    const identity = fingerprint([d.source.id, d.client.toLowerCase(), d.status]);
    const occurrence = occurrences.get(identity) ?? 0;
    occurrences.set(identity, occurrence + 1);
    // Conflicting entries stay in review. Each disclosure must open its own passage.
    const key = occurrence === 0 ? identity : fingerprint([identity, occurrence]);
    const row = {
      key,
      client: d.client,
      status: d.status,
      date: d.date,
      zone: d.zone,
      source: d.source,
      quotes: d.passages,
      group: 'Needs review',
      summary: 'Confirm the decision date, local time zone and every recorded requirement.',
      evidence: [],
    };
    if (
      !zone ||
      zone !== d.zone ||
      oldZone !== zone ||
      !d.date ||
      d.date === '?' ||
      d.date > today ||
      d.unclear ||
      !d.requirements.length
    )
      return row;
    if (all.filter((other) => other.client.toLowerCase() === d.client.toLowerCase()).length > 1)
      return {
        ...row,
        summary: 'More than one decision names this client. Confirm the current decision.',
      };
    const conflicts = [];
    const results = d.requirements.map((req) => {
      const enrolledTerm = factAt(earlier, req.key, d.date);
      const tourTerm = factAt(latest, req.key, d.date);
      // A later effective amendment can already apply to a tour recorded after enrollment.
      const before =
        tourTerm && (!enrolledTerm || tourTerm.date > enrolledTerm.date) ? tourTerm : enrolledTerm;
      const after = factAt(latest, req.key, today, conflicts);
      let was = fit(req, before),
        is = fit(req, after);
      // A recorded shortlist confirms the delivery was possible before a closing-only change.
      const recordedDelivery =
        d.status === 'Shortlisted' && req.key !== 'area' && before?.value?.end > req.value;
      if (was === null && recordedDelivery && before.value.start === undefined) was = true;
      if (
        is === null &&
        was === true &&
        after?.value?.end > req.value &&
        after.value.start === undefined
      )
        is = true;
      return { req, before, after, was, is };
    });
    row.evidence = results.map((r) => ({ before: r.before, after: r.after }));
    if (conflicts.length) {
      return {
        ...row,
        summary: 'The circular gives conflicting terms for the same effective date. Confirm which applies.',
        conflictingTerms: [...new Set(conflicts)],
      };
    }
    if (results.some((r) => r.is === null || r.was === null))
      return { ...row, summary: 'The dated terms do not establish every required condition.' };
    const passed = d.status === 'Passed',
      onceFit = results.every((r) => r.was),
      nowFit = results.every((r) => r.is);
    if ((passed && onceFit) || (!passed && !onceFit))
      return {
        ...row,
        summary:
          'The original terms and recorded decision disagree. Check the tour date and reason.',
      };
    row.group = passed && nowFit ? 'Call back' : !passed && !nowFit ? 'At risk' : 'Unchanged';
    const decisive = row.group === 'Call back'
      ? results.find((r) => !r.was)
      : results.find((r) => !r.is) ?? results[0];
    row.summary = explain(
      decisive.req,
      decisive.after,
      decisive.is,
      row.group === 'Unchanged' ? undefined : decisive.before,
    );
    row.actionKey = fingerprint([
      key,
      d.status,
      d.date,
      d.requirements,
      row.group,
      results.map((r) => [r.after.key, r.after.value]),
    ]);
    return row;
  });
  return rows.sort((a, b) => a.client.localeCompare(b.client, 'en') || a.key.localeCompare(b.key));
}
