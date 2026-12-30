# Using This Kit with AI Assistants

AI assistants can help a district leadership, policy, communications, or building implementation team adapt the **Phone-Free Schools Implementation Kit** to local state statutes, draft board study-session materials, localize family FAQs, prepare translation-ready letters, build a 90-day rollout calendar, write staff professional development role-play scenarios, and design a 30-day post-launch survey.

This kit remains the verified source of truth, and district staff make every policy, legal, health, equity, and communication decision.

```mermaid
flowchart LR
    A["1. Select Kit Files +<br/>Public / General Context Only<br/>(Zero student names, IEPs, 504s,<br/>IHPs, medical records, or discipline logs)"] --> B["2. Run Prompt in<br/>District-Approved AI<br/>(Keep placeholders &<br/>verified legal citations)"]
    B --> C["3. Staff & Specialist Check<br/>(Verify against state law,<br/>kit files & local routines)"]
    C --> D["4. Leadership, Nurse &<br/>Legal Review<br/>(Confirm statute compliance,<br/>equity & translations)"]
    D --> E["5. Publish to Board,<br/>Staff & Families"]

    classDef primary fill:#1E293B,stroke:#0F172A,color:#FFFFFF
    classDef accent fill:#B8432E,stroke:#963422,color:#FFFFFF
    classDef sage fill:#2E6F5E,stroke:#235649,color:#FFFFFF
    class A accent
    class B primary
    class C,D primary
    class E sage
```

*Diagram description: A five-step horizontal workflow for safely using AI assistants with this kit. Step 1 selects kit files and strictly public or general district context only, with zero student names, IEPs, 504 plans, IHPs, medical records, or student discipline logs. Step 2 runs a grounded prompt in a district-approved AI assistant while keeping placeholders and verified legal citations intact. Step 3 is staff and specialist verification against state law, kit files, and local routines. Step 4 is leadership, school nurse, and legal counsel review to confirm statutory compliance, equity, and translation accuracy. Step 5 publishes verified materials to the board, staff, and families.*

## Before You Start: Strict Student-Privacy Rules

> **Privacy Warning: NEVER upload student or medical records to AI tools**
>
> **NEVER** upload, paste, or enter student names, student IDs, Individualized Education Programs (IEPs), Section 504 plans, medical records, Individualized Healthcare Plans (IHPs), health-office notes, or student discipline logs into AI tools. Use **only district-approved accounts** and strictly non-sensitive public or generalized inputs (such as this open-source kit and your published district calendar).

Follow these non-negotiable guardrails before opening any AI workspace:

- **Use only district-approved accounts:** Work strictly inside district-managed education or enterprise accounts with institutional privacy and data-retention agreements, never personal consumer accounts.
- **Zero student health, disability, or discipline data:** Under FERPA, IDEA, and state student-privacy laws, individual IEP/504 plans, medical exception requests, Authorized Device Pass rosters, and raw `enforcement-log-template.csv` rows containing student identifiers must never touch an AI prompt.
- **No staff personnel or bargaining drafts:** Do not paste private union grievance details, personnel evaluations, or confidential legal counsel memos into AI workspaces.
- **Check retention and training settings:** Confirm with your district technology administrator that model training on uploaded files and chats is disabled for your district workspace.

## Humans Review All Output

> **Important: Humans review all output**
>
> AI assistants can misquote state bill numbers, invent statutory effective dates, omit federally protected IDEA or Section 504 exceptions, introduce punitive enforcement language, or distort terminology during translation. Every board presentation, policy adaptation, Family FAQ, translated letter, PD scenario, or survey produced with an AI assistant must be checked line by line by district staff against this kit and primary state sources, and reviewed by legal counsel (for policies and exception rules) and fluent human reviewers (for translated family letters) before distribution.

## Quick-Start Prompt Pack (5 Minutes)

Prefer not to use AI? Every template is ready to edit directly in Microsoft Word or Google Docs at [Start Here in 15 Minutes](../start-here.md).

If you are using a district-approved AI workspace, you do not need to read this entire guide first:

1. **Download the one-click bundle:** [Download AI Prompt Bundle (.zip)](../downloads/phone-free-schools-kit-ai-prompt-bundle.zip) (contains the core clean Markdown templates, the 52-jurisdiction state tracker, the 90-day checklist, and `README-AI-PROMPTS.txt`).
2. **Upload only the clean kit files** for your task into your district-approved AI assistant (never upload student names, IEPs, 504 plans, medical records, IHPs, or discipline logs).
3. **Copy and paste one prompt below**, fill in the `[Your ...]` blanks with public district facts only, and review every line before sharing.

