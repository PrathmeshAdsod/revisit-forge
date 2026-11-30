# Release verification

## Pre-recording checks · November 30, 2026

- A separate checkout of application commit `3068610` installed from the committed lockfile with `npm ci`. All 40 tests passed, the UI built, and `npm audit` reported zero known vulnerabilities. The SDK dependency overrides replace the affected ProseMirror view and file-pattern packages. The manifest package validator passed a matching and a nonmatching file-pattern check.
- On development 2.5.0, the broker's Tuesday 3 pm delivery moved to **Needs review** when the native landlord circular at v5 made receiving conditional on approval. A separate parking-by-appointment sentence at v6 restored **Call back** and preserved the existing **RBL-2 · To Do**. Restoring the original source paragraphs produced v7 and the same follow-up. The production sample was not used for these edits.
- On development 2.6.0, publishing “Requires prior approval” as a separate paragraph at v8 also withheld the callback. After the original text was restored, v9 returned Willow to **Call back** with RBL-2.
- Forge lint found no issues and production 2.7.0 deployed. Both installations showed **Up-to-date**, with Jira and Confluence connected. On the independent site, RTR-3 displayed Cedar under **Call back**, Northline under **At risk** (tour v4, circular v5) and Elm under **Unchanged**. Northline's first follow-up was available for approval. The original-data property RTR-1 reopened RTR-2 from tour v2 and circular v2.
- The installation, walkthrough and verification links in the revised README resolve. Its maintainer instructions use the tested Node and Forge CLI versions. The repository stayed private.
- The November Forge usage dashboard showed 66.617 of 200,000 GB-seconds used, USD 0 in extra charges and USD 0 forecast. Reporting can lag by an hour.

## Competition audit release · November 30, 2026

| Check | Observed result |
| --- | --- |
| Build and deployment | 37 of 37 Node tests passed, the UI bundle built, and Forge lint reported no issues. Forge deployed development 2.4.0 and production 2.5.0. The CLI listed both existing two-product installations as up to date. This release uses the same distribution link and requests no new scopes. |
| Signed-in development test | On the personal site, Willow's Tuesday 3 pm delivery qualified under the v2 circular. Approval created RBL-2. Reopening the decision showed **RBL-2 · To Do**. Publishing a contradictory Tuesday 9–11 am window in native Confluence produced **Needs review** at circular v3. Both exact quotes appeared with the November 27 effective date. Restoring the original paragraphs produced v4, **Call back**, and the same RBL-2. |
| Independent production site | The site originally installed through the sharing link. On 2.5.0, RTR-1 reopened the pre-upgrade follow-up **RTR-2 · To Do** from Sable's authorized tour v2 and landlord v2. The earlier quote linked to Confluence's distinct historical page identity for v1. Jira showed RTR-1 as the child's parent. The source chooser on the untracked child had no candidates or sample recommendations. |
| Production fictional sample | RTR-3 still showed Cedar under **Call back**, Northline under **At risk** and Elm under **Unchanged**. Northline's tour v4 recorded 7 pm. Its circular v5 closed the weekday dock at 6 pm. The sample was left ready for a judge to approve the first task. |
| Additional regression coverage | Distinct disclosure for duplicate client entries, same-title source selection, hidden or reparented Jira children, confidential historical revisions, and a source edit between approval reads. For a stable tour v1 and circular v1/v2, the approval checked access again and downloaded three document bodies in total, one per revision. These counts come from the local workflow harness. |
| Billing | Revisit's November dashboard showed 54.2035 GB-seconds used, USD 0 charged and USD 0 forecast when inspected. Reads, writes and logs rounded to 0 GB. This app has no Rovo, Forge LLM, Gemini or external API call path. |

The original clean installation was tested in the earlier release below. This audit exercised an in-place upgrade on that site. The same human administered both sites. A second signed-in restricted identity remains outside the installed evidence. [Install and reproduce](install.md) · [Competition and bonus assessment](readiness.md)

## Production release on November 30, 2026

