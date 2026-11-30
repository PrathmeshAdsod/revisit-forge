# Revisit

**When lease terms change, know who to call.**

Revisit is a Forge issue panel for industrial tenant brokers who already keep properties in Jira and tour decisions in Confluence. The broker can compare a tenant’s original words with the applicable landlord passage, then approve a linked Jira subtask. A coordinator can record a reason in the tour note once.

| When the landlord changes a term | What the broker sees |
| --- | --- |
| All recorded blockers behind a rejection clear | **Call back**, with the newly suitable condition |
| A shortlisted unit loses a requirement | **At risk**, with the delivery window or size that no longer works |
| A date, requirement or applicable term is uncertain | **Needs review**, with the source to check |
| The decision still holds | **Unchanged**, available beneath the call list |

[Installation guide for site admins and brokers](docs/install.md) · [Local and installed verification](docs/verification.md)

## Try it on your own property

The [admin guide](docs/install.md) contains the production installation link. On an empty installation, a new property's Confluence amendment reopened a recorded rejection and the broker created a Jira subtask from its evidence. Each user signs in to their own Atlassian account. [Installed release checks](docs/verification.md)

1. Create or open a Jira property issue. Publish a tour page and a landlord circular dedicated to this unit. Paste their canonical Confluence links into the issue description using Jira’s link control, or add them as web links. Save the issue.
2. Choose **View app actions → Revisit → Use my own data**. Select one to four tour pages and one circular. Choose **Watch this unit**. The first circular revision becomes a reference for the original terms.
3. Edit and publish the circular in Confluence. Choose **Recheck now**. Expand a client to see the exact passages, business dates and source revisions. **Source revisions and evaluation** also shows the edit timestamps and whether a background check has processed this revision.
4. Choose **Create follow-up → Approve and create → Open Jira follow-up**. The subtask contains a generic broker review title. Jira links it to its parent in the same project. Revisit keeps client names, quotes, and note links inside its permission-checked view.

### Two short source pages

These are suggested native Confluence headings and paragraphs. Choose your own names, dates and supported values. Dates use YYYY-MM-DD. State one IANA time zone or UTC on each page.

**Tour page**

> **Visits · 2026-11-07 · America/Chicago**  
> **Oak Paper — Passed**  
> Our delivery truck arrives Tuesday at 2 pm.

**Circular**

> **Terms · America/Chicago**  
> **Effective 2026-11-01**  
> The Tuesday dock is closed.  
> The unit has 4,000 usable sq ft.

Watch the property, then append a dated amendment such as “Effective 2026-11-10” and “The Tuesday dock is open from noon to 4 pm.” The rejection clears. A shortlist that loses a required condition moves to **At risk**. A second paragraph beneath a client’s heading can record another requirement. Reopening requires all recorded supported blockers to clear.

### Intake and review

- Published Confluence headings, paragraphs, block quotes, and simple lists are supported. The natural form “Oak Paper declined because our truck arrives Tuesday at 2 pm” also works. Passage order within a client section can change.
- Supported comparisons cover individual days, weekdays, am/pm point deliveries, and a minimum area in usable square feet. Opening is inclusive and closing is exclusive. State the start and end of an opening window where possible. A closure for only part of the day goes to review. An earlier recorded shortlist can establish suitability for a closing-time-only change.
- Use a dated starting schedule and dated amendments. If you replace the entire circular, include the currently applicable terms for each relevant requirement. A missing condition goes to review. One effective date per heading avoids uncertainty. Future terms wait for their local effective date.
- Each client needs a distinct decision heading or named decision sentence. An explicit status with no reason goes to **Needs review**. Removing the decision entirely withdraws it. Duplicate client names on a property, conflicting conditions, unsupported units, or insufficient evidence cannot authorize a follow-up.
- Tour decisions can also come from one UTF-8 `.txt` attachment on the same Jira property. Choose a file up to 32 KiB, with at most 100 nonempty lines and 1,600 characters per line. A dated visit, client decision and reason on separate lines are sufficient. The evidence links to the original Jira attachment ID. For a replacement upload, choose the replacement file through **Change sources**. The circular is a published Confluence page. Scanned PDFs, tables and embedded content need manual review.
- **Unchanged** stays available below actionable groups. Rows are ordered alphabetically within each group. The application never sends client messages.

