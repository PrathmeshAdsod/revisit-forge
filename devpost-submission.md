# Revisit — Devpost draft

**Elevator pitch**

When lease terms change, know who to call. Revisit connects industrial tour notes and landlord updates in Confluence to the Jira property, showing which tenant to call back, who is at risk, and why.

**Built with**

Atlassian Forge, Jira Cloud, Confluence Cloud, JavaScript, Node.js, Forge Custom UI, Forge KVS, HTML, CSS

# About the project

## When should a broker reopen a “no”?

A landlord moves a warehouse’s Wednesday dock hours from the afternoon to the morning. A broker remembers that three tenants toured the unit. One passed because its truck arrived too early. Another shortlisted it because its afternoon delivery fit. The third needed more floor space. The circular went to the same inbox, but it created three different obligations. Call the first tenant back. Warn the second before they plan around a delivery window they’ve lost. Leave the third alone.

**Revisit is a Forge app for industrial tenant brokers who track properties in Jira and keep tour notes and landlord circulars in Confluence.** Open a property and it answers three questions. Whom should I call? What changed for this tenant? Where did they say it mattered? The broker can inspect the original words and create a linked Jira follow-up before leaving the issue.

## Inspiration and problem

A client’s “no” often has a condition attached. “Our paper truck arrives Wednesday at 10 am” tells the next broker something that a status field marked *Passed* cannot. Weeks later, the landlord may change the one fact that made the unit unusable. The reverse is just as important. A property sitting comfortably on a shortlist can lose the feature that earned it a place there.

I built Revisit around the gap between those two moments. Even when both documents are perfectly filed, the next person still has to reconstruct what was true on the tour date, which tenant depended on it, and whether the new terms make a difference. That is the piece of work I wanted the app to do well.

## Who it is for

The **ideal customer** is a tenant-representation brokerage team that revisits the same industrial units for multiple clients and already uses Jira and Confluence for deal or property work. Two people may touch the same decision.

- **The coordinator or touring associate** hears what matters on the visit. They record the client’s decision and reason once in the team’s tour note, with the tour date and local time zone.
- **The broker who owns the relationship** comes back when terms change. They need the names worth acting on, a sentence they can verify, and a way to assign the follow-up. They decide whether and how to contact the client.

The adoption assumption is simple and consequential. Someone has to write down *why*. A record saying only “we passed” gives the broker a gap to investigate.

## How it works in Jira and Confluence

Start with an existing Jira issue for a unit. Link the published tour notes and landlord circular, open Revisit, select **Use my own data**, and choose exactly which pages belong to this property. The team continues editing the original documents. Relevant source changes trigger a recheck, and **Recheck now** lets a broker evaluate the published revisions immediately. The panel shows which versions it read.

Revisit reads dated headings and paragraphs for the conditions it supports, including day-specific dock availability, delivery times and minimum usable area in square feet. For each decision, it compares the recorded requirement with the terms that applied on the tour date and the latest applicable terms. A rejected property reopens only when every known blocker clears. A parking update has no bearing on a tenant’s lost delivery window.

The panel groups decisions by the broker’s next move. **Call back** means the recorded reason for rejection cleared. **At risk** means an active shortlist lost a required condition. **Needs review** covers evidence that cannot support a conclusion, including conflicting terms or a missing reason. **Unchanged** keeps the remaining decisions accessible without adding them to the call list. Each actionable row opens to the original passages, their dates, revisions and source links.

## One amendment on the installed app

For the demonstration, I created **Lockgate Works · Bay 3** as a new Jira property with two newly published Confluence pages. The tenants and property are fictional. The pages, edits and Jira work items are real. On the November 18 tour, the Wednesday dock was open from 1 pm to 5 pm, Chicago time. The circular’s second revision moved receiving to 8:30 am through noon, effective November 25.

- **Reed Bindery moved to Call back.** Its tour note says, “Our paper truck arrives Wednesday at 10 am.” The truck could get in under the amendment. The historical circular explains why the broker had recorded a rejection.
- **Linden Freight moved to At risk.** Its 4:30 pm delivery fit the original window. Under the published revision, the dock closes four and a half hours before that truck arrives.
- **Oriel Studio stayed under Unchanged.** It requires at least 5,600 usable square feet. The unit still offers 3,600. A different receiving schedule leaves a 2,000-square-foot shortfall.