### Quick Prompt A: Adapt the Board Policy to Your State (2 Minutes)

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (board-policy-template.md, policy-options-and-templates.md, medical-iep-exception-workflows.md, and state-law-tracker.md). Do not invent statutory citations or commercial vendor names.

Adapt board-policy-template.md for a K-12 public school district in [Your state name] serving grades [Your grade bands, e.g., K-5, 6-8, 9-12] using the [Your policy model, e.g., Bell-to-Bell] model and [Your campus storage method, e.g., student lockers or backpacks]. Preserve all IDEA, Section 504, ADA Title II, and restorative enforcement protections, keep unconfirmed details as [Your ...] blanks, and end with a short checklist of items for district legal counsel to verify.
```

### Quick Prompt B: Localize the 60-Day Family Letter & FAQ (2 Minutes)

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (family-launch-letters.md and family-communication-and-faq.md).

Localize the 60-day Family Announcement Letter and 6 core Family FAQ answers for [Your district name] starting [Effective date], using [Your policy model], [Your campus storage method], and [Your emergency notification system]. Write in warm, plain language (Grade 6 to 8 reading level) ready for human translation, and keep unconfirmed phone numbers or web addresses as [Your ...] blanks.
```

### Quick Prompt C: Draft a 10-Minute Board Study-Session Briefing

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (policy-options-and-templates.md and state-law-tracker.md).

Draft a concise 6-slide school board briefing comparing Bell-to-Bell, Instructional-Time-Only, and Grade-Banded models for [Your district name] in [Your state name]. Include a vendor-neutral comparison of two storage options ([Option 1] vs. [Option 2]), one slide on medical and IEP safeguards, and 4 decision questions for the board.
```

### Quick Prompt D: Create 15-Minute Staff PD Role-Play Scenarios

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (staff-enforcement-guide.md and medical-iep-exception-workflows.md). Never use real student or staff names.

Write 4 short staff training role-play scenarios for [Your school level, e.g., middle and high school] teachers and substitutes covering a first reminder, a second reminder, a calm refusal handoff without physical contact, and honoring a discreet Authorized Device Pass. Include the exact neutral scripts from staff-enforcement-guide.md and 2 debrief questions per scenario.
```

*Need detailed platform setup steps or 7 specialized prompts? Keep reading below.*

## Which Files to Load

Load only the kit files needed for your specific task. Smaller, focused file sets produce cleaner, more verifiable drafts.

| Kit File | When to Load It |
| :--- | :--- |
| [docs/policy-options-and-templates.md](policy-options-and-templates.md) | When comparing Bell-to-Bell, Instructional-Time-Only, and Grade-Banded models, reviewing storage tradeoffs, or drafting Board Policy and Administrative Regulation language. |
| [templates/board-policy-template.md](../templates/board-policy-template.md) | When localizing the standalone board policy draft to your state statute and grade-band structure. |
| [docs/state-law-tracker.md](state-law-tracker.md), [Excel (.xlsx)](../downloads/excel/state-law-tracker.xlsx), or [CSV](../templates/state-law-tracker.csv) | When grounding a draft in your state's verified December 2026 bill summary (always confirm current bill text at your state DOE website too). |
| [docs/medical-iep-exception-workflows.md](medical-iep-exception-workflows.md) | When verifying that policy summaries, board decks, and staff training preserve IDEA (`34 CFR 300.5`), Section 504 (`34 CFR 104.33`), and ADA Title II (`28 CFR Part 35`) protections. |
| [docs/staff-enforcement-guide.md](staff-enforcement-guide.md) | When building staff PD workshops, role-play scenarios, substitute briefings, or restorative response guidance. |
| [docs/family-communication-and-faq.md](family-communication-and-faq.md) and [templates/family-launch-letters.md](../templates/family-launch-letters.md) | When localizing the Family FAQ, adapting launch letters, or preparing plain-language drafts for human translation. |
| [templates/rollout-90-day-checklist.csv](../templates/rollout-90-day-checklist.csv) ([Excel (.xlsx)](../downloads/excel/rollout-90-day-checklist.xlsx)) | When turning the generic 90-day rollout checklist into a calendar tied to your district's board meeting dates and first day of school. |

### Ways to Give Kit Files to an Assistant