| Check | Observed result |
| --- | --- |
| Build and registration | Authenticated the owner in Forge, registered Revisit in its Developer Space and committed the app ID. This checkout passed 31 Node tests, the UI build and Forge lint. |
| Deployment | The production installation started with version 2.0.0. The retained-link correction shipped as 2.1.0. This release deployed as production 2.4.0 and development 2.3.0. Both the native and text-attachment properties rendered in production. |
| Personal development site | The owner enrolled RBL-1, Canal Works · Unit 7, using its two native Confluence pages. The installed development panel showed Willow Printworks under Call back after Tuesday receiving opened from 1 to 4 pm. |
| Fresh production install | On a separate active demo site, used the [distribution link](install.md) and the standard site-admin installer. Atlassian confirmed installation in both Jira and Confluence. Forge listed the production installation as up to date. The same owner administered both sites. |
| Empty installation with original records | Skipped sample setup. Created a Jira project and property RTR-1, Copper Quay · Bay 12, and published two new Confluence pages. The tour page (3932171) records a fictional Thursday 10:30 am delivery. The circular (3866952) records a Thursday closure. Both native links were saved on RTR-1. |
| Installed broker workflow | After Chrome could resolve the Forge CDN, the broker enrolled RTR-1 with **Use my own data**. Sable Paper Supply was unchanged at v1. Publishing the Thursday 9 am–noon amendment at v2 moved Sable to Call back. Its 10:30 am delivery quote linked to tour v1 and its new opening linked to circular v2. Approval opened RTR-2 with parent RTR-1. Repeated approval returned RTR-2, and Jira showed one subtask. Moving and rewriting the tour passage produced its exact revised wording at tour v2. |
| Sample A and B | The optional loader created RTR-3 and two real pages in the dedicated fictional space. Cedar was Call back, Northline At risk and Elm Unchanged. A parking-only amendment preserved the list. Moving Saturday opening to 10 am withdrew Cedar. Moving and rewriting Cedar's reason for an 11 am delivery restored it with exact tour v2 and circular v3. Removing the reason put Cedar under Needs review. No manual follow-up was approved on RTR-3. |
| Fourth tenant, ambiguity and isolation | Added Orchard Glass after deployment. Its 10:45 am requirement cleared. Inserting conflicting Saturday windows moved it to Needs review while Northline stayed At risk. A separate, similarly named RTR-4 opened untracked and refused enrollment against RTR-1's reserved sources. |
| Event delivery and overlapping edits | The installed panel displayed the original circular v2 modification at 15:06:39 IST and its background receipt at 15:06:42. In one overlapping run, publication began 320 ms after a manual recheck started. That report still showed the earlier ambiguous terms. The next recheck showed the published resolution, and the restored sample subsequently reported tour v4 and circular v5. The exact order of server-side reads in that overlap was unobservable. A deterministic local test forces the second version between the two reads and verifies a stale receipt cannot replace it. |
| Privacy | Anonymous Jira and Confluence API reads for the original issue and tour both returned HTTP 404 without the fictional record. Jira retained an automatic Confluence backlink after removal from the issue description. With the correction deployed, removing the description link withheld all rows, identities, counts and actions on RTR-1. Restoring it restored the report and reopened RTR-2. A separate, signed-in restricted viewer was tested only with the local permission adapter. No second account was available. |
| Usability and sample reset | Keyboard navigation reached the two source links, prior terms, create, approve and cancel controls. Cancel returned focus to Create follow-up. At a 960 × 750 Jira viewport, the observed panel and content both measured 494 px wide. After restoring the starting terms and decisions, repeating sample setup returned RTR-3 and preserved tour v4 and circular v5. |
| Jira attachment intake | Uploaded a new UTF-8 tour note to RTR-4 using Jira's Add attachment action. Selected the file and a dedicated Confluence circular for Bay 12A (page 3604552). Revisit quoted Lark Ceramics' Saturday 11:30 am delivery from Jira attachment 10100 alongside the circular's Saturday 11 am–2 pm window at v1. Approved and opened real subtask RTR-5 with parent RTR-4. Repeating approval on the final release returned RTR-5. RTR-1 continued to display only its own Sable decision. |
| Cost and site lifetime | After the live walkthroughs, the November dashboard still displayed USD 0 extra and USD 0 forecast. The displayed compute, storage and log counters were zero at its reporting precision. Updates can lag by an hour. This snapshot cannot measure per-walkthrough cost. The separate Forge demo site was active with an expiry of February 28, 2027, after the published judging period. The personal site's December 28 subscription warning is separate. |

