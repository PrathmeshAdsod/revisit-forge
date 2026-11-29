import { randomUUID } from 'node:crypto';
import { fingerprint, evaluate } from './domain/evaluate.js';
import { id } from './domain/documents.js';

const unavailable='A required source is no longer linked or accessible. Check the links and permissions in Jira and Confluence.';
export const configKey=issueId=>'property:'+id(issueId);
const reverseKey=pageId=>'source:'+id(pageId);
const options={keyPolicy:'FAIL_IF_EXISTS'};
export async function claim(store,key,value) {
  try {await store.set(key,value,options);return true;}
  catch(e) {if(await store.get(key)!==undefined) return false;throw e;}
}
export async function discover(api,issueId) {
  const issue=await api.getIssue(issueId);
  await api.mayEdit(issueId);
  const links=await api.links(issue);
  const candidates=[];
  for(const pageId of links.pages) {
    // A missing page should not disclose its metadata or prevent choosing visible pages.
    try {const p=await api.page(pageId,links.origin,{meta:true});candidates.push({id:p.id,title:p.title});} catch {}
  }
  return {candidates};
}
export async function enroll(api,store,issueId,notes,circular) {
  id(circular);
  if (!Array.isArray(notes)||notes.length<1||notes.length>4) throw Error('Choose one to four tour pages.');
  const pageIds=[...notes.map(id),circular];
  if(new Set(pageIds).size!==pageIds.length) throw Error('Choose different pages for the notes and circular.');
  const issue=await api.getIssue(issueId);
  await api.mayEdit(issueId);
  const links=await api.links(issue);
  if(pageIds.some(p=>!links.pages.includes(p))) throw Error(unavailable);
  const docs=[];
  for(const p of pageIds) docs.push(await api.page(p,links.origin));
  const cfg={generation:randomUUID(),notes:notes.slice().sort(),circular,baselineVersion:docs.at(-1).version};
  // One atomic enrollment. Every source belongs to one unit. No partial reservations.
  const previous=await store.get(configKey(issueId));
  if(previous && previous.circular===cfg.circular && JSON.stringify(previous.notes)===JSON.stringify(cfg.notes)) return previous;
  if(previous) throw Error('This unit already has a source selection. Stop watching before choosing different pages.');
  const records=[[configKey(issueId),cfg],...pageIds.map(p=>[reverseKey(p),{issueId}])];
  try { await store.reserve(records,cfg.generation); }
  catch {throw Error('Source selection changed or a page is already assigned to a unit. Reopen the property and choose dedicated pages.');}
  return cfg;
}
export async function stopWatching(api,store,issueId) {
  await api.getIssue(issueId);await api.mayEdit(issueId);
  const cfg=await store.get(configKey(issueId));
  if (!cfg) return;
  // Concurrent stops cannot interleave release/re-enrollment with unrelated work.
  await store.release([configKey(issueId),...cfg.notes.map(reverseKey),reverseKey(cfg.circular)],cfg.generation);
}
async function sources(api,issueId,cfg,meta=false) {
  const issue=await api.getIssue(issueId);
  const {origin,pages}=await api.links(issue);
  const ids=[...cfg.notes,cfg.circular];
  if(ids.some(p=>!pages.includes(p))) throw Error(unavailable);
  const all=[];
  for(const p of ids) all.push(await api.page(p,origin,{meta}));
  return {issue,origin,all,signature:fingerprint([issue.id,cfg,all.map(p=>[p.id,p.version])])};
}
export async function report(api,store,issueId,{record=false,now=new Date()}={}) {
  const issue=await api.getIssue(issueId);
  const cfg=await store.get(configKey(issueId));
  if(!cfg) return {mode:'empty',issue:{key:issue.key,summary:issue.fields.summary}};
  for(let attempt=0;attempt<2;attempt++) {
    const snapshot=await sources(api,issueId,cfg);
    const circular=snapshot.all.at(-1);
    const baseline=cfg.baselineVersion===circular.version?circular:await api.page(cfg.circular,snapshot.origin,{version:cfg.baselineVersion});
    const rows=evaluate({notes:snapshot.all.slice(0,-1),circular,baseline,now});
    const verify=await sources(api,issueId,cfg,true);
    const active=await store.get(configKey(issueId));
    if(fingerprint(active??null)!==fingerprint(cfg)) throw Error('Source selection changed. Reopen Revisit.');
    if(verify.signature!==snapshot.signature) continue;
    // Receipts are keyed by the exact revision tuple. A late event can never replace a newer result.
    const receipt='checked:'+issueId+':'+snapshot.signature;
    const eventAt=await store.get(receipt);
    if(record && !eventAt) await store.set(receipt,now.toISOString(),{ttl:{value:30,unit:'DAYS'}});
    return {mode:'ready',issue:{key:issue.key,summary:issue.fields.summary},signature:snapshot.signature,rows,
      checkedAt:now.toISOString(),eventAt:eventAt??null,
      revisions:snapshot.all.map(({id,title,version,modified,url})=>({id,title,version,modified,url})),
      baselineVersion:baseline.version};
  }
  throw Error('The evidence changed during both checks. Recheck now to use the newest revision.');
}
export async function follow(api,store,issueId,{rowKey,signature}) {
  const current=await report(api,store,issueId);
  const row=current.rows?.find(r=>r.key===rowKey);
  if(current.signature!==signature||!row||!['Call back','At risk'].includes(row.group)) throw Error('The decision changed. Recheck and approve the current evidence.');
  const marker=fingerprint([issueId,row.actionKey]);
  const key='follow:'+id(issueId)+':'+marker;
  const parent=await api.getIssue(issueId);
  const type=await api.issueType(parent.fields.project.id,true);
  if(!await claim(store,key,{state:'pending'})) {
    const prior=await store.get(key);
    if(prior?.id) return {url:await api.openIssue(prior.id)};
    // Unknown POST outcome. Inspect existing children, never repeat the creation blindly.
    for(const child of (parent.fields.subtasks??[]).slice(-30)) {
      if(await api.markerFor(child.id)===marker) {
        const url=await api.openIssue(child.id);
        await store.set(key,{id:child.id});return {url};
      }
    }
    throw Error('A follow-up is pending confirmation in Jira. Reopen the panel and retry to find the same item.');
  }
  let submitted=false;
  try {
    const fresh=await report(api,store,issueId);
    if(fresh.signature!==signature || fresh.rows?.find(r=>r.key===rowKey)?.actionKey!==row.actionKey) throw Error('The decision changed before approval. Recheck the evidence.');
    submitted=true;
    const task=await api.createIssue({project:{id:parent.fields.project.id},parent:{id:issueId},issuetype:{id:type},summary:'Review changed property terms with the broker'},marker);
    await store.set(key,{id:id(task.id)});
    return {url:await api.openIssue(task.id)};
  } catch(err) {
    if(!submitted || err.definitelyRejected) await store.delete(key);
    throw err;
  }
}
export async function processEvent(api,store,event) {
  const pageId=String(event.content?.id??'');
  if(!/^\d+$/.test(pageId)) return;
  const ref=await store.get(reverseKey(pageId));
  if(!ref) return;
  await report(api,store,ref.issueId,{record:true});
}
