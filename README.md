# Revisit

**When lease terms change, know who to call.**

Revisit is a Forge app for commercial real-estate brokers who represent industrial tenants. A coordinator records why a client passed on a unit or kept it on a shortlist. When the landlord changes a term, the broker opens the property in Jira, reads the relevant words from both sources, and decides whether to create a follow-up.

[Install Revisit on your site](docs/install.md) · [Judge walkthrough](docs/install.md#a-judges-first-90-seconds-after-setup) · [Release verification](docs/verification.md)

## What a broker sees

In the fictional Foundry Yard example, one circular opens the Saturday dock and shortens weekday hours. The unit still offers 3,200 usable square feet.

| Action | Evidence |
| --- | --- |
| **Call back** | Cedar Bakery passed because its flour truck arrives Saturday at 9 am. The new 8 am–noon window covers that delivery. |
| **At risk** | Northline Logistics shortlisted the unit for a weekday 7 pm delivery. The dock now closes at 6 pm. |
| **Unchanged** | Elm Studio still needs at least 6,400 usable square feet. Its rejection stays off the call list. |
| **Needs review** | A missing reason, conflicting effective terms, or an unresolved approval condition can prevent a decision. |

Each actionable row links the recorded tour decision and the dated landlord passage. **Create follow-up** asks the broker to approve a Jira subtask. When that decision already has a visible follow-up, the row shows its real key and current status.

## Use your own records

1. Have a site administrator install Revisit on an Atlassian Cloud site and connect both Jira and Confluence. Brokers use their existing Atlassian identities.
2. Open a standard Jira issue for one property. Link a published Confluence tour page and a separate landlord circular in its description or as web links. In **View app actions → Revisit → Use my own data**, choose the sources and select **Watch this unit**.
3. Publish a dated amendment in Confluence. Open the property or choose **Recheck now**. Expand a client to see the original requirement, applicable terms and source revisions. The earlier terms are available under **Terms on the tour date**.
4. Approve a follow-up and open it in Jira. The subtask uses a generic title and the property as its parent. The client name and confidential quotations stay in the permission-checked evidence view.

The installation guide includes a two-page example you can type into Confluence. **Load sample project** creates separate fictional source records for a walkthrough. Both paths use the same evaluator and Jira write operation. [Setup, native note format and troubleshooting](docs/install.md)

## Evidence and permissions

- **Supported inputs.** Published Confluence headings, paragraphs, simple lists and block quotes. One UTF-8 Jira `.txt` tour attachment up to 32 KiB can replace a tour page. The circular must be a published Confluence page. Tables, scans and PDFs require manual review.
- **Supported comparisons.** Day-specific or weekday dock access for a delivery at a stated local time, and minimum usable area in square feet. Opening time is inclusive and closing time is exclusive. Use dated decisions, effective dates and one matching IANA time zone or UTC. Every recorded blocker must clear before a rejected unit reopens.
- **Source identity.** Revisit binds each property to exact same-site issue, page and attachment IDs. The selected link type, enrollment revision and current permissions are checked again when the broker opens evidence or approves work. Installation-scoped storage holds references and revision receipts. Quotes are retrieved from the authorized sources.
- **Updates and retries.** Relevant source events recheck the enrolled property. Manual recheck uses the same evaluator. A changed revision gets one retry. After an interrupted Jira write, Revisit checks up to 30 children for the original operation. An unresolved write stays pending.
- **Operating limits.** Each property supports up to four tour sources, one circular and 24 decisions. A Confluence source can contain up to 96,000 serialized ADF characters, 100 text blocks and 1,600 characters per passage. Reads run in pairs. The app compares terms on Forge and requires no external model key. Forge usage is shared across installations and can incur overage. [Measured use and billing assumptions](docs/verification.md#monthly-capacity-for-judging)

## Maintainer setup

The tested toolchain is Node.js 24.22.3 and Forge CLI 16.0.0. Install dependencies from the committed lockfile, run the regression suite and build the Jira panel.

```sh
npm ci
npm run check
npm audit
```

Contributors to the registered app can verify their Forge identity, lint the checkout and install the development build with the CLI.

```sh
forge whoami
forge lint
forge deploy -e development
forge install -e development
```

Use the intended development site and connect Jira and Confluence on that site. Check `forge install list` and exercise a real property before deploying with `forge deploy -e production`. Site administrators installing the released app can use the shared installation link in the guide. [Forge compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/) · [Forge distribution](https://developer.atlassian.com/platform/forge/distribute-your-apps/)

The evaluator and intake rules live in `src/domain/`. `src/workflow.js` binds evidence to Jira actions, `src/platform.js` makes the product API calls, and `ui/` contains the issue panel. The lockfile pins patched dependencies of the Forge SDKs. Review the overrides in `package.json` when updating those SDKs.

## Verification

The release record identifies the exact checks performed locally and on both installed sites, including original user-created records, source edits, access loss, task creation and retry. The examples are fictional. No broker adoption or time-saving study has been conducted. [Release checks](docs/verification.md) · [Codegeist assessment](docs/readiness.md)