The site administrator can use the [installation guide](install.md) on their own Jira and Confluence site. Under **Developer Console → Revisit → Usage and charges**, the owner can inspect usage across installations. The modeled ten-customer example below is based on the local workflow harness.

## Evidence on November 29, 2026

| Surface | Result |
| --- | --- |
| Local | The Node test suite exercises decisions, live-source replacement, permissions, exact source binding, evidence disclosure, event ordering, simultaneous approvals, lost responses and repeated sample loading. The UI bundle builds. The resolver and event entry points load against the pinned Forge packages. |
| Chrome, product UI | Created a dedicated Jira business project, a fictional property, a tour note and a landlord circular. Saved both links on the property in native Jira. Changed the circular in native Confluence. |
| Authenticated product APIs | The Jira issue description contained both exact page links. The project creation metadata exposed a subtask type. Confluence returned the published decision at v1, current circular at v2 and historical circular at v1. |
| Source comparison | Ran the local evaluator on the text read from those real product responses. A fictional Tuesday 3 pm delivery changed from unchanged under the v1 closure to Call back under the v2 1–4 pm window. The API reads used the signed-in Chrome user. |
| Local browser panel | Chrome keyboard navigation opened a decision and its evidence. Approval and cancel controls were reachable. At 390 px the evidence stacked without horizontal overflow. |
| Forge | At this point the CLI was unauthenticated. Registration stopped at login, and lint stopped for the missing registered app ID. See the November 30 production record above. |
| Costs | Account billing showed Jira and Confluence Standard at one user each, both with a USD 0.00 next-bill estimate for December 28. Developer Console displayed no assigned apps or existing Developer Space in the selector. A Revisit usage dashboard was unavailable. The underlying developer-program licence and its expiry were not established by those billing rows. |

