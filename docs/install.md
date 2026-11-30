# Install Revisit on your Atlassian site

Revisit runs inside a Jira property issue. A broker selects the tour notes and landlord circular in Confluence, checks which recorded decisions have changed, and approves a Jira follow-up.

[Install Revisit from Atlassian](https://developer.atlassian.com/console/install/a31ded06-85e9-41f6-a6ea-00a7f1b1e297?signature=AYABeAT2bpcn1a2cDNRdAOuY2a8AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBiUih9CI0rTOmAkMe3iTdkAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMp2TJZ4OEnzeZ8MvgIBEIA7xy7rs9H9bDQZ5%2BhiEkd98J6EEkZkMJDgYuSIlKLFitPlR7OU9ev4slin9BZOI5%2FFsW%2BDpdWnw6erEN4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFGZ1ZkBJbK%2F9WfCWfk3faxAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMorD%2FIYOxIE%2FQXs1tAgEQgDsEUTHcaH9ZgxIGlNcH4yRn8yzjrFwRA3qzFsVxbz0Ed%2BqmSTFNTCYGi9Lrzfdp2bjtMPG55MPgDYgTIQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAVU4cgFsA%2Bi6cL65I6oleRsAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzNV8qkcyI%2BDJQCq4ECARCAO0GRUVNXMorauiWAnWEQwIiFCj70I398yWcjgObWxh%2BHJ%2F9M9mMehWGn0YzGw1fVNoFiFiIJp54n4vR0AgAAAAAMAAAQAAAAAAAAAAAAAAAAAFJ8SpuB24sSySvqY5qKoJj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI9kcHGJIRc9aBEfLU1TV8EmtPvxO%2BFoNfef76o%2Fl4%2F9t3xyAt1j3v9%2BD%2BsT0IO35ev%2Fm7qSllNf7UCt6lMvrvHMcw%3D&product=jira&product=confluence)

On November 30, 2026, a site admin used this link on a fresh Jira and Confluence site, skipped sample setup and enrolled an original property. A published dock amendment produced a callback with linked quotes. Approval created a real Jira child and a retry opened that same child. [Release checks](verification.md) · [Privacy notice](https://gist.github.com/PrathmeshAdsod/483a0f4a64e0c2e62634bed7bd5e37da)

## What your site needs

| Who | Access needed |
| --- | --- |
| Site administrator | Install apps on a single Atlassian Cloud site that has both Jira and Confluence. |
| Broker or coordinator | Browse the Jira property and view every selected Confluence page. Editing which sources are watched requires Jira Edit Issues. |
| Person changing the evidence | Edit and publish the relevant Confluence page. Edit the Jira issue to add links in its description, or use Jira’s web-link control with link permission. |
| Broker creating a follow-up | Jira Create Issues in the property’s project. Use a standard parent work item with a subtask type available. The project must allow a subtask with a summary and parent without extra mandatory fields. |
| Optional sample creator | Create, edit and link issues in the selected project and create pages in the chosen Confluence space. |

## Install as a site admin

1. Open the installation link above, verify the app name **Revisit**, and choose **Get app**. Sign in with your own Atlassian site-admin account and select the intended site.
2. Jira is required. Select **Confluence** on the same site, review the requested access and choose **Install**. Wait for Atlassian to confirm both installations.
3. Open a standard property issue in Jira. Choose **View app actions → Revisit**. An untracked issue has choices for your own records or the fictional sample. Brokers use their normal Jira and Confluence identities. Only maintainers need a Forge developer credential. [Atlassian installation flow](https://developer.atlassian.com/platform/forge/distribute-your-apps/) · [Jira and Confluence compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/)

## Verify the installation with your own property

1. Create a standard issue for one unit. Publish two dedicated Confluence pages on this site. Use a new fictional client name and a delivery time between noon and 4 pm for this walkthrough.
2. On the tour page, add a heading such as **Tour · 2026-11-04 · America/Chicago**. Below it, add a client heading in the form **Client name — Passed** and a paragraph such as “Our truck unloads on Tuesday at 2 pm.” On the circular, add **Dock access · America/Chicago**, then **Effective 2026-11-01** and the paragraph “The Tuesday dock is closed.”
3. Add both published page links to the Jira issue as web links or description links and save. In Revisit, choose **Use my own data**, choose the tour page and the separate circular, then **Watch this unit**. The rejection should be under **Unchanged**.
4. Edit the circular in Confluence. Append **Effective 2026-11-12** and “The Tuesday dock is open from noon to 4 pm.” Publish. Choose **Recheck now**. Your client should move to **Call back**. Expand the row and compare the tour quote, landlord quote, effective date and linked page revision. **Source revisions and evaluation** shows when a background check reached those revisions.
5. Choose **Create follow-up**, read the confirmation, then **Approve and create**. Select **Open Jira follow-up** and verify its parent is your property. Reopen the decision in Revisit. It now shows the existing Jira key and current status. You can open it directly. The subtask title is generic so readers of the Jira project do not receive the client's name or quoted tour notes.

To use the supplied fictional scenario, open an untracked issue and choose **Load sample project**. Enter a space key where you can create pages. Open the newly linked sample issue. Edit its sources with ordinary Confluence controls.

## A judge's first 90 seconds after setup

1. **Start with the call list.** Open **View app actions → Revisit** on the sample property. Cedar Bakery can receive its Saturday flour delivery. Northline Logistics loses its weekday 7 pm slot. Elm Studio still needs twice the floor area and stays under **Unchanged**.
2. **Change one fact.** Expand Cedar, open the circular from the landlord quote, move Saturday opening from 8 am to 10 am and publish. Return to Jira and choose **Recheck now**. Cedar's 9 am truck no longer fits. Northline remains at risk. **Source revisions and evaluation** identifies the versions read.
3. **Act on the remaining risk.** Expand Northline. Read the tour sentence and the landlord's 6 pm cutoff. Open **Terms on the tour date** for the earlier window. Choose **Create follow-up → Approve and create → Open Jira follow-up**. In Jira, the parent is the property. On returning to the evidence, the same child key and its live Jira status are available without another approval.

For an independent test, use the original-property walkthrough above and choose a new name and delivery time. When linked pages have identical titles, open them from the source chooser and compare their page IDs before enrolling the unit. All edits and approvals in this walkthrough are real.

## Use a Jira text attachment for tour decisions

On the property issue, choose **Add → Add attachment** and upload a UTF-8 `.txt` tour note of up to 32 KiB. Use one visit heading with its date and time zone, a client decision line and the client's reason on its own line. A leading `#` marks a heading. Link a published Confluence circular on the issue. In **Use my own data**, select the filename and the circular. Revisit opens the original Jira attachment from the evidence row. Jira enforces attachment access, including restrictions inherited from private comments. [Jira attachment permissions](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-attachments/)

Jira assigns a fresh identity to each upload. To replace a watched file, use **Source revisions and evaluation → Change sources → Stop watching this unit**, then select the new attachment. If a source is already unavailable, **Change sources** is available on the error screen. PDF and image attachments need manual review. A fully native Confluence tour and circular require no attachments.

## If something looks wrong

| What you see | What to check |
| --- | --- |
| Revisit is missing from the issue | Verify the site, the Jira installation and the issue’s **View app actions** menu. |
| The panel heading appears but the contents keep loading | Check whether the browser can resolve and reach the app host under `*.cdn.prod.atlassian-dev.net`. The Jira page and the embedded panel use different hosts. Contact the network administrator if the resolver refuses it. [Atlassian network requirements](https://support.atlassian.com/organization-administration/docs/installing-and-managing-app-access/) |
| A published page is missing from the selection | Open the page as the broker. Confirm the saved link is its full page URL on this exact site. Draft URLs, short redirects and similarly named pages are insufficient. Choose **Refresh linked pages**. |
| Evidence becomes unavailable | Verify Confluence is connected and that the signed-in user can still open the issue and each linked page. Recheck after restoring access or updating the selection. |
| A row needs review | Open its dated sources. Write explicit local dock hours or a minimum in usable square feet and publish. Conflicting or unsupported terms require broker review. |
| A follow-up is pending | Reopen the panel and retry the same decision. Check the property's subtasks before creating any manual replacement. |

## Accounts and billing

This link-shared build has no Revisit subscription fee. Your organization manages its Jira and Confluence subscriptions, seats and permissions. Forge attributes functions, storage and logs across installations to the Revisit owner's app. The app uses deterministic comparisons and requires no model key. A developer demo site can host a small demonstration for its active period. Its expiry is independent of other customers' installations. [Forge pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) · [Demo site lifecycle](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/)