- **Upload individual files:** Download only the Markdown (`.md`) and CSV (`.csv`) files needed for your task and attach them to your district-approved assistant workspace.
- **Download the repository as a ZIP:** Download the repository archive, unzip it locally, and upload only the specific clean kit docs and templates relevant to your task. Never upload a filled-in local exception form or a populated student enforcement log.
- **Paste a single document:** If your approved tool works best with pasted text, copy and paste just the relevant Markdown document alongside your prompt.

## Setting Up Your AI Assistant

The setup steps below cover four assistant platforms commonly available to school districts. They are listed as neutral examples, not endorsements. Use whichever platform your district has approved, and look for equivalent menu options if interfaces change.

### Google Gemini (Gems and NotebookLM)

Districts on Google Workspace can ground kit files in a custom **Gem** in Gemini or in a source-grounded notebook in **NotebookLM**.

#### Option A: Create a Gem in Gemini

1. Sign in to **Gemini** with your district-approved Google Workspace account.
2. Open the option to create a new **Gem** and give it a clear name (for example, "Phone-Free Schools Planning Assistant").
3. In the instructions field, instruct the Gem to rely strictly on the uploaded kit files, preserve `[District name]` style placeholders, stay strictly vendor-neutral (never recommend specific pouch or locker brands), cite only verified statutes and regulations present in the kit, and remind staff that humans review all output.
4. Upload the selected clean kit Markdown and CSV files (never upload any student names, IEPs, 504 plans, IHPs, medical notes, or discipline logs).
5. Save the Gem and start a fresh chat for each planning deliverable.

#### Option B: Use NotebookLM

1. Sign in to **NotebookLM** with your district-approved Google account and create a new notebook (for example, "Phone-Free Schools Implementation Kit").
2. Add the selected kit Markdown files as sources.
3. Use the notebook to compare policy options, draft board Q&A briefing sheets, or prepare staff PD outlines grounded directly in the kit.
4. Click the inline citations NotebookLM produces to verify every statement directly against the uploaded kit files before sharing internally.

### ChatGPT (Projects, Custom GPTs, ChatGPT Edu, and ChatGPT for Teachers)

Where available, prefer district-managed **ChatGPT Edu** or **ChatGPT for Teachers** accounts over personal consumer accounts.

#### Option A: Create a Project

1. Sign in to your district-approved **ChatGPT** account (**ChatGPT Edu** or **ChatGPT for Teachers** where available).
2. Create a new **Project** dedicated to your phone-free implementation rollout.
3. Upload the relevant clean kit Markdown and CSV files to Project knowledge (excluding any student or medical records).
4. Add Project instructions directing ChatGPT to stay strictly grounded in the uploaded kit files, remain vendor-neutral, keep all `[placeholder]` fields intact, never invent state statutes or statistics, and flag items needing legal counsel or school nurse review.
5. Open a separate chat inside the Project for each deliverable.

#### Option B: Create a Custom GPT

1. If your district workspace supports **Custom GPTs**, create a private or team-only GPT for your implementation planning committee.
2. Add instructions requiring strict grounding in uploaded kit files, vendor-neutral storage comparisons, preservation of IDEA/Section 504/ADA Title II protections, and explicit flags for legal or medical verification.
3. Upload the selected clean kit Markdown and CSV files as knowledge and restrict sharing to authorized district staff.

### Claude (Projects)

1. Sign in to your district-approved **Claude** account.
2. Create a new **Project** for your district's phone-free implementation team.
3. Upload the selected clean kit Markdown and CSV files to Project Knowledge (never upload student names, IEPs, 504 plans, medical records, IHPs, or discipline logs).
4. Set Project Instructions directing Claude to rely solely on the uploaded kit files, remain strictly vendor-neutral, preserve bracketed placeholders, keep federal disability citations accurate, and list open decisions for human review.
5. Start a fresh chat inside the Project for each task (policy adaptation, board deck, family letters, or PD role-plays).

### Microsoft 365 Copilot

1. Sign in to your district-approved **Microsoft 365 Copilot** account.
2. Store only the clean, public kit Markdown and CSV files (never student records, IEPs, 504s, IHPs, or discipline logs) in a dedicated SharePoint or OneDrive folder scoped to your planning committee.
3. Where available in your Microsoft 365 Copilot workspace, create an **agent** or **notebook** grounded on that folder, with instructions to stay strictly grounded in the kit files, remain vendor-neutral, keep bracketed placeholders intact, and flag anything requiring legal counsel or nurse confirmation.
4. If agents or notebooks are not enabled in your tenant, attach or reference the selected kit files directly inside a Microsoft 365 Copilot chat and use the starter prompts below.

