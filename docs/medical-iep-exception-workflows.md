# Medical, IEP, Section 504, and Translation Exception Workflows

A phone-free school policy must never interfere with a student's medical safety, disability accommodations, or civil rights. Federal disability protections (IDEA, Section 504, and ADA Title II) require public schools to implement IEPs and Section 504 plans and make reasonable policy modifications as needed, regardless of local or state phone restrictions. Building clear, discreet, stigma-free exception workflows before launch protects students, gives nurses and teachers confidence, and prevents avoidable compliance complaints.

> **Not legal advice:** This guide provides operational workflows grounded in federal regulations (`34 CFR 300.5`, `34 CFR 104.33`, and `28 CFR Part 35`). It is not legal advice. Have your district's special education director, Section 504 coordinator, school health services lead, and legal counsel review your local forms and procedures before adoption.

## 1. Federal Legal Foundations (Verified Citations)

District staff at every level should understand that medical and disability exceptions are **legal rights**, not optional favors granted at an individual teacher's discretion.

| Federal Authority | Verified Regulatory Citation | Scope for Personal Devices in Schools | Common K-12 Examples |
| :--- | :--- | :--- | :--- |
| **IDEA (Individuals with Disabilities Education Act)** | `34 CFR 300.5` (Assistive Technology Device) & U.S. Dept. of Education IDEA AT Guidance (Jan 2024) | If a student's IEP specifies a smartphone, tablet, wearable, or app as an assistive technology device needed to receive a Free Appropriate Public Education (FAPE), the student must have uninterrupted access as written in the IEP across all required school settings. | Augmentative and alternative communication (AAC) apps, speech-to-text, text-to-speech, visual magnification/screen readers, Bluetooth hearing-aid and cochlear-implant controllers, executive-function reminder tools. |
| **Section 504 of the Rehabilitation Act** | `34 CFR 104.33` (Free Appropriate Public Education) & U.S. Dept. of Education OCR Disability Discrimination FAQ | Protects students with physical or mental impairments who require a personal device for medical monitoring, health management, or disability-related accommodations documented in a Section 504 Plan or companion Individualized Healthcare Plan (IHP). | Type 1 diabetes continuous glucose monitor (CGM) receivers and insulin pump controller apps, seizure-alert and cardiac telemetry wearables that relay to a paired phone, hearing-aid/cochlear-implant Bluetooth apps, documented anxiety or sensory-regulation protocols. |
| **ADA Title II (Americans with Disabilities Act)** | `28 CFR Part 35` | Requires public school districts to ensure effective communication and provide reasonable modifications to policies, practices, and procedures (including device restrictions) so students with disabilities have equal access to school programs. | Modifying a bell-to-bell lockable-pouch, locker, or powered-off rule so a student with a disability can keep a medical, hearing, or communication device powered on and immediately accessible across classes, lunch, and transitions. |

### Companion State & Local Exception Categories

- **Individualized Healthcare Plans (IHPs):** Even when a student does not yet have a formal Section 504 Plan (for example, a newly diagnosed medical condition or temporary post-surgical monitoring), school nurses can initiate an IHP and provide **immediate interim device authorization** while the 504 team completes formal eligibility and plan documentation. Never make a student with an acute medical need wait weeks for a formal meeting before granting access.
- **Multilingual / English Learner (ML/EL) Translation Accommodations:** Many enacted state phone laws explicitly allow temporary personal device use for language translation or interpretation. Best practice is to provide **district-issued translation tools or devices first** whenever available, and authorize personal phone translation in writing only for targeted newcomer or communication gaps where district tools cannot meet the immediate need.

## 2. End-to-End Exception Workflow

```mermaid
flowchart TD
    A["1. Trigger / Request<br/>(Pre-year IEP/504/IHP audit,<br/>family request, or nurse referral)"] --> B{"Acute / Urgent<br/>Medical Need?<br/>(e.g., CGM, seizure, cardiac)"}
    B -->|Yes| C["Immediate Interim Pass<br/>(Same day by School Nurse +<br/>Principal; zero delay)"]
    B -->|No| D["Standard Team Review<br/>(IEP Team, 504 Team, Nurse,<br/>or ML Coordinator within 5 to 10 days)"]
    C --> D
    D --> E["2. Document Specific Scope<br/>(Approved device, allowed apps/uses,<br/>storage rule, and boundaries)"]
    E --> F["3. Issue Discreet Identification<br/>(Neutral pass/SIS indicator;<br/>NEVER disclose diagnosis or disability)"]
    F --> G["4. Need-to-Know Staff Notice<br/>(Classroom teachers, subs, lunch/hall<br/>monitors notified via secure SIS flag)"]
    G --> H["5. Daily Classroom Use &<br/>Boundary Coaching<br/>(Medical/AT use allowed; recreational<br/>use addressed privately with case manager)"]
    H --> I["6. Annual Renewal &<br/>Transition Handoff<br/>(Reviewed each year and when moving<br/>elementary -> middle -> high school)"]
    G -. "Campus Emergency<br/>Override" .-> J["Emergency Override Protocol<br/>(Admin/Nurse ensures immediate device<br/>access during evacuation or lockdown)"]

    classDef primary fill:#1E293B,stroke:#0F172A,color:#FFFFFF
    classDef sage fill:#2E6F5E,stroke:#235649,color:#FFFFFF
    classDef accent fill:#B8432E,stroke:#963422,color:#FFFFFF
    classDef neutral fill:#FAF8F5,stroke:#334155,color:#1E293B
    class A,E,I primary
    class C,F,G,H sage
    class B,J accent
    class D neutral
```

