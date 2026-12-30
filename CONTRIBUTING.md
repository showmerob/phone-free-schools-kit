# Contributing

Contributions from K-12 superintendents, school board members, building principals, teachers, school nurses, special education and Section 504 coordinators, communications directors, and education policy researchers are welcome.

## How to Suggest Changes

- **State law tracker updates:** School phone legislation changes rapidly during state legislative sessions. Open a pull request updating both [docs/state-law-tracker.md](docs/state-law-tracker.md) and [templates/state-law-tracker.csv](templates/state-law-tracker.csv) whenever a state enacts new legislation, issues an executive order, or adopts a statewide board policy. Include an official primary source URL (state legislature bill page, governor's office press release, state department of education page, or NCSL tracker update) and add it to [docs/sources.md](docs/sources.md).
- **Operational improvements:** Suggest clearer de-escalation scripts, substitute teacher routines, restorative practices, storage tradeoffs, or accessibility improvements that work across diverse K-12 school districts.
- **District adaptations:** Keep real district names, staff phone numbers, student data, and local vendor contracts in your own private copy. Share back only improvements that remain district-neutral and vendor-neutral.

## Style and Accuracy Rules

Follow these rules in every file:

1. **Never invent facts, numbers, statutes, effective dates, quotes, or URLs.** Every legislative citation, federal regulation, survey statistic, and external link must be verified directly against its primary source and listed in [docs/sources.md](docs/sources.md).
2. **Stay strictly district-neutral and vendor-neutral.** Never include real school district names, city or county names, staff names, or commercial phone-pouch, locker, or storage brand names. Use `[District name]` style placeholders.
3. **Preserve legal boundaries.** Never present operational templates as legal advice; always remind districts to verify state laws and federal disability compliance with local legal counsel.
4. **Keep it calm, practical, and equity-minded.** Write for busy educators, nurses, administrators, and families who need clear routines rather than jargon or punitive language.
5. **No em dashes or en dashes.** Do not use em dash (`U+2014`) or en dash (`U+2013`) characters anywhere. Use commas, colons, parentheses, hyphens, or "to" for ranges.
6. **Accessible by default.** Include clear column headers in tables, descriptive `alt` text on images, WCAG AA color contrast, and plain-text diagram descriptions immediately below every Mermaid diagram.
7. **Run verification before opening a pull request:** Run `node tools/build-site.mjs`, `node tools/render-printables.mjs`, and `node tools/check-site.mjs` and confirm `ALL CHECKS PASSED.`

## Google Docs and Google Sheets Copies

Template pages include a "Make a Google Docs copy" button. Each button opens the matching native Google Doc in the shared Google Drive folder [K-12 Toolkits Editable Templates](https://drive.google.com/drive/folders/1jZ1i-xzju28hl9Fc5HghKKdTjDM1gt_P), where a visitor can save a personal copy. The "Make a Google Sheets copy" links sit next to the Excel download links for the spreadsheet trackers on the Start Here page.

The mapping from each template to its Drive file ID lives in `data/google-drive-copies.json`, and `tools/build-site.mjs` reads it when it builds the pages.

Keep the Drive copies in sync: whenever a template changes, update the matching Google Doc or Google Sheet in that folder (for example, upload the rebuilt Word or Excel file and replace the contents, keeping the same file so its ID and link stay the same). If a Drive file is replaced with a new ID, update `data/google-drive-copies.json` and rebuild the site with `node tools/build-site.mjs`.

Coding agents should follow the same rule in AGENTS.md. `tools/build_downloads.py` warns when a downloadable template has no Drive ID mapped.

If a change alters the steps, buttons, page layout, or wording shown in the walkthrough video, flag that the walkthrough video needs a refresh. The refreshed video must be approved before it replaces the published one.

## License Agreement

By submitting a contribution to this repository, you agree that written content is licensed under CC BY 4.0 (see [LICENSE-CONTENT.md](LICENSE-CONTENT.md)) and code, scripts, stylesheets, and HTML templates are licensed under the MIT License (see [LICENSE](LICENSE)).
