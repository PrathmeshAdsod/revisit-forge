# Install Revisit on your Atlassian site

Revisit runs inside a Jira property issue. A broker selects the tour notes and landlord circular in Confluence, checks which recorded decisions have changed, and approves a Jira follow-up.

**Release status on November 30, 2026.** Production deployment and the first independent installation are pending. The release owner will supply the Forge installation link after verifying both.

## What your site needs

| Who | Access needed |
| --- | --- |
| Site administrator | Install apps on a single Atlassian Cloud site that has both Jira and Confluence. |
| Broker or coordinator | Browse the Jira property and view every selected Confluence page. Editing which sources are watched requires Jira Edit Issues. |
| Person changing the evidence | Edit and publish the relevant Confluence page. Edit the Jira issue to add links in its description, or use Jira’s web-link control with link permission. |
| Broker creating a follow-up | Jira Create Issues in the property’s project. Use a standard parent work item with a subtask type available. The project must allow a subtask with a summary and parent without extra mandatory fields. |
| Optional sample creator | Create, edit and link issues in the selected project and create pages in the chosen Confluence space. |

## Install as a site admin

1. Open the installation link supplied by the release owner. Sign in with your own Atlassian account, select your intended site and verify the app name **Revisit**.
2. Install it in **Jira** first. Review the requested access and connect **Confluence** on the same site. If Confluence was skipped, connect it through Atlassian Administration or reopen the installation link for that product. Both connections are needed to read the evidence.
3. Open a standard property issue in Jira. Open the issue’s **Apps** menu and select **Revisit**. An untracked issue opens at **Watch this property**, with choices for your own records or the fictional sample. Brokers use their normal Jira and Confluence identities. The Forge CLI, developer API token and source repository are only for maintainers. [Atlassian installation flow](https://developer.atlassian.com/platform/forge/distribute-your-apps/) · [Jira and Confluence compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/)

## Verify the installation with your own property

1. Create a standard issue for one unit. Publish two dedicated Confluence pages on this site. Use a new fictional client name and a delivery time between noon and 4 pm for this walkthrough.
2. On the tour page, add a heading such as **Tour · 2026-11-04 · America/Chicago**. Below it, add a client heading in the form **Client name — Passed** and a paragraph such as “Our truck unloads on Tuesday at 2 pm.” On the circular, add **Dock access · America/Chicago**, then **Effective 2026-11-01** and the paragraph “The Tuesday dock is closed.”
3. Add both published page links to the Jira issue as web links or description links and save. In Revisit, choose **Use my own data**, choose the tour page and the separate circular, then **Watch this unit**. The rejection should be under **Unchanged**.
4. Edit the circular in Confluence. Append **Effective 2026-11-12** and “The Tuesday dock is open from noon to 4 pm.” Publish. Choose **Recheck now**. Your client should move to **Call back**. Expand the row and compare the tour quote, landlord quote, effective date and linked page revision. **Source revisions and evaluation** shows when a background check reached those revisions.
5. Choose **Create follow-up**, read the confirmation, then **Approve and create**. Select **Open Jira follow-up** and verify its parent is your property. Approve the same decision again and compare the Jira keys. Both should open the same subtask. The subtask title is generic so readers of the Jira project do not receive the client's name or quoted tour notes.

To use the supplied fictional scenario, open an untracked issue and choose **Load sample project**. Enter a space key where you can create pages. Open the newly linked sample issue. Edit its sources with ordinary Confluence controls.

## If something looks wrong

| What you see | What to check |
| --- | --- |
| Revisit is missing from the issue | Verify the site, the Jira installation and the issue’s Apps menu. |
| A published page is missing from the selection | Open the page as the broker. Confirm the saved link is its full page URL on this exact site. Draft URLs, short redirects and similarly named pages are insufficient. Choose **Refresh linked pages**. |
| Evidence becomes unavailable | Verify Confluence is connected and that the signed-in user can still open the issue and each linked page. Recheck after restoring access or updating the selection. |
| A row needs review | Open its dated sources. Write explicit local dock hours or a minimum in usable square feet and publish. Conflicting or unsupported terms require broker review. |
| A follow-up is pending | Reopen the panel and retry the same decision. Check the property's subtasks before creating any manual replacement. |

## Accounts and billing

This link-shared build has no Revisit subscription fee. Your organization manages its Jira and Confluence subscriptions, seats and permissions. Forge attributes functions, storage and logs across installations to the Revisit owner's app. The app uses deterministic comparisons and requires no model key. A developer demo site can host a small demonstration for its active period. Its expiry is independent of other customers' installations. [Forge pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) · [Demo site lifecycle](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/)