*Diagram description: A vertical workflow diagram for managing medical, IEP, Section 504, and translation exceptions. Step 1 starts from a pre-year plan audit, family request, or nurse referral. A decision checks for acute or urgent medical need (such as CGM, seizure, or cardiac monitoring): if yes, the school nurse and principal issue an immediate same-day interim pass with zero delay before moving to formal team review; if no, the request goes to standard review by the IEP team, 504 team, nurse, or multilingual coordinator within 5 to 10 school days. Step 2 documents the exact scope (approved device, allowed uses, storage rule, and boundaries). Step 3 issues discreet identification without disclosing any diagnosis or disability. Step 4 notifies staff on a need-to-know basis via a secure SIS flag. Step 5 governs daily use and private boundary coaching if recreational misuse occurs. Step 6 completes annual renewal and grade-level transition handoffs. A dotted branch shows the Emergency Override Protocol ensuring immediate access during campus evacuations or lockdowns.*

## 3. Core Operational Safeguards

### Medical Telemetry, Assistive Technology, and Everyday Edge Cases

A generic "student may carry a phone" note is rarely detailed enough for classroom reality. Document exact operational mechanics in the student's IHP, Section 504 Plan, or IEP so staff know what normal use looks like:

- **CGM and insulin pump alerts:** A phone paired with a continuous glucose monitor (CGM) or insulin pump typically must remain **powered on** with **Bluetooth and Wi-Fi or cellular data active** so sensor readings transmit continuously and parent or nurse follower apps stay updated. Critical low- or high-glucose alerts often need to stay **audible or vibrating** even when non-medical notifications are silenced. Document a classroom or health-office charging plan, a backup receiver or blood glucose meter in the health office for dead batteries or Bluetooth drops, and immediate permission to check readings, treat per the plan, or go to the school nurse (with an escort if symptoms warrant) when an alert sounds.
- **Seizure and cardiac monitoring wearables:** Seizure-detection watches, cardiac telemetry patches, and alert sensors frequently relay data via Bluetooth to a nearby smartphone. Both the wearable and its paired relay phone must remain powered on, within Bluetooth range (on the student's person or desk, not in a hallway locker or signal-blocking pouch), and connected so alerts reach the nurse or family promptly.
- **Assistive technology, AAC, hearing controls, and translation across the full day:** Students who use AAC communication apps, Bluetooth hearing-aid or cochlear-implant controllers, speech-to-text, or written translation and interpretation accommodations often need their device **across classes, lunch, recess, assemblies, and hallway transitions** (for example, adjusting hearing-aid or cochlear-implant sound profiles for a loud cafeteria or gym, talking with peers at lunch via AAC, or communicating with cafeteria and office staff). Do not limit these devices to seated lecture time only.

### Discreet Identification (Zero Stigma, Zero Outing)

One of the fastest ways to undermine trust with families of students with disabilities or chronic health conditions is forcing a student to explain their medical diagnosis in front of classmates every time a substitute or hall monitor spots a phone. The discreet, private verification habit below also fits the calm, relationship-preserving approach to discipline described in the [Staff Enforcement Guide](staff-enforcement-guide.md). The legal basis for these safeguards remains the federal authorities in Section 1.

- **Use a neutral, non-medical visual or roster indicator:** Issue a plain, standardized **"Authorized Device Pass"** (stored inside the student's ID holder or discreetly tucked on their desk) or a **secure SIS roster indicator** (for example, `AD-1: Approved Device Access`) that looks identical whether the reason is diabetes monitoring, hearing-aid control, AAC communication, or translation support.
- **Never print diagnoses or plan types on passes or wall lists:** Never label a card "Diabetic Phone Pass," "504 Pass," or "IEP Device." Under FERPA and disability privacy principles, teachers and hall monitors only need to know **what accommodation is approved** (for example, "May keep phone silently on desk; check alerts as needed"), never the underlying clinical diagnosis unless they have a documented health-safety duty (such as recognizing hypoglycemia symptoms).
- **Use a calm, private verification habit:** If an adult who does not know a student sees a phone out, they use a neutral private check: *"Do you have an authorized pass?"* If the student shows the pass, the adult simply nods (*"Thank you"*) and moves on without commentary or follow-up questions in front of peers.
- **Account for lockable-pouch campuses:** If a school uses lockable pouches, students with medical/AT exceptions must **not** lock their monitoring device in a pouch. Provide an unlocked identical-looking sleeve or exempt them from pouch check-in so they are never blocked from hearing a low-blood-sugar alert or adjusting a hearing aid.

### Staff Notification on a Need-to-Know Basis

To honor student privacy under FERPA and disability confidentiality practices, share **only what each adult needs to carry out the routine**:

- **What to tell staff (operational permission):** Share the student's name and the exact operational permission (for example, *"May keep phone powered on with Bluetooth and audible health alerts; allow immediate health-office pass on alert"* or *"Approved device for communication/hearing-aid adjustments across classes, lunch, and transitions"*).
- **What NOT to tell staff (diagnosis):** Do not disclose a medical diagnosis, disability category, or full IEP/504 plan to general staff, substitutes, or activity supervisors unless that specific adult has a documented legitimate educational interest or emergency health-response duty under the student's IHP or 504 plan (such as a coach or field-trip chaperone trained to recognize hypoglycemia or seizures).
- **Primary teachers and specialists:** Receive an automated, confidential roster flag in the Student Information System (SIS) before the first day of school, updated immediately whenever a mid-year accommodation is added.
- **Substitute teachers and guest staff:** Include a **sealed, confidential daily accommodation sheet** inside every substitute folder listing only the student's name and operational permission (noting if audible alerts or immediate nurse visits are authorized), with clear instructions to return the sheet to the main office at dismissal and never leave it visible on a podium.
- **Coaches, bus drivers, and cafeteria, hallway, or gym supervisors:** Provide route, roster, or duty briefings using operational permissions only (plus nurse-approved health-action steps where required for off-campus safety) and train all staff never to argue with or confiscate a device from a student presenting an Authorized Device Pass. If a staff member suspects a pass is outdated or misused, they log a private note to the building administrator or case manager after the transition rather than taking the device on the spot.

### Handling Misuse of an Exempt Device Without Violating Civil Rights

Having a medical or IEP exception allows access for the **documented health or educational purpose**, not unrestricted social media browsing or filming classmates. However, **staff must NEVER confiscate a medically required device** (such as a CGM receiver phone or seizure-alert phone) as a disciplinary consequence.

Follow this safe four-step protocol if an exempt student uses their device recreationally:

1. **Private redirection first:** Quietly prompt the student to return to the authorized app or lock the screen (*"Let's close that app and keep your screen on your monitor/classwork"*).
2. **Never physically separate a student from a life-safety monitor:** If a student repeatedly uses a medical phone for social media, escort or send the student to the health office/administrator **with** their device so monitoring stays uninterrupted while the team addresses the behavior.
3. **Collaborate with the 504/IEP/IHP team and family:** Convene a brief problem-solving check-in with parents/guardians to set practical technical guardrails (for example, parent-managed app limits, Focus/School Time mode allowing only the CGM/pump/AAC app, or a dedicated receiver device if medically feasible).
4. **Apply non-device restorative consequences if needed:** Address intentional disruption using standard supportive interventions that preserve full medical and assistive-technology access.

### Annual Renewal and Campus Transitions

- **Automatic summer/pre-year audit (30 days before school opens):** The school nurse, IEP coordinator, 504 coordinator, and multilingual coordinator review all prior-year exceptions and roll over continuing plans so families do not face day-one disruption.
- **Grade-level transition handoffs:** Specifically transfer active device exception records between elementary-to-middle and middle-to-high school teams during spring transition meetings.
- **Mid-year changes:** Parents/guardians or staff can submit [templates/medical-iep-exception-form.md](../templates/medical-iep-exception-form.md) at any point during the school year when a new medical diagnosis, device upgrade, or IEP/504 revision occurs.

### Field Trips, Off-Campus Activities, Athletics, Testing Days, and Safety Drills

- **Field trips, off-campus activities, athletics, and after-school programs:** Approved medical, IEP, and 504 accommodations travel with the student off campus and after the dismissal bell. Before departure or season start, the nurse or case manager briefs the trip lead, coach, or after-school supervisor on need-to-know operational permissions (plus any required IHP emergency steps), confirms charging/backup supplies, and sends a portable pouch unlocker if lockable pouches are used.
- **Standardized and classroom testing days:** Medical monitoring and IEP/504 assistive-technology devices remain allowed during assessments under the testing program's documented accommodation procedures. Coordinate with the building testing coordinator ahead of testing windows (for example, keeping a CGM receiver or paired phone face-down on the proctor's desk within Bluetooth range so alerts stay audible without access to test content, and confirming state or vendor test-security documentation in advance).
- **Fire drills and routine safety drills:** Students whose authorized devices stay on their person keep them during drills; students whose devices are in classroom storage exit immediately without delaying evacuation.

### Emergency Override Protocol (Lockouts, Lockdowns, Evacuations, and Shelter-in-Place)

- **Life safety always comes first:** During a fire, evacuation, lockout (secure perimeter), lockdown, or shelter-in-place, no student or staff member should ever delay moving to safety, securing a room, or exiting a building to retrieve phones from lockers, classroom caddies, pouches, or office lockboxes.
- **Medical emergency override:** Any student experiencing a health emergency (or a staff member assisting them) has immediate authority to access or use a personal device to contact the nurse, view medical telemetry, or call 911.
- **Reachability of medical devices and backup supplies:** Because exempt medical devices should stay on the student's person or desk, they travel with the student automatically during drills and emergencies. Where a medical device or backup receiver is stored in a pouch, locker, or office/health lockbox, the campus safety plan must specify how the nurse or wing lead makes it reachable during an extended shelter-in-place, lockout, or evacuation reunification (including portable unlocking tools carried by the main office, school nurse, and designated wing leads, and a health-office emergency go-bag with backup meters or receivers).
- **Quiet lockdowns:** Follow the student's IHP or 504 emergency guidance for managing audible medical alerts during a quiet lockdown (such as temporarily switching to vibrate or silent visual checking when safe to do so) while prioritizing immediate physical safety.

### Disputed Denials and Lost or Broken Devices

- **When a family disputes a denial or narrowed scope:** If a school team denies or narrows an exception request and the family disagrees, provide the decision in writing with the specific reason and the district's review path. Families may request an IEP team meeting (IDEA), a Section 504 team review or district 504 grievance/impartial review procedure, or an administrative appeal to `[District 504 / Special Education / Student Services Director]` within `[Local appeal window, e.g., 5 school days]`. While an unresolved **acute medical safety concern** (such as glucose, seizure, or cardiac monitoring) is under review, keep a same-day interim medical pass active in consultation with the school nurse and family. Never treat a pending exception dispute as a disciplinary matter.
- **When an authorized device is lost, broken, or out of battery:** Activate the student's documented continuity plan right away so health monitoring or communication is not interrupted (for example, using a backup CGM receiver or fingerstick meter in the health office, offering safe classroom or nurse charging, issuing a district loaner AAC or translation device, or arranging temporary nurse check-ins) and notify the family promptly. If a student's authorized device is damaged while in documented staff custody (noting medically required devices must never be confiscated), follow the district's incident-reporting and property-claim procedure transparently.

## 4. Roles and Responsibilities Matrix

| Role | Primary Duties in the Exception Workflow |
| :--- | :--- |
| **School Nurse / Health Services** | Reviews medical documentation (CGMs, insulin pumps, seizure/cardiac wearables and relay phones, hearing-aid controls); issues same-day interim passes for acute needs; updates IHPs with alert, charging, backup-receiver, and emergency plans; coordinates backup supplies and off-campus health briefings. |
| **IEP Case Manager / Special Education** | Documents assistive technology devices (`34 CFR 300.5`) in the IEP across classes, lunch, transitions, trips, and testing; defines exact instructional/communication scope and loaner continuity; ensures substitutes, co-teachers, and coaches know the operational permission. |
| **Section 504 Coordinator** | Convened for disability-related medical or sensory accommodations (`34 CFR 104.33`); ensures written plans specify storage, connectivity, testing, and privacy safeguards; communicates written review/grievance options if a family disputes a decision; leads annual review. |
| **Multilingual / EL Coordinator** | Evaluates whether district-issued translation tools meet newcomer needs; issues targeted, time-bound written translation exceptions across classes and school transitions when district tools are insufficient. |
| **Building Principal / Assistant Principal** | Ensures zero-stigma SIS flagging, sealed substitute lists, and testing/trip handoffs; enforces the "never confiscate a medical device" hard rule; oversees lockout/lockdown/evacuation readiness and portable pouch unlockers. |
| **Teachers, Substitutes, Coaches & Bus Drivers** | Honor discreet passes without questioning diagnoses; allow prompt health-office visits on medical alerts; keep student privacy intact; redirect recreational misuse calmly and notify the case manager/nurse rather than confiscating exempt medical devices. |

## Related Kit Resources

- [Medical & IEP Exception Request Form (Editable Template)](../templates/medical-iep-exception-form.md)
- [Medical & IEP Exception Workflow One-Pager (Printable PDF)](../printables/medical-iep-exception-workflow.pdf)
- [Policy Options & Templates](policy-options-and-templates.md)
- [Staff Enforcement Guide](staff-enforcement-guide.md)
- [Verified Federal Legal Sources](sources.md)
