# Privacy checks for Avinoc

Both the staging and production GitHub repositories should be treated as public. A staging URL, noindex setting or failed deploy does not make a commit private.

1. Before any GitHub write, run `npm run check:privacy` on the exact source candidate, including newly added files. Review staged content for indirect identifiers, private links, account exports, and internal notes. Don’t use real credentials or personal data in tests.
2. Review every new or replaced image, screenshot and attachment as if a stranger could download the original. Look for names, email, account IDs, chats, QR codes, notifications and other visible details. Strip location and identifying metadata; flatten edits, re-open the result, and never upload the private original. Keep public creator material separate from personal screenshots. Automated text checks cannot see what’s in an image or reliably recognize a person or street address.
3. Run the source and built-site scans before deployment. They flag common credential formats, likely hard-coded secrets, obvious contact details and private file types. Findings block deployment and show only a file, line and category. Treat matches as a request to review privately, never quote matched values in a public log. Do not add a broad exception to make the check pass.
4. If a credential was already public, revoke or rotate it first. Removing the page or latest commit doesn’t remove old commits or cached copies. For personal information, stop further publication, determine where it went, and tell the owner privately without repeating the sensitive value.

This is a safety net, not proof that a change contains no private data.