I opened Reed’s tour passage at revision 1 beside the landlord passage at revision 2 and approved the follow-up. Jira created **RTR-7** under property **RTR-6**. Opening Reed’s decision again returned the same work item. On a separately created property, **Morrow Exchange · Unit 2**, Birch Press had passed without stating a usable reason. Revisit put it under **Needs review**. In that case the broker has a question for the coordinator and no reason yet to call the client.

## How I built it and what was difficult

A Forge Custom UI panel runs inside Jira. Forge resolvers read the Jira issue and its linked Confluence pages on the same Atlassian Cloud site. Installation-scoped Forge storage holds source associations, revision checks and follow-up references. Exact issue and page identities keep similarly named units separate. The evaluator uses local rules for hours and area, so a judge can install the app and supply new names and values using their own Atlassian identity.

One difficult case was a circular edited twice. A later parking announcement must preserve an unresolved dock risk. A passage moved to another paragraph should still support the same decision, and a deleted reason should withdraw it. Comparing applicable dated terms and reading the current evidence handles those cases. The panel distinguishes a source’s modification time from the date a landlord’s terms took effect.

A second challenge was deciding what belongs in Jira. A colleague who can see a follow-up may have less access to the underlying client note. Revisit checks access before disclosing the evidence and again before creating work. The approval previews a generic subtask titled **“Review changed property terms with the broker.”** The parent link gives it context. The client’s name and quoted note stay out of the task.

## Accomplishments and what I learned

I installed the production app on a separate Jira and Confluence site, skipped sample setup, and used newly authored records to take a decision all the way to a real Jira child. I also tested rewritten and moved passages, removed reasons, conflicting windows, irrelevant amendments, similarly named units and repeated approvals. The release passed 40 automated tests. A local test simulated a signed-in viewer losing access. On the installed app I verified that removing a source link withheld the rows and counts, and that an anonymous visitor could not read the fictional records. A second signed-in identity remains a live permission check for the pilot.

The most useful lesson was how differently **“the tenant still cannot use it”** and **“we don’t know why they passed”** should read to a broker. The first can stay off the call list. The second deserves a question. Preserving that distinction mattered more than expanding the number of lease terms the app could recognize.

## What’s next

The next step is a broker pilot. I want to find out how often a coordinator can capture a useful reason during ordinary tour-note writing and whether a second broker can reach the right follow-up decision from those notes weeks later. I would compare a manual review with a Revisit-assisted review on the same kinds of amendments, measuring missed callbacks, unnecessary alerts and time to an evidence-backed decision. The current results demonstrate the workflow with fictional records. Customer adoption and time savings remain open questions.

I would use the pilot’s unresolved **Needs review** cases to choose the next supported property condition. In the meantime, judges can try the shipped product with their own property and wording. Change one supported term in Confluence, open the cited passage in Jira, and approve the resulting work item.

# Organizer and judge fields

## Category

Apps for Specialized Industries

## Main technology requirement

Revisit runs on Atlassian Forge as a Custom UI jira:issuePanel with JavaScript resolvers, product event triggers and installation-scoped Forge storage. Jira supplies the property identity, the links on the issue and the project permissions. Confluence supplies the published tour decisions, current and historical landlord passages, dates and revisions. The broker explicitly selects which linked pages are authoritative for each unit. Forge rechecks relevant edits, and the manual recheck uses the same evaluator. It compares the recorded requirements with the terms on the tour date and the latest applicable terms. The broker sees the resulting action and can open its sources. Only after approval does Revisit create a real Jira subtask under the property. Its generic title protects the tour note if the task has a wider audience. On the production installation, a native circular edit changed two tenants’ outcomes and approving a row created RTR-7 under RTR-6. The same source and write paths serve an empty install and the optional fictional sample.

## Why this track