## Starter Prompts

Copy a prompt below and fill in only **non-sensitive, public district context** (such as state name, grade structure, or target launch date). Never paste student names, IEPs, 504 plans, medical records, IHPs, or student discipline logs.

### 1. Adapt the Policy Template to Our State Statute and Grade Bands

*When to use:* During board committee drafting before sending the draft policy to district legal counsel.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically templates/board-policy-template.md, docs/policy-options-and-templates.md, docs/medical-iep-exception-workflows.md, and docs/state-law-tracker.md). Do not invent statutory citations, effective dates, or commercial vendor names.

Task:
1. Adapt templates/board-policy-template.md for a K-12 public school district in [State name] serving grades [Grade bands, e.g., K-5, 6-8, and 9-12] using the [Selected model, e.g., Bell-to-Bell K-12 or Bell-to-Bell K-8 + Instructional-Time-Only 9-12] model and [Selected storage method, e.g., student lockers in 6-12 and backpacks in K-5].
2. Reference the verified entry for [State name] from docs/state-law-tracker.md and flag exact statutory details our district legal counsel must verify against current state DOE guidance.
3. Preserve all federal exception protections (IDEA 34 CFR 300.5, Section 504 34 CFR 104.33, ADA Title II 28 CFR Part 35), IHP/medical provisions, and restorative enforcement language.
4. Keep all unconfirmed local details as clear bracketed placeholders like [District name] and [Effective date].
5. End with a short "Questions for Legal Counsel Review" checklist.
```

### 2. Draft a Board Presentation Comparing Bell-to-Bell vs. Grade-Banded Options

*When to use:* Before a school board study session or community listening meeting.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically docs/policy-options-and-templates.md, docs/state-law-tracker.md, and docs/sources.md). Do not invent statistics, research claims, or vendor brands.

Task:
1. Draft an 8-slide school board study-session outline comparing Bell-to-Bell ("Away for the Day"), Instructional-Time-Only, and Grade-Banded options for [District name].
2. Include only verified national statistics from the kit (such as NCSL/Massachusetts state counts and July 2026 Pew Research figures) with exact source attribution.
3. Include a vendor-neutral comparison slide covering our two realistic storage options: [Option 1, e.g., student lockers] and [Option 2, e.g., classroom caddies or lockable pouches], highlighting cost drivers and operational tradeoffs.
4. Dedicate one slide to medical, IEP, and Section 504 safeguards and one slide to emergency family communication during lockdowns.
5. End with 4 decision questions for the School Board to settle before drafting final policy language.
```

### 3. Localize the Family FAQ for Our District Emergency Communication System

*When to use:* At Day -45 to Day -30 when preparing the district website FAQ and refrigerator one-pager.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically docs/family-communication-and-faq.md and templates/family-launch-letters.md). Do not invent district policies, phone numbers, or legal claims.

Task:
1. Localize the six core Family FAQ answers from docs/family-communication-and-faq.md for [District name], incorporating these public operational details:
   - Policy model and hours: [e.g., Bell-to-Bell, 8:00 AM to 3:15 PM]
   - Emergency notification system: [e.g., District SMS/voice/email alert platform]
   - Storage method by grade band: [e.g., K-5 backpacks, 6-12 hallway lockers]
   - Bus and after-school rule: [e.g., silent use with headphones on 6-12 buses; devices allowed once dismissed outside the building]
2. Keep the safety explanation for lockdowns calm, clear, and empathetic, emphasizing how our official alert system works and why mass student phone use can jam networks or spread rumors.
3. Keep reading level clear and accessible (Grade 6 to 8) and leave unconfirmed phone numbers or URLs as bracketed placeholders.
```

### 4. Draft Plain-Language Family Letters Ready for Human Translation

*When to use:* At Day -60 and Day -14 before sending letters to district translators or bilingual liaisons.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically templates/family-launch-letters.md and docs/family-communication-and-faq.md).

Task:
1. Rewrite the three family letters (60-day announcement, 14-day back-to-school reminder, and Week 1 encouragement note) in crisp, warm, plain English optimized for accurate translation into [List top home languages, e.g., Spanish, Arabic, Vietnamese, and Somali].
2. Avoid idioms, acronyms without explanation, and long compound sentences. Keep all bracketed placeholders like [Main office phone] and [Health / 504 / IEP contact] intact.
3. Add a short "Translator Glossary" listing 8 to 10 key terms (such as Bell-to-Bell, Authorized Device Pass, Section 504 Plan, IEP, Lockdown, and Chain-of-Custody Pickup) with one-sentence plain-English definitions so human translators keep terminology consistent across languages.
4. Remind staff that fluent bilingual human reviewers must verify every translated version before distribution.
```

