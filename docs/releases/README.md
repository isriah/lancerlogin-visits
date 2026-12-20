# Release notes

Every stable or beta release tag has a matching `vX.Y.Z.md` or `vX.Y.Z-beta.N.md` file in this directory. The release is published with it as the GitHub release body. Start with the heading `# <title from .github/plugin-release.json> vX.Y.Z`, then a plain-English summary, followed by **Bugs fixed**, **Features added** and **Features removed** (write `None.` for an empty section). Include update or repair instructions only when specific user action is required.

List each release below as `- [vX.Y.Z](vX.Y.Z.md) - one-line summary`.

- [v0.5.1](v0.5.1.md) - No Guest Visits changes; the plugin carries its LancerLogin-side tests
- [v0.5.0](v0.5.0.md) - Failed-message banners that say why, with Retry and Dismiss, and notifications that fit the Workers Free plan's CPU
- [v0.4.0](v0.4.0.md) - Removes the old Guest Visits FIRST credentials; install v0.3.0 first and use LancerLogin 2.1.0-beta.4 or later
- [v0.3.0](v0.3.0.md) - Team lookup on the shared FIRST connection in Settings > Integrations
- [v0.2.1](v0.2.1.md) - Add availability from a picked day, optional headcount and whole-window booking defaults
- [v0.2.0](v0.2.0.md) - Book from a five-week calendar with team lookup by number
- [v0.1.0](v0.1.0.md) - First release: guest visit booking, manage links, staff workspace, Discord summary and the Outreach link
