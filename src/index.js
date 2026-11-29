import Resolver from '@forge/resolver';
import { store } from './store.js';
import { platform, SourceError } from './platform.js';
import { id } from './domain/documents.js';
import { discover, enroll, follow, processEvent, report, stopWatching } from './workflow.js';
import { sampleStep } from './sample.js';

const resolver=new Resolver();
function define(name,fn) {
  resolver.define(name,async ({context,payload})=>{
    if(!context.accountId) return {error:'Sign in to view this property.'};
    try {
      const issueId=id(context.extension?.issue?.id);
      return {data:await fn(platform(),store,issueId,payload??{})};
    } catch(e) {
      // Never return remote bodies, tokens, partial rows, counts, or error stacks.
      const expected=e instanceof SourceError || (e.constructor===Error && /^[A-Z][^{}\n]*[.!)]$/.test(e.message) && e.message.length<180);
      return {error:expected?e.message:'The source check could not finish. Check access and retry.'};
    }
  });
}
define('report',(a,s,i)=>report(a,s,i));
define('discover',(a,s,i)=>discover(a,i));
define('enroll',(a,s,i,p)=>enroll(a,s,i,p.notes,p.circular));
define('stop',stopWatching);
define('approve',follow);
define('sample',sampleStep);
export const handler=resolver.getDefinitions();
export async function sourceEvent(event) {
  // Re-evaluate exact opted-in records only. Background access can persist revision receipts only.
  await processEvent(platform(true),store,event);
}