### Optional fictional sample

On an untracked issue in the desired Jira project, choose **Load sample project** and enter a Confluence space key where you can create pages. The setup creates a separate marked issue, two marked pages and native links. Open the separate sample issue and its Revisit panel. The circular contains the earlier and amended terms. The regular evaluator derives the decisions. Setup requires permission to create issues and links and to create pages in the chosen space.

## Build and release

Use Node 24.22.1 or newer in the 24.x line and Forge CLI 16. Authenticate locally with a scoped Forge credential. Judges do not need the CLI or a developer credential.

```sh
npm ci
npm run check
forge whoami
```

The manifest contains the registered Revisit app ID. Maintainers with contributor access can lint and deploy the existing app from this checkout. A site administrator installing it can use the installation guide above.

```sh
forge lint
forge deploy -e development
forge install -e development --site YOUR_SITE.atlassian.net --product jira
forge install -e development --site YOUR_SITE.atlassian.net --product confluence
```

Verify the installed workflow, then deploy with `forge deploy -e production`. Under **Distribution → Edit** in Developer Console, choose **Sharing** for external site admins and select Jira and Confluence. Copy the generated link. Exercise it on an independent site, skip sample setup and confirm a real follow-up opens before distributing the link. The source repository stays private. [Forge compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/) · [Sharing an app](https://developer.atlassian.com/platform/forge/distribute-your-apps/)

## Execution, privacy and budget

Forge hosts the panel, resolvers and installation-scoped storage. Jira and Confluence APIs check the viewer on each overview, disclosure and approval. Background events can record a revision receipt under app permissions. Current reads reconstruct every displayed excerpt. The store contains references, generation IDs, revision fingerprints, receipt times and write reservations. The issue ID and exact same-site page IDs define each unit. A conditional transaction reserves the pages together, preventing overlapping enrollment.

Opening the panel or rechecking compares source revisions twice. A concurrent edit gets one retry. Receipts for earlier revision combinations cannot overwrite a newer one. Confluence page updates, moves, archiving and permission changes trigger checks. Jira description edits and attachment deletions also trigger checks. The panel verifies native links, chosen attachments and viewing permissions on every read. Removing the description link used at enrollment suppresses the report even when Jira retains an automatic Confluence backlink.

Follow-up creation reserves a decision and its relevant terms before posting. An opaque operation ID travels with the Jira create request. A lost response prompts reconciliation against up to 30 recent children. A pending reservation without a confirmed child stays pending. This avoids blind duplicate creation across systems. For large properties or an unresolved pending operation, inspect Jira before reconciling manually.

The judged design uses deterministic comparisons, with no external egress, model, SQL, paid hosting or scheduled polling. Native links already identify the sources. Teamwork Graph would add an organization-admin installation requirement for this lookup. [Teamwork Graph limitations](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/)

The panel limits a unit to four tour pages, one circular and 24 decisions. Each source has limits of 96,000 ADF characters, 100 blocks and 1,600 characters per passage. It reads at most two source pages concurrently. A sample is scoped to one project and space. Revision receipts expire after 30 days.

Forge publishes monthly allowances per app of 200,000 GB-seconds of functions, 0.1 GB each of KVS reads and writes, and 1 GB of log writes. All environments contribute. As a sizing example, 1,000 calls at 256 MB for 25 seconds each use 6,250 GB-seconds, about 3.1% of the function allowance. This is a planning assumption, not a usage measurement. Product events also consume resources, including events for untracked pages. Free allowances and an absent payment card do not impose a spending cap. [Forge pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) · [Developer Space billing](https://developer.atlassian.com/platform/forge/developer-space/billing-for-developer-spaces/)

Before sharing, inspect **Developer Console → Revisit → Usage and charges**, including development usage. For consolidated invoices use **Developer Space → Settings → Go to Billing Console**. Use a small judge site and monitor the monthly totals through judging. Keep billing unmodified. If available headroom cannot be established, defer release. [Usage alerts](https://developer.atlassian.com/platform/forge/usage-alerts/)

[Release evidence and installed checks](docs/verification.md) · [Competition readiness and integration decisions](docs/readiness.md) · [Devpost draft](docs/submission.md)
