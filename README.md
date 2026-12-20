# LancerLogin Guest Visits plugin

Guest Visits lets your team publish when guest teams may visit your shop, and lets those teams book a visit without an account. A guest team opens one page, chooses a highlighted day on a calendar of the next eight weeks, sees which teams are already coming that day, and books a time slot with an arrival and departure time and an email address. The confirmation email links to a page where that team can change or cancel its visit. Staff manage availability and visits in the dashboard, get a Discord message for each booking and a weekly Discord summary, report on visit history and, when Outreach is installed, record visits as Outreach Team Support.

This repository is a LancerLogin module plugin: module ID `visits`, table prefix `visits_`, module contract 1. It is opt-in. LancerLogin composes it into an installation's own build at an exact commit. See LancerLogin's `docs/MODULE-PLUGINS.md` for how plugins are selected, composed, updated and removed.

## Requirements

- **LancerLogin Core with module SDK 1.2.0.** Guest Visits uses Core's email service, the installation time zone, public sub-pages (`/visit/manage`) and cross-module calls from module SDK 1.1.0, and Core's shared FIRST connection (`services.first`) from module SDK 1.2.0. Composition refuses the plugin on a Core without them. See [Compatibility](#compatibility).
- **Resend, enabled and verified** in **Settings > Integrations**. Every confirmation goes through Core's Resend connection and its From address; Guest Visits never holds Resend credentials. Setup cannot finish until a test email has been sent.
- **Discord (optional).** For booking messages and the weekly summary, connect the Discord bot in **Settings > Integrations**, then turn on Guest Visits messages and enter a channel ID in **Settings > Guest Visits**.
- **Outreach (optional).** To record visits as Outreach Team Support, the official Outreach plugin must be installed, enabled and set up, in a version that offers its team support interface (`hour-tracking.team-support` version 1). To record every booking automatically, an Admin grants Guest Visits access in **Settings > Modules > Module access**. Without a grant, staff who can use Outreach themselves can still record visits with **Record in Outreach**. Guest Visits sends Outreach the guest team and the visit's date only, never a headcount, so a visit without one records the same way.

## Add Guest Visits to an installation

1. **Select the plugin.** In **Settings > Modules > Plugins**, choose **Add plugin**, enter module ID `visits`, source `https://github.com/isriah/lancerlogin-visits.git` and the commit of the release you reviewed, confirm, then **Apply plugin changes**. Or add the entry to `lancerlogin.modules.json` in the installation's private deployment repository and deploy:

   ```json
   {
     "format": 1,
     "modules": [
       { "id": "visits", "source": "https://github.com/isriah/lancerlogin-visits.git", "commit": "<full 40-character commit SHA>" }
     ]
   }
   ```

   Pins are always full commit SHAs; tags and branches are refused. From a Core checkout, `npm run plugins:resolve -- --selection path/to/lancerlogin.modules.json --track stable --module visits` writes the commit of the newest stable release. This repository is public, so no plugin token is needed.
2. **Enable it.** In **Settings > Modules**, turn on **Guest Visits**. Its database tables were created when the build was deployed; enabling creates the default settings (Discord messages off, weekly summary Monday 12:00).
3. **Finish guided setup.** Two required steps:
   - **Email confirmations:** send a test email through Core's Resend connection.
   - **First availability window:** add a repeating window (weekdays, start and end time, first and last date) or a one-off window.
4. **Fill in Settings > Guest Visits.** Your team's name (for example "FRC 321 RoboLancers", shown in guest emails and on the page for changing a visit, while the guest page heading always reads "Book a team visit"; left empty, emails say "our team"), the guest page intro, a reply-to address for guest emails, and optionally Discord messages and the weekly summary. Copy the guest page link from there and share it.
5. **Assign Operators (optional).** Admins always manage Guest Visits. Assign Guest Visits to Operators who should manage availability and visits. Settings stay Admin only.
6. **Grant Outreach access (optional).** In **Settings > Modules > Module access**, grant Guest Visits' request to create Outreach supported teams and Team Support activities.

## Guest pages

- **`/visit`**, no sign-in: a calendar of five weeks at a time (this week and four more) across the next eight weeks. Days with open times are highlighted (with their hours, or how many time slots, on wider screens) and are the days a guest can choose; a day whose windows were all canceled opens to show the reason, and other days are disabled. Choosing a day opens a card over the calendar (a full-screen sheet on phones) with that day’s time slots, their titles and the teams coming with their arrival and departure times. The guest picks a slot (a day with one slot picks it); the arrival and departure start out covering the whole slot (from its start, or the earliest arrival still open once it has begun, to its end), and the guest can shorten it. Then the guest types the team number: [Team lookup](#team-lookup) confirms the program and team name, offers a choice when several programs use the number, and otherwise asks for them (program: FRC, FTC, FLL Challenge, FLL Explore or Other). Then contact name and email, optional phone, an approximate headcount (**Headcount (approximate)**, required; the Worker enforces it too) and optional team needs (for example programming help, CAD review, machine shop access or practice field time). Closing the card keeps what the guest typed. The booking shows on the calendar at once. Phone first.
- **`/visit/manage#<link>`**, reached only from an email: the guest changes the date, times, headcount, team needs, contact name or phone, or cancels. The guest cannot clear the headcount; staff can. A visit booked before the headcount was required has none until the guest adds one. Opening the link changes nothing; every change needs a button press, so an email scanner that opens links cannot cancel a visit. Team and email address are fixed there; staff can change them. Every change or cancellation, by the guest or by staff, emails the updated details with a fresh link.

## Staff workspace

**Guest Visits** in the dashboard (`/visits`), for Admins and assigned Operators:

- **Availability:** repeating and one-off windows that never overlap, edited one at a time or as a series, canceled with a reason and restored.
- **Visits:** Upcoming, Past and Removed lists. Edit, cancel or remove a visit, restore any earlier version from its history (removed visits too), and resend the confirmation with a fresh link. Correcting the email address stops every earlier link from working.
- **Needs attention:** visits whose window was canceled, removed or changed, emails that failed, wait under the daily cap or were stopped by a backup restore, Outreach records that failed, and visits recorded in Outreach before they were canceled or moved. Mark each handled after contacting the team.
- **Failed messages:** a banner at the top of the workspace counts booking emails and Outreach records that failed (they are in Needs attention) and shows each failed Discord post on its own. Failed messages are not retried on their own. A Discord post's banner names it (the weekly summary for a date, or the post about a visit), says why it failed and where to fix it: the permissions the bot lacks in the channel (View Channel and Send Messages, or Send Messages in Threads for a thread) when Guest Visits can work them out from Discord, otherwise which ones to check; a channel Discord can't find; or Discord's own message. Admins can **Retry** it after fixing the cause in Discord (a booking post until its visit ends, a weekly summary within a day of its report time) or **Dismiss** it. Changing the Discord channel, or turning Discord messages on or off, in **Settings > Guest Visits > Discord** resolves every failed Discord post without posting it.
- **Guest teams:** rename a team, merge a duplicate into another team of the same program, and see whether it is linked to an Outreach supported team.
- **Record in Outreach:** shown while Outreach can be used, for one visit or every visit in the list not recorded yet. Each visit shows whether it was recorded, waits, failed or was skipped. With an Admin's grant, bookings and date changes are recorded automatically within five minutes; a moved visit is recorded on its new date, and the earlier activity stays in Outreach, since members may have logged hours to it.
- **Reports:** the **Guest visits** dataset in Reports lists date, team, program, arrival, departure, duration, headcount ("Not given" when the guest left it out, sorted last), status and whether the visit is recorded in Outreach, filtered by period, with CSV export.

## Discord and the weekly summary

With Discord messages on, Guest Visits posts one message per booking, change and cancellation. The weekly summary is on by default and posts at a chosen weekday and time in the installation time zone (default Monday 12:00 PM). It lists every booked visit that has not ended by the report time and starts before the next report, grouped by day, and a week with no visits still posts "No guest visits scheduled this week". Each week posts once, even across retries; a missed time posts on the next pass, and a summary not sent before the following report time is skipped. Messages mention no one, carry no contact details or team needs, and cannot post twice when retried. The bot needs **View Channel** and **Send Messages** in the channel (**Send Messages in Threads** for a thread); posts suppress link previews, so Embed Links is not needed. Discord outages are retried with backoff, eight attempts over about ten hours; when Discord refuses a post (a missing permission or a channel it can't find) it fails at once and the workspace banner says why.

## Team lookup

When a guest enters a team number, Guest Visits looks it up in FIRST's FRC, FTC, FLL Challenge and FLL Explore team lists through LancerLogin's shared FIRST connection (`services.first`, module SDK 1.2.0), and in this installation's saved guest teams, so the guest page can fill in the program and team name. When several programs use the number, the guest picks their team. Teams of program Other, and programs LancerLogin cannot look up at the moment, are entered by hand.

- **Credentials:** an Admin saves the FRC and FTC Events API usernames and tokens in **Settings > Integrations > FIRST**, which every module that looks up FIRST teams shares. Guest Visits never sees a token. FLL Challenge and FLL Explore teams come from FIRST's public team search, which needs no credential. **Settings > Guest Visits > Team lookup** shows which programs lookup works for and links there.
- **What FIRST receives:** the team number only (and, for FLL, the program), sent by Core. Never guest names, contact details or anything else from a booking. Guest Visits asks for FRC, FTC, FLL Challenge and FLL Explore, never for Other.
- **Caching and limits:** Core caches FIRST's answers and applies its request limits, including a per-visitor limit on the guest page. When a program cannot answer (no credential, a limit, a timeout or a FIRST failure), the search says it is incomplete and the guest can enter the team by hand.
- **Moving from Guest Visits 0.2.x:** update to Guest Visits 0.3.0 first and let it run, then to 0.4.0 or later. 0.3.0 moves the FRC and FTC credentials saved in Guest Visits into **Settings > Integrations > FIRST** at run time; 0.4.0 and later drop the table they were kept in (migration 0005), and migrations run before a release's code. `package.json` lists 0.3.0's migration `0004_drop_first_caches.sql` in `lancerlogin.upgradeRequiresMigrations`, so Core refuses to upgrade an installation that has not applied it: Settings > Modules refuses to pin the release (`upgrade_path_required`, naming that migration), and reconciliation leaves a build deployed anyway on its older schema until 0.3.0 has run. A new installation installs the latest release directly. A credential 0.3.0 could not move, because Core could not read it with its integration key, is dropped too; save it again in Settings > Integrations > FIRST.
- **Data:** Core's FIRST credentials are part of Core's own backups. Guest Visits keeps no FIRST data of its own.

## Privacy and data

- **Public:** anyone with the guest page link sees team number, name, program, arrival, departure and headcount (when given). Contact names, email addresses, phone numbers and team needs are visible to staff only, and never appear in Discord messages or the weekly summary.
- **Manage links** are sent only by email. Each is 32 random bytes in the URL fragment, which keeps it out of server logs and `Referer` headers; only its SHA-256 is stored. A link works only for its own visit and only until the visit ends. Correcting the email address revokes every earlier link.
- **Email cap:** each address gets at most ten Guest Visits emails per day. A booking over the cap still saves; its email waits until the next day and Needs attention shows it. Addresses are counted only as SHA-256 hashes, and counts are forgotten after a day.
- **Abuse protection** is limited to dashboard-origin checks, input validation, idempotent submission, the email cap and change history. Guests have no accounts.
- **Change history** records every change, who made it (the guest, or a staff user ID) and the visit after it.
- **Disabling** Guest Visits closes its pages and keeps its data for seven days, so enabling it again within that time brings everything back. After that, LancerLogin deletes all Guest Visits data: availability windows and series, guest teams, visits with contact details, team needs and change history, settings, queued emails, Discord messages and Outreach work, manage links and email counts, Guest Visits setup and Operator assignment records, and any Module access grant involving Guest Visits. Supported teams and Team Support activities already created in Outreach belong to Outreach and stay there.
- **Backups:** entire-installation backups carry Guest Visits' settings, availability, teams, visits, change history and notification records. They never contain manage links, guest submission keys or email counts, so a restore stops every earlier link. A restore also pauses queued emails, Discord messages and Outreach records, so nothing sends on its own; those visits appear in Needs attention, and staff resend confirmations so teams get working links. Module access grants are never restored: an Admin grants Outreach access again. Backups made before headcount became optional (Guest Visits backup version 1) still restore.

## Compatibility

| Plugin | LancerLogin Core | Module SDK | Module contract |
| --- | --- | --- | --- |
| 0.4.x, 0.5.x | `>=2.1.0-beta.4 <3.0.0`, with module SDK 1.2.0 (the first Core with `lancerlogin.upgradeRequiresMigrations`) | `^1.2.0` | 1 |
| 0.3.x | `>=2.1.0-beta.3 <3.0.0`, with module SDK 1.2.0 (the first Core with `services.first`) | `^1.2.0` | 1 |
| 0.1.x, 0.2.x | `>=2.0.0-beta.15 <3.0.0` (Modular 2.0.0-beta.15, the first Core with module SDK 1.1.0, and later 2.x releases) | `^1.1.0` | 1 |

The supported Core range is the `lancerlogin.core` field in `package.json`, and the module SDK peer range declares the SDK features Guest Visits needs. Composition refuses the plugin for a Core outside that range or with an older SDK, before an installation build or web update starts. React and `@lancerlogin/module-sdk` are peer dependencies provided by Core. Recording in Outreach also needs an Outreach release with the `hour-tracking.team-support` interface.

On a Core with module SDK 1.6.0, whose scheduler can run a job in steps (`context.scheduler.steps`), the `visits.notifications` job does one small step per scheduler slice so each fits the Workers Free plan's 10 ms CPU: take back stopped sends and queue the weekly summary, check only the providers with due messages, send one message per slice (up to 20 a round), then forget expired rows. On older Cores, and on Core's cron fallback, it does a full pass of up to five messages as before, so the module SDK peer range stays `^1.2.0`.

## Repository layout

| Path | Purpose |
| --- | --- |
| `package.json` | Package name, version, `lancerlogin` plugin declaration (module ID, contract, supported Core range, table prefix, entries, migrations) and peer dependencies |
| `package-lock.json`, `.npmrc` | Lockfile. Peer dependencies are provided by Core and never installed here. The plugin has no runtime dependencies |
| `src/manifest.ts` | Module definition: navigation, settings, capability, setup steps, job, report dataset, Outreach use, API routes, tables, backup and cleanup declarations |
| `src/api.ts` | Worker contribution: connects Core's services, time zone and Outreach calls to the handlers in `src/api/` |
| `src/api/visits-*.ts` | Worker routes (guest, manage, workspace, settings, setup), notification delivery and the job, the report projection and the Outreach link |
| `src/dashboard.tsx` | Dashboard contribution: workspace, settings, guided setup and the public pages |
| `src/dashboard/visits-*.tsx`, `src/dashboard/visits-*.ts` | Guest page, manage page, workspace sections, settings and setup, with their plain form, label and time helpers |
| `src/shared/visits-api.ts` | The HTTP contract between the dashboard and the Worker routes |
| `src/shared/visits-*.ts` | Import-free rules shared by the Worker, the dashboard and the tests: time zones, availability, booking, tokens, email and Discord text, weekly summary, email cap, notification queue, Outreach answers, report fields and storage declarations |
| `src/visits.css` | Styles, each rule scoped to the Guest Visits module root |
| `migrations/` | `0001_create_visits_tables.sql`, `0002_create_visits_first_tables.sql` (team lookup credentials, caches and limit), `0003_optional_headcount.sql`, `0004_drop_first_caches.sql` (drops the FIRST caches now kept by Core) and `reviewed.json` with their SHA-256 |
| `tests/` | `npm test`: unit, SQL and route tests, with an Intl stand-in for the SDK's civil-time helpers, a D1-shaped adapter over Node's built-in SQLite and synthetic email, Discord, Outreach and FIRST connection in `tests/helpers/` |
| `core-tests/` | The Core-side tests for Guest Visits, at the paths they have in Core; see [Continuous integration](#continuous-integration) |
| `scripts/verify-with-core.mjs` | Runs Core's module gate for this commit in a Core checkout, with `core-tests/` copied in |
| `scripts/plugin-release.mjs`, `scripts/release-policy.mjs` | Release and version rules, the same as the official plugins |
| `.github/plugin-release.json` | Repository, release title and pinned Core |
| `CHANGELOG.md`, `docs/releases/` | Release summaries and the patch notes published with each release |

Times are stored as instants and entered in the installation time zone. On days when clocks change, a skipped local time becomes the moment the clock jumps to, and a repeated local time takes its earlier occurrence for starts and its later occurrence for ends (see `src/shared/visits-time.ts`).

## Development

Work needs Node 24 and, for anything beyond the unit tests, a LancerLogin Core checkout with module SDK 1.2.0 (Core `v2.1.0-beta.4` or later) and `npm ci` done there.

- **`npm test`** runs without installed packages or Core: logic tests for every `src/shared` module (including daylight saving changes in America/New_York), SQL tests that apply the migration to an in-memory `node:sqlite` database (constraints, triggers, uniqueness, cascades, leases, cleanup order and a backup round trip), the Worker routes with synthetic email, Discord, Outreach and FIRST connection and a controlled clock, the dashboard's form and label helpers, the package check that the manifest, `package.json`, the storage declarations and `migrations/reviewed.json` agree, a check that authored text uses no em or en dashes, and the release policy tests.
- **`npm run verify:core -- ../LancerLogin`** runs Core's acceptance module gate for `visits` (`npm run verify:module -- acceptance visits`) in a Core checkout with the committed plugin (commit first; it refuses a dirty tree) composed beside Core's official plugins: the Core-side tests from `core-tests/`, then typechecks and builds of the composed Worker and dashboard. Core's generated and test files are restored afterwards. Add `--mode fast` for the Core-side logic tests only.
- **`npm run plugins:dev -- --plugin ../lancerlogin-visits`**, run from the Core checkout, composes this folder with Core's official plugins and starts a local Worker and dashboard that recompose when a file changes. Use synthetic data and test credentials only. Stop it with Ctrl+C, or run `npm run plugins:dev -- --restore` to put Core's generated files back.

Files in `src/shared` import only each other, never the module SDK or `node:` built-ins, so `npm test` runs without Core. Time-zone code receives the SDK's civil-time helpers as an argument (`CivilTime` in `src/shared/visits-time.ts`); the Worker and dashboard pass `{ resolveCivilTime, instantToCivil }` from `@lancerlogin/module-sdk`.

Rules Core enforces when it composes the plugin: plugin code imports only `@lancerlogin/module-sdk`, React and its own files, never Core source; every table, index and trigger starts with `visits_`; API routes live under `/admin/visits`, `/public/visits` or `/module-setup/visits`; every table is either backed up or declared non-portable; released migrations are never edited, and a schema change is a new numbered migration listed in `reviewed.json`.

## Continuous integration

**Verify** (`.github/workflows/ci.yml`) runs on every push to `main`, every pull request and on demand. It runs `npm test`, checks out the LancerLogin Core commit pinned in `.github/plugin-release.json` from the public [isriah/LancerLogin](https://github.com/isriah/LancerLogin) repository, composes this plugin commit into it with Core's official plugins and runs Core's acceptance module gate for `visits` (`npm run verify:module -- acceptance visits`): the plugin's Core-side tests, then typechecks and builds of the composed Worker and dashboard. Plugin tests cannot skip in CI. The pin is currently Core `v2.1.0-beta.23`, recorded by its full commit SHA with the tag beside it for people; it must name a published Core release inside the supported range (see [Compatibility](#compatibility)).

Verify also runs a second, non-blocking entry, **verify against Core main**: the same checks with this commit composed into the `main` branch of that Core repository. It shows a change in Core that breaks this plugin before the pin moves. Core main can change without this plugin changing, so a failure there doesn't block pull requests or releases (they require the pinned `verify` job), but it is a warning to act on: fix the plugin, or report the Core change.

No repository secrets are needed. Core and every plugin it composes are public; `scripts/verify-with-core.mjs` clones the other plugins Core pins anonymously. Two optional secrets are used only when set, for a Core pin that is private: `LANCERLOGIN_CORE_TOKEN` (Contents: read on that Core repository) and `LANCERLOGIN_PLUGIN_TOKEN` (read access to private plugin repositories that Core composes).

The Core-side tests for this plugin live here under `core-tests/`, at the paths they have in Core (`core-tests/tests-ts/visits/...`, `core-tests/module-tests/visits.json`), so they change in the same commit as the behaviour they test. Before the gate runs, `scripts/verify-with-core.mjs` copies them over the Core checkout, replacing Core's own copies, and puts Core's files back afterwards; newer Cores also do this themselves whenever they compose this plugin. Core's shared test helpers, its `tests-ts/fixtures/visits-plugin.ts` composition fixture and its `tests/fixtures/visits.modules.json` test pin stay in Core, and the tests here import them by relative path.

## Releasing

Releases follow LancerLogin's rules. The highest version wins, never the most recent publication.

| Track | Tags | Offered to | Use for |
| --- | --- | --- | --- |
| Stable | `vX.Y.Z` | Stable and Beta | Production installations |
| Beta | `vX.Y.Z-beta.N`, GitHub prerelease | Beta | Installations that opted in to early releases |

1. On `main`, set `package.json` `version`, add `docs/releases/vX.Y.Z.md` (title `# LancerLogin Guest Visits plugin vX.Y.Z`, a short summary, then **Bugs fixed**, **Features added** and **Features removed**, writing `None.` for an empty section) and a `## [X.Y.Z] - YYYY-MM-DD` entry in `CHANGELOG.md` (the release date replaces `Unreleased`). Commit them as `Release vX.Y.Z`.
2. Wait for **Verify** to pass for that exact commit on `main`.
3. Tag the commit and push the tag: `git tag vX.Y.Z <commit>` and `git push origin vX.Y.Z`.
4. **Release plugin** (`.github/workflows/release.yml`) checks the version, notes, changelog and release commit, requires the successful Verify run for that exact commit, and prepares a draft release with the patch notes.
5. Publish from a checkout of the repository with your GitHub CLI login: `node scripts/plugin-release.mjs publish vX.Y.Z` to check, then `node scripts/plugin-release.mjs publish vX.Y.Z --publish`.
6. Installations adopt the release by updating their pin, for example with `npm run plugins:resolve`.

Patch notes for each stable and beta release are in [docs/releases](docs/releases/README.md); [CHANGELOG.md](CHANGELOG.md) summarizes every release.

## License

Apache-2.0. See [LICENSE](LICENSE).