I chose Apps for Specialized Industries because the decision belongs to an industrial tenant-representation broker. A delivery window is useful only in relation to a particular truck’s day and arrival time. Usable floor area is a separate constraint. A broker needs to know whether a changed term clears every reason a client passed or breaks a condition on which a shortlist depends. In the installed walkthrough, one Wednesday receiving amendment reopened a morning delivery, put an afternoon delivery at risk, and did nothing for the tenant needing more space. That difference dictates the broker’s next conversation.

## Testing instructions

Use your own Atlassian Cloud site with both Jira and Confluence. A site administrator opens the installation URL, chooses Get app, selects their site and installs Revisit for Jira and Confluence together. The reviewer needs Browse Projects, access to the selected Confluence pages, Edit Issues to enroll a property, permission to publish a page edit, and Create Issues for the follow-up. Use a standard parent issue in a project with subtasks enabled and no extra required fields for creating a subtask. No author credentials, API token or model key are needed.

Fastest walkthrough with the optional fictional sample

1. Open a standard Jira issue in a project where you can create and link issues. Choose View app actions → Revisit → Load sample project. Enter a Confluence space key where you can create pages. Open the sample property issue returned by the app.
2. In Revisit, Cedar Bakery appears under Call back, Northline Logistics under At risk, and Elm Studio under Unchanged. Expand Northline and compare the tour’s 7 pm weekday delivery with the landlord’s 6 pm closing time. Open the source links or Terms on the tour date to inspect the evidence.
3. In the linked circular, change the revised Saturday opening from 8 am to 10 am, retain the original dated terms, and publish. Return to Jira and choose Recheck now. Cedar’s 9 am Saturday truck no longer fits. Northline’s risk remains. Source revisions and evaluation shows what was read.
4. On Northline, choose Create follow-up → Approve and create → Open Jira follow-up. Jira opens a child of the property with a generic title. Reopen Northline’s evidence and verify the same Jira key.

Independent test with your own records, starting from an empty installation

1. Skip the sample. Create a Jira unit and publish two dedicated Confluence pages on the same site. Choose your own fictional tenant name and a Tuesday delivery time strictly between noon and 4 pm.
2. On the tour page, use a heading “Tour · 2026-11-04 · America/Chicago”, then a heading “[your tenant] — Passed” and a paragraph describing that truck’s Tuesday delivery time. On the circular, use “Dock access · America/Chicago”, then “Effective 2026-11-01” and “The Tuesday dock is closed.”
3. Link both published pages in the Jira issue’s description or as web links. Save the issue. In Revisit, select Use my own data, choose the tour note and the separate circular, then Watch this unit. The rejection is initially Unchanged.
4. On the same circular append “Effective 2026-11-12” and “The Tuesday dock is open from noon to 4 pm.” Publish, then Recheck now. Your tenant should move to Call back. Expand the row, read the exact revised passage, and approve the Jira follow-up. To test missing evidence, remove the tour’s reason and publish. Recheck to see the recommendation withdrawn or marked for review.

Use the exact Atlassian production installation URL in the private judge field. [Installation link and prerequisites](docs/install.md)

## Experience with Forge

Forge gave me a natural place to put this decision: the property issue the broker already opens. The Jira panel, Confluence API, product events and installation-scoped storage were enough to go from an ordinary note to a real linked task. A separate site could install the production app through Atlassian’s sharing link and use its own identities and documents.

The harder parts were cross-product setup, event timing, and respecting different audiences. A Jira user can see a property without being able to read every tour note. I had to recheck access at disclosure and approval, preserve source identity through revisions, and make repeat approvals converge on one Jira child. During installed testing I also had to distinguish a browser failure to load the Forge panel from a resolver failure. A cross-product installation diagnostic showing selected products, panel resource reachability and the last relevant event would have made that troubleshooting faster.

## AI tools used

I used OpenAI Codex during development to implement and review the Forge app, exercise Jira and Confluence in the browser, write regression tests, and prepare the project documentation and demonstration. For the video I used a locally run Kokoro text-to-speech voice for the English narration. The application itself compares dock hours and usable area with deterministic rules and quotes the authorized source text. Installing it requires no model account, API key or external AI processing of tour notes.

## Owner checklist

The entry targets the main industry category. The project makes no optional bonus claim. The English demonstration is 4:52.3. The public YouTube URL and the final Devpost submission are owner-controlled steps.
