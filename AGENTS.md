# Project Avinoc changes

Before asking Mark to review a new or revised page, finish the [pre-review checklist](docs/pre-review-checklist.md). Keep the first screen short and match the nearest existing game page. Verify on staging. Production is a separate step and requires Mark’s explicit go-ahead.

Develop and verify on the staging branch. Never publish or push to the production branch without Mark’s explicit approval for that release. Update [the changelog](docs/CHANGELOG.md) with user-visible changes only. Keep review notes, verification results, and release approvals separate from the public changelog.

Before sending changes to either public GitHub repository, run `npm run check:privacy` on the exact candidate and review new or replaced images and attachments for private data. Do not rely on CI after a public push. See [privacy checks](docs/public-privacy.md).