Both personal-site product subscriptions displayed a deactivation warning for December 28 without a payment method. The event documents a separate free 90-day developer site. The production test used that option. [Event resources](https://codegeist2026.devpost.com/resources)

No broker pilot or time-saved study has been conducted.

## Local release check on November 30, 2026

The application builds with Node 24.22.3. The first release passed 28 automated tests. One mounts the production issue panel, selects the property's pages, observes a new circular revision, opens its evidence and submits the approval twice. Both attempts open the same simulated Jira child. Revoking access then removes the client and action counts from the panel. This test uses in-memory product and storage adapters. Live coverage appears in the release table above.

A regression test reproduced a false callback when a landlord described a closure between two times. Partial-day closures now go to review, and an explicitly open “between noon and 5 pm” window retains the exact source quote. The decision summary also identifies the blocker that remains when only one requirement of a rejected unit clears.

The site-admin quick start and an original-data acceptance walkthrough are in the [installation guide](install.md).

## November 30 local walkthrough and cost estimate

With one already watched property, one tour page and one circular, the local workflow harness counted storage operations for a single broker. It used the production evaluator and workflow with in-memory Jira, Confluence and storage adapters. Setup, switching tabs, retries and other users are outside this count.

| Step | Forge handler entries in the equivalent installed flow | Storage reads | Storage writes |
| --- | ---: | ---: | ---: |
| Open the property panel | 1 | 3 | 0 |
| Process one circular edit | 1 | 4 | 1 |
| Recheck now | 1 | 3 | 0 |
| Expand one actionable client's evidence and look up its approved follow-up | 1 | 4 | 0 |
| Approve the first follow-up | 1 | 6 | 2 |
| **Total** | **5** | **20** | **3** |

At the configured 256 MB, five invocations averaging five billed seconds apiece would consume 6.25 GB-seconds. Ten such walkthroughs would use 62.5 of the app's 200,000 monthly GB-seconds. Storage is metered in bytes. The operation counts above cannot establish the billed byte total. An unrelated Confluence page edit in the harness caused one lookup even when there was no matching property. Busy sites, other installations and development activity also use the allowance. Check the actual Functions, KVS and Logs usage in Developer Console after the first installed run and before distributing the link. [Forge pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) · [Event filtering and cost](https://developer.atlassian.com/platform/forge/optimise-forge-costs/)

Distribute the installation URL to the judges through their testing instructions. Keep it out of the public video and promotional copy. An external site administrator who obtains the URL can install. Disabling sharing blocks new installs and generally leaves existing installations active. Atlassian emails eligible contributors as each resource reaches 50%, 75%, 90% and 100% of its allowance. Those alerts require a Developer Space and completed consent and do not stop billing. [Distribution controls](https://developer.atlassian.com/platform/forge/distribute-your-apps/) · [Usage alerts](https://developer.atlassian.com/platform/forge/usage-alerts/)

Local DOM interaction checks verified keyboard focus on the source-selection and sample screens, separate validation for tour pages and circulars, evidence-ready announcements, and interruption of sample setup when the tab is hidden. A live screen-reader session has not been performed.

### Monthly capacity for judging

On November 30, after the earlier installed tests, Revisit's live **Usage and charges** dashboard showed **54.2035 GB-seconds used, USD 0 charged and USD 0 forecast**. Storage reads, storage writes and logs displayed 0 GB at console precision. The dashboard can lag by one hour. The owner approved the Forge overage terms with an operating budget of ₹0.

These planning scenarios reserve half of every monthly allowance for development, setup, retries and variation. Each walkthrough assumes the five calls above, five seconds per call at 256 MB, an average of 2 KB per storage read or write, and 1 KB of logs per call. Each unrelated page edit assumes a single one-second invocation, a 1 KB empty lookup and 1 KB of logs. One organization can have several users. Monthly activity determines capacity. Decimal KB and GB are used below.

| Use in one month | Estimated KVS reads | Estimated compute | Result within the reserved half |
| --- | ---: | ---: | --- |
| Ten judges, one walkthrough each, no other edits | 0.40 MB total | 62.5 GB-seconds total | Well below 50 MB of reads and 100,000 GB-seconds |
| An organization with 10 walkthroughs and no unrelated edits | 0.40 MB per organization | 62.5 GB-seconds per organization | About 125 such organizations |
| An organization with 10 walkthroughs and 50 unrelated page edits per day for 30 days | 1.90 MB per organization | 437.5 GB-seconds per organization | About 26 such organizations |
| An organization with 50 walkthroughs and 200 unrelated page edits per day for 30 days | 8.0 MB per organization | 1,812.5 GB-seconds per organization | About 6 such organizations |

In these examples storage reads reach the planning threshold first. A walkthrough also budgets 6 KB of writes and 5 KB of logs. Actual Forge billing uses measured bytes, duration and usage from every installation and environment. Large page-edit volumes can exceed the allowance even with few brokers. Replace the estimates with real console measurements before wider distribution. [Forge pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/)

### Who pays if ten customer sites install?

Each site administrator installs with their own Atlassian account. The organization maintains its Jira and Confluence plan and seats. Revisit charges no app license fee in this link-shared build. Its owner is responsible for Forge usage above the app's monthly allowances. Ten installations share one app allowance. Stopping the owner's demo site leaves independent customer installations in place. [Developer Space billing](https://developer.atlassian.com/platform/forge/developer-space/billing-for-developer-spaces/) · [Demo site lifecycle](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/)

Using the local operation counts and planning assumptions above, ten organizations running ten walkthroughs each month generate 100 walkthroughs. Allow 50 additional unrelated Confluence edits per site per day for 30 days, or 15,000 additional invocations. The table estimates a single month of that activity across all ten sites.

| Meter | Calculation | Estimated use | Monthly free allowance |
| --- | --- | ---: | ---: |
| Functions | (100 × 6.25) + (15,000 × 0.25) GB-seconds | 4,375 GB-seconds | 200,000 GB-seconds |
| Storage reads | (100 × 40) + (15,000 × 1) KB | 19.0 MB | 100 MB |
| Storage writes | 100 × 6 KB | 0.6 MB | 100 MB |
| Log writes | (100 × 5) + (15,000 × 1) KB | 15.5 MB | 1,000 MB |

Estimated incremental Forge charge for the modeled activity is **USD 0**. Setup, extra clicks, development traffic, retries, and other events add to those totals. On a busy site an edit can invoke the event handler even if nobody opens Revisit. Check actual usage after the first full installed walkthrough. [Official allowances and overage prices](https://developer.atlassian.com/platform/forge/forge-platform-pricing/)

### Operator controls

The app owner can pause interactive and background work across all installations in a Forge environment. Set `forge variables set -e production REVISIT_PAUSED 1` and redeploy that environment. The paused entry points return before Jira, Confluence or KVS reads and writes. Platform invocations can still consume compute. To resume, unset the variable and redeploy. The pause is an operator control and cannot enforce a currency ceiling. During judging, check usage after the first live run and before expanding distribution. If actual consumption approaches the 50% planning reserve, use the pause and close new sharing while investigating. [Forge environment variables](https://developer.atlassian.com/platform/forge/cli-reference/variables-set/)

## Repeating the installed acceptance checks

Capture the issue key, each source link and revision, and the resulting subtask for each run. Keep review notes containing personal account information outside the source tree. Codegeist requires a working installation link and instructions. A second tester identity is an additional privacy check and can be omitted from the judge setup. [Official rules](https://codegeist2026.devpost.com/rules)

1. **Fresh, empty install.** A second site administrator uses the production install link. Skip sample setup. A judge chooses new client and unit names and supported terms, authors both native pages, links them to a new property and opts in. Reword and move a passage in Confluence, publish an effective landlord amendment, reopen evidence, then approve and open the real subtask.
2. **A, changing decisions.** Load the fictional example. Verify Cedar under Call back, Northline under At risk and Elm under Unchanged. Append a parking-only amendment without altering the dock terms. Recheck. Verify the action list and number of tasks remain unchanged.
3. **B, replacing evidence.** Edit Saturday opening to 10 am. Cedar leaves Call back and Northline stays at risk. Move and reword Cedar’s reason to an 11 am flour delivery. Verify the exact revised text and revision. Remove the reason. Confirm the call is withdrawn.
4. **C, separation and access.** Add a fourth client with a new requirement after deployment. Create a similarly named second unit with its own dedicated source IDs. Try contradictory effective dates. Revoke the secondary viewer’s access to a cited page after a successful view. Reopen the disclosure, refresh, and attempt approval. Verify the viewer receives no private name, count, quote or writable action, including in the resolver response.
5. **D, write and concurrency.** Approve one action, open the created Jira item, and retry from two sessions. Verify both lead to the same key. While a recheck is running, publish another edit. Compare the result and revision receipt with the latest Confluence version. Check an unrelated subsequent edit preserves an unresolved risk.
6. **Hands-on usability.** Navigate the installed iframe from the keyboard at desktop and narrow widths. Verify first run, loading, access denial, source removal, no-action, ambiguous and retry states. Observe a background receipt after a published edit and compare it with a manual recheck. Record actual event lag.
7. **Hosted reviewer.** Use a named identity with product access, Browse Projects, Edit Issues and Create Issues in the fictional project and view/edit on its two fictional pages. Give the sample builder Link Issues and space-level page creation only if they will run setup. Existing site admins install the app. Verify available product seats and resulting price before inviting. A restricted viewer is a separate identity without one cited page. External invitations require the owner’s designated identity and permission.
8. **Release.** Inspect Usage and charges, verify production install on the second site, and keep the same working distribution link and sample through the end of judging. The published judging period ends February 3, 2027 at 5 pm Pacific, February 4 at 6:30 am IST. Check for organizer updates before withdrawing access. [Official rules](https://codegeist2026.devpost.com/rules)