### 5. Build a 90-Day Rollout Calendar Tied to Our School Dates

*When to use:* Immediately after board adoption to assign owners and calendar milestones.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically templates/rollout-90-day-checklist.csv, docs/family-communication-and-faq.md, and docs/medical-iep-exception-workflows.md).

Task:
1. Convert templates/rollout-90-day-checklist.csv into a week-by-week 90-day launch calendar counting backward from our target launch date of [Launch date, e.g., August 24, 2026], with board policy adoption scheduled on [Board adoption date] and staff return day on [Staff return date].
2. Group tasks clearly by owner role (Superintendent/Board, Principals, Nurses/IEP/504 Leads, Communications, Teachers/Substitutes, Office Staff).
3. Highlight the critical-path milestones that cannot slip (especially pre-year medical/IEP exception registration, locked cabinet setup, translated family notices, and substitute folder cards).
4. Keep all contact names as role titles or bracketed placeholders.
```

### 6. Create Role-Play Scenarios for Staff PD on De-Escalation Scripts

*When to use:* During pre-service professional development (August or semester kickoff) to rehearse consistent adult responses.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically docs/staff-enforcement-guide.md and docs/medical-iep-exception-workflows.md). Never use real student or staff names.

Task:
1. Create 6 realistic, 5-minute staff PD role-play scenarios for [Grade level, e.g., middle and high school] teachers, hall monitors, and substitutes covering:
   - A student checking a phone during independent work (First Reminder)
   - A student claiming "my mom is texting me about pickup right now" (Second Reminder)
   - A student refusing to hand over a phone in front of peers (Refusal/De-Escalation without physical contact)
   - A substitute encountering a student holding a discreet Authorized Device Pass
   - A student with an approved medical device browsing social media (boundary coaching without confiscating the medical device)
   - A cafeteria/hallway transition reminder
2. For each scenario, provide: the setup, exact verbatim script from docs/staff-enforcement-guide.md, what NOT to do, and 2 quick debrief questions for the staff table group.
```

### 7. Design a 30-Day Post-Launch Family, Staff, and Student Survey

*When to use:* Around Day +20 to prepare your 30-day implementation check-in and equity review.

```text
Use only the uploaded Phone-Free Schools Implementation Kit files (specifically docs/family-communication-and-faq.md, docs/staff-enforcement-guide.md, and templates/enforcement-log-template.csv).

Task:
1. Design three short, anonymous 5-minute post-launch surveys (6 to 8 questions each) for: (a) Families, (b) Building Staff, and (c) Students in grades [e.g., 6-12].
2. Focus questions on practical operational signals: classroom focus, social climate at lunch, clarity and fairness of enforcement, speed of main-office family messaging, smoothness of storage/dismissal routines, and whether medical/IEP exceptions felt discreet and respectful.
3. Ensure every survey collects zero personally identifiable information (no student names, medical details, or teacher names) and stays neutral rather than leading.
4. Add a brief 4-step guide for leadership on combining survey themes with anonymized enforcement-log equity checks to plan semester-two adjustments.
```

## Tips for Better Results

- **Sanitize before pasting, every single time:** Confirm zero student names, parent phone numbers, medical diagnoses, IEP goals, or discipline records appear in any prompt or uploaded file.
- **Stay one task at a time:** Generating one board slide outline or one set of PD role-plays produces much higher quality than asking for an entire district launch binder in one prompt.
- **Check primary sources before publishing:** Verify state bill text at your state department of education website and confirm federal disability language with your special education/504 leads and legal counsel.

## Related Kit Resources

- [Start Here in 15 Minutes (No-AI & No-GitHub Path)](../start-here.md)
- [Download AI Prompt Bundle (.zip)](../downloads/phone-free-schools-kit-ai-prompt-bundle.zip)
- [Documentation Hub](index.md)
- [Policy Options & Templates](policy-options-and-templates.md)
- [Medical & IEP Exception Workflows](medical-iep-exception-workflows.md)
- [Staff Enforcement Guide](staff-enforcement-guide.md)
- [Family Communication & FAQ](family-communication-and-faq.md)
- [50-State (+ D.C. & PR) Law Tracker](state-law-tracker.md)
- [Customize This Kit](../CUSTOMIZE.md)
