# Customizing This Kit

This guide helps your district adapt the **Phone-Free Schools Implementation Kit** into locally adopted board policy, administrative regulations, staff training materials, and family communications.

## Step 1: Verify Your State Law and Local Legal Context

Before drafting policy language:

1. Check your jurisdiction in [docs/state-law-tracker.md](docs/state-law-tracker.md) (or filter the spreadsheet in [Excel (.xlsx)](downloads/excel/state-law-tracker.xlsx) | [CSV](templates/state-law-tracker.csv)).
2. Verify current bill text, effective dates, required exceptions, storage funding programs, and state department of education model policies directly with your state education agency and district legal counsel.
3. Review collective bargaining agreements, student code of conduct definitions, and existing assistive technology or health-services procedures so the new policy fits cleanly without creating conflicts.

## Step 2: Replace Bracketed Placeholders

Search the templates and printables you adopt for bracketed placeholders like `[District name]` and replace them with your verified local details.

| Placeholder | What to Enter | Example |
| :--- | :--- | :--- |
| `[District name]` | Official name of your school district | Oak Ridge Public Schools |
| `[School name]` | Specific building name on campus handouts | North Middle School |
| `[State statute / policy citation]` | Applicable state bill, statute, executive order, or board rule | State Code Sec. 12-345 (2026) |
| `[Effective date]` | First school day the policy takes effect | August 24, 2026 |
| `[Policy model]` | Selected approach (Bell-to-Bell, Instructional-Time-Only, or Grade-Banded) | Bell-to-Bell (K-8) / Instructional-Time-Only (9-12) |
| `[Storage method]` | Approved building storage routine | Locked classroom caddies / Student lockers |
| `[Main office phone]` | Direct building phone line for daytime parent messages | (555) 010-2000 |
| `[Emergency notification system]` | District mass-alert channel (SMS, voice, email, app) | District Alert SMS & Family Portal |
| `[Health / 504 / IEP contact]` | Role and contact for medical and disability exception requests | Building Nurse / Section 504 Coordinator |
| `[Principal / Administrator name]` | Building leader signing campus letters | Principal Jordan Taylor |

## Step 3: Select Your Policy Model and Storage Approach

Use [docs/policy-options-and-templates.md](docs/policy-options-and-templates.md) and the [Bell-to-Bell vs. Grade-Banded Decision Matrix](printables/bell-to-bell-vs-grade-banded-comparison.pdf) during board study sessions and stakeholder listening sessions to settle:

- Whether your district will adopt a uniform bell-to-bell ("Away for the Day") rule across all schools or a grade-banded approach (where permitted by state law).
- Exact rules for personal phones, smartwatches, wireless earbuds/headphones, and personal tablets.
- A storage method that matches your building layout, budget, and staffing capacity without creating morning bottlenecks or liability gaps.
- Clear, non-punitive early response steps and family pickup procedures.

## Step 4: Set Up Medical, IEP, 504, and Translation Exceptions Before Launch

Do not wait until the first week of school to process medical and disability accommodations.

1. Share [docs/medical-iep-exception-workflows.md](docs/medical-iep-exception-workflows.md) and [printables/medical-iep-exception-workflow.pdf](printables/medical-iep-exception-workflow.pdf) with school nurses, IEP case managers, Section 504 coordinators, multilingual coordinators, and building principals.
2. Pre-identify existing students with documented Type 1 diabetes continuous glucose monitors (CGMs), insulin pumps, cardiac/seizure monitors, hearing-aid controls, or IEP assistive technology devices before day one.
3. Establish a discreet, stigma-free verification method so staff know a student has an approved accommodation without publicly disclosing any medical condition or disability.

## Step 5: Execute the 90-Day Family and Staff Rollout

1. Open the 90-day rollout checklist ([Download Excel (.xlsx)](downloads/excel/rollout-90-day-checklist.xlsx) | [Download CSV](templates/rollout-90-day-checklist.csv)) and assign an owner role and target date to every milestone.
2. Customize the three family letters in [templates/family-launch-letters.md](templates/family-launch-letters.md) ([Word (.docx)](downloads/word/family-launch-letters.docx)) and translate them into your district's top home languages before distribution. See the fictional [Oak Ridge Public Schools Completed Sample](docs/sample-family-launch-letter.md) for a finished reference.
3. Print [printables/family-one-pager-faq.pdf](printables/family-one-pager-faq.pdf) for registration nights and orientation folders, and place [printables/staff-quick-reference-card.pdf](printables/staff-quick-reference-card.pdf) in every classroom and substitute folder.
4. Track building consistency and discipline equity using the enforcement log ([Download Excel (.xlsx)](downloads/excel/enforcement-log-template.xlsx) | [Download CSV](templates/enforcement-log-template.csv)) and run a 30-day post-launch check-in.

## Advanced: For Technical Teams and GitHub Users (Optional)

You do not need GitHub or build tools to edit and share the Word, PDF, and Excel downloads. If your technical team edits Markdown files or printable layouts to host an internal copy of this kit, rebuild all downloads, HTML pages, and printables from the repository root:

```bash
cd tools && npm install && cd ..
uv run --with python-docx --with openpyxl python3 tools/build_downloads.py
node tools/build-site.mjs
node tools/render-printables.mjs
node tools/check-site.mjs
```

See [tools/README.md](tools/README.md) for generator details.
