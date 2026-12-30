#!/usr/bin/env node
/**
 * Static site and printables generator for the Phone-Free Schools Implementation Kit.
 * Run from the repository root: node tools/build-site.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const KIT_NAME = "Phone-Free Schools Implementation Kit";

const JOURNEY_STEPS = [
  { num: 1, label: "State Law" },
  { num: 2, label: "Policy & Storage" },
  { num: 3, label: "Exceptions" },
  { num: 4, label: "Family Rollout" },
  { num: 5, label: "Staff Routines" },
  { num: 6, label: "Equity Review" }
];

const JOURNEY_MAP = {
  "start-here.md": { steps: [1, 2, 3, 4, 5, 6], pill: "15-Minute Quick Start", tone: "sage" },
  "docs/index.md": { steps: [1, 2, 3, 4, 5, 6], pill: "All 6 Implementation Stages", tone: "primary" },
  "docs/state-law-tracker.md": { steps: [1], pill: "Stage 1: Legal Context", tone: "accent" },
  "docs/policy-options-and-templates.md": { steps: [1, 2], pill: "Stage 2: Policy & Storage", tone: "primary" },
  "templates/board-policy-template.md": { steps: [2], pill: "Default First Document", tone: "primary" },
  "docs/medical-iep-exception-workflows.md": { steps: [3], pill: "Stage 3: Medical & IEP Rights", tone: "sage" },
  "templates/medical-iep-exception-form.md": { steps: [3], pill: "Exception Request Form", tone: "sage" },
  "docs/family-communication-and-faq.md": { steps: [4], pill: "Stage 4: 90-Day Family Rollout", tone: "accent" },
  "templates/family-launch-letters.md": { steps: [4], pill: "Family Letters & FAQ Text", tone: "accent" },
  "docs/sample-family-launch-letter.md": { steps: [4], pill: "Completed Sample (Fictional)", tone: "accent" },
  "docs/staff-enforcement-guide.md": { steps: [5, 6], pill: "Stages 5 & 6: Staff & Equity", tone: "secondary" },
  "CUSTOMIZE.md": { steps: [1, 2, 3, 4], pill: "Customize & Launch", tone: "primary" }
};

const CORE_EDITABLE_MAP = {
  "templates/board-policy-template.md": { slug: "board-policy-template", isDefault: true },
  "templates/family-launch-letters.md": { slug: "family-launch-letters" },
  "templates/medical-iep-exception-form.md": { slug: "medical-iep-exception-form" },
  "docs/policy-options-and-templates.md": { slug: "policy-options-and-templates" },
  "docs/family-communication-and-faq.md": { slug: "family-communication-and-faq" },
  "docs/medical-iep-exception-workflows.md": { slug: "medical-iep-exception-workflows" },
  "docs/staff-enforcement-guide.md": { slug: "staff-enforcement-guide" }
};

const FRIENDLY_PLACEHOLDER_MAP = {
  "District name": "[Your district name]",
  "School name": "[Your school name]",
  "Policy Number": "[Your policy number]",
  "Regulation Number": "[Your regulation number]",
  "Adoption date": "[Board adoption date]",
  "Board adoption date": "[Board adoption date]",
  "Effective date": "[Effective date]",
  "State statute / policy citation": "[Your state statute or policy citation]",
  "Storage method": "[Your campus storage method]",
  "Multilingual / EL Coordinator": "[Your multilingual or English learner coordinator]",
  "Main office phone": "[Your main office phone number]",
  "Main office email": "[Your main office email]",
  "Emergency notification system": "[Your emergency notification system]",
  "Family portal / SIS": "[Your family portal web address]",
  "Verification deadline": "[Your contact verification deadline]",
  "Health / 504 / IEP contact": "[Your health, 504, or IEP contact]",
  "Contact phone / email": "[Your contact phone or email]",
  "Pre-registration date": "[Your exception pre-registration deadline]",
  "Date, time, and school location": "[Your in-person session date, time, and school location]",
  "Date, time, and meeting link": "[Your virtual session date, time, and meeting link]",
  "Date and time": "[Your session date and time]",
  "Location / virtual link": "[Your session location or virtual link]",
  "District policy URL": "[Your district policy web address]",
  "Superintendent name": "[Your superintendent name]",
  "Principal / Administrator name": "[Your principal or administrator name]",
  "Grade bands / campuses": "[Your grade bands or campuses]",
  "Policy model": "[Your selected policy model]",
  "Policy hours": "[Your policy hours]",
  "First bell time": "[Your first bell time]",
  "30-day survey date": "[Your 30-day survey date]",
  "Local bus rule": "[Your local bus rule]",
  "Local smartwatch rule": "[Your local smartwatch rule]",
  "School year": "[Your school year]",
  "Parent/Guardian name": "[Parent or guardian name]",
  "Phone / Email": "[Contact phone or email]",
  "Language": "[Preferred home language]",
  "District 504 / Special Education / Student Services Director": "[Your district 504, special education, or student services director]",
  "Locked classroom bin / Main office sleeve": "[Your classroom bin or main office sleeve]",
  "End of period / Dismissal": "[End of period or dismissal]",
  "Administrator / Dean": "[Your administrator or dean]"
};

const WIDE_PAGES = new Set([
  "start-here.md",
  "docs/policy-options-and-templates.md",
  "docs/medical-iep-exception-workflows.md",
  "docs/staff-enforcement-guide.md",
  "docs/family-communication-and-faq.md",
  "docs/state-law-tracker.md",
  "docs/sources.md"
]);

const PRINTABLE_MAP = {
  "start-here.md": {
    base: "getting-started-checklist",
    label: "Getting Started Checklist (One-Page)",
    summary: "Print a one-page kickoff checklist for leadership teams covering the five steps from picking your first editable template to publishing and setting an annual review."
  },
  "docs/staff-enforcement-guide.md": {
    base: "staff-quick-reference-card",
    label: "Staff Quick Reference Card",
    summary: "Print or laminate a one-page classroom and substitute card with verbatim de-escalation scripts, the four-step restorative response ladder, chain-of-custody storage checklist, and medical/IEP exception reminder."
  },
  "docs/family-communication-and-faq.md": {
    base: "family-one-pager-faq",
    label: "Family One-Pager FAQ & Emergency Sheet",
    summary: "Print or share a refrigerator-ready one-page family guide covering daytime office reachability, official lockdown emergency alerts, medical/IEP exceptions, after-school logistics, smartwatches/earbuds, and device pickup."
  },
  "docs/medical-iep-exception-workflows.md": {
    base: "medical-iep-exception-workflow",
    label: "Medical & IEP Exception Workflow One-Pager",
    summary: "Print a one-page visual workflow for school nurses, IEP case managers, Section 504 coordinators, and principals covering IDEA, Section 504, ADA Title II, same-day interim passes, discreet verification, and emergency overrides."
  },
  "docs/policy-options-and-templates.md": {
    base: "bell-to-bell-vs-grade-banded-comparison",
    label: "Policy Model & Storage Decision Matrix",
    summary: "Print a one-page board and leadership briefing sheet comparing Bell-to-Bell, Instructional-Time-Only, and Grade-Banded models alongside five vendor-neutral campus storage options."
  }
};

const CALLOUT_ICONS = {
  "callout-note": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  "callout-warning": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  "callout-attribution": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Google Drive copies of the editable templates (data/google-drive-copies.json).
// Each entry maps a template slug to the native Google Doc or Sheet that backs its
// "Make a Google Docs copy" or "Make a Google Sheets copy" link.
const GOOGLE_DRIVE_COPIES = (() => {
  const file = path.join(ROOT, "data", "google-drive-copies.json");
  if (!fs.existsSync(file)) return { docs: {}, sheets: {} };
  return JSON.parse(fs.readFileSync(file, "utf8"));
})();

function googleDocsCopyButton(slug) {
  const entry = GOOGLE_DRIVE_COPIES.docs && GOOGLE_DRIVE_COPIES.docs[slug];
  if (!entry || !entry.id) return "";
  const href = "https://docs.google.com/document/d/" + entry.id + "/copy";
  return '<a class="btn btn-secondary" href="' + escapeAttr(href) + '" target="_blank" rel="noopener">Make a Google Docs copy</a>';
}

function appendGoogleSheetsCopyLinks(html, mdRelPath) {
  // On the Start Here page, add a "Make a Google Sheets copy" link after each
  // spreadsheet's Excel download link. Other pages keep their Excel links as they are.
  if (mdRelPath !== "start-here.md") return html;
  const sheets = GOOGLE_DRIVE_COPIES.sheets || {};
  return html.replace(/<a\s+href="([^"]*downloads\/excel\/([a-z0-9-]+)\.xlsx)"[^>]*>[\s\S]*?<\/a>/gi, (match, _href, slug) => {
    const entry = sheets[slug];
    if (!entry || !entry.id) return match;
    const href = "https://docs.google.com/spreadsheets/d/" + entry.id + "/copy";
    return match + ' | <a href="' + escapeAttr(href) + '" target="_blank" rel="noopener">Make a Google Sheets copy</a>';
  });
}

function appendGoogleDocsCopyLinks(html, mdRelPath) {
  // On the Start Here page, add a one-click Google Docs copy beside each mapped Word template.
  if (mdRelPath !== "start-here.md") return html;
  const docs = GOOGLE_DRIVE_COPIES.docs || {};
  let featured = false;
  let featuredLink = "";
  let featuredOffset = -1;
  const updated = html.replace(/<strong><a href="downloads\/word\/([a-z0-9-]+)\.docx">[^<]*<\/a><\/strong>|<a href="downloads\/word\/([a-z0-9-]+)\.docx">[^<]*<\/a>/gi, (match, boldSlug, plainSlug, offset) => {
    const slug = boldSlug || plainSlug;
    const entry = docs[slug];
    if (!entry || !entry.id) return match;
    const label = "Make a Google Docs copy of " + (entry.title || slug);
    const href = "https://docs.google.com/document/d/" + entry.id + "/copy";
    const common = ' href="' + escapeAttr(href) + '" target="_blank" rel="noopener" aria-label="' + escapeAttr(label) + '">Make a Google Docs copy</a>';
    if (!featured) {
      featured = true;
      featuredLink = '<a class="btn btn-secondary"' + common;
      featuredOffset = offset + match.length;
      return match;
    }
    return match + ' | <a' + common;
  });
  if (featuredLink) {
    const endOfItem = updated.indexOf("</li>", featuredOffset);
    if (endOfItem !== -1) {
      const insertAt = endOfItem + "</li>".length;
      return updated.slice(0, insertAt) + "<li>" + featuredLink + "</li>" + updated.slice(insertAt);
    }
    return updated.slice(0, featuredOffset) + " " + featuredLink + updated.slice(featuredOffset);
  }
  return updated;
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

function stripHtml(html) {
  return String(html)
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function slugify(text) {
  const base = stripHtml(text)
    .toLowerCase()
    .replace(/\{\{|\}\}/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "section";
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT, ...relPath.split("/")));
}

function relHref(fromHtmlPath, targetPath) {
  const fromDir = path.posix.dirname(fromHtmlPath);
  const rel = path.posix.relative(fromDir, targetPath);
  return rel || path.posix.basename(targetPath);
}

/* ============================================================================
 * PRINT-READY ONE-PAGER GENERATORS (printables/*.html)
 * ========================================================================== */

const PRINTABLE_BASE_CSS = `
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: letter portrait; margin: 0.35in; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 9.2pt;
      line-height: 1.28;
      color: #1E293B;
      background: #E8E2D8;
    }
    @media screen {
      body { min-height: 100vh; display: flex; justify-content: center; align-items: flex-start; padding: 20px 14px; }
      .page { width: 8.5in; min-height: 11in; background: #FFFFFF; padding: 0.35in; display: flex; flex-direction: column; box-shadow: 0 12px 32px rgba(30, 41, 59, 0.16); border-radius: 6px; }
    }
    @media screen and (max-width: 860px) {
      body { padding: 10px 8px; }
      .page { width: 100%; min-width: 0; min-height: 0; padding: 12px 10px; }
      .page .card-header, .page .card-footer { flex-direction: column; align-items: flex-start; }
      .page .tagline-box { width: 100%; }
      .page .grid-2, .page .grid-3 { grid-template-columns: minmax(0, 1fr); }
      .page .step-flow { grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); }
      .page .table-scroll { overflow-x: auto; }
      .page .table-scroll table.mini { min-width: 520px; }
      .page { overflow-wrap: anywhere; }
    }
    @media print {
      body { background: #FFFFFF; }
      .page { width: 100%; min-height: 10.25in; padding: 0; display: flex; flex-direction: column; }
      .skip-link { display: none !important; }
    }
    .skip-link {
      position: absolute;
      top: -120px;
      left: 12px;
      z-index: 100;
      background: #1E293B;
      color: #FFFFFF;
      padding: 6px 12px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 9pt;
      text-decoration: none;
    }
    .skip-link:focus { top: 10px; }
    :focus-visible { outline: 3px solid #B8432E; outline-offset: 2px; border-radius: 3px; }
    main#main-content:focus { outline: none; }
    .card-header {
      background: var(--accent, #1E293B);
      color: #FFFFFF;
      border-radius: 10px 10px 0 0;
      padding: 11px 15px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .badge {
      display: inline-block;
      background: #FAF8F5;
      color: var(--accent, #1E293B);
      font-size: 7.6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2px 8px;
      border-radius: 999px;
      margin-bottom: 4px;
    }
    h1 { font-size: 15.5pt; font-weight: 800; line-height: 1.12; color: #FFFFFF; }
    .meta { font-size: 8pt; color: #FFFFFF; margin-top: 3px; }
    .tagline-box {
      background: rgba(15, 23, 42, 0.28);
      border: 1.5px solid rgba(255,255,255,0.38);
      border-radius: 8px;
      padding: 7px 10px;
      width: 2.55in;
      flex-shrink: 0;
      font-size: 8.2pt;
      line-height: 1.25;
      color: #FFFFFF;
    }
    .stripe { height: 5px; background: var(--stripe, #B8432E); margin-bottom: 9px; border-radius: 0 0 4px 4px; }
    main { flex: 1; display: flex; flex-direction: column; gap: 7.5px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7px; }
    .panel {
      border: 1.3px solid #D6CFC4;
      border-top: 3.5px solid var(--panel-accent, var(--accent, #1E293B));
      border-radius: 7px;
      padding: 7.5px 9.5px;
      background: #FFFFFF;
    }
    .panel--sand { background: #FAF8F5; border-color: #D6CFC4; --panel-accent: #1E293B; }
    .panel--sage { background: #EFF7F4; border-color: #B8D9CE; --panel-accent: #2E6F5E; }
    .panel--terracotta { background: #FDF3F0; border-color: #ECC1B7; --panel-accent: #B8432E; }
    .panel-head {
      font-size: 8.7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--panel-accent, var(--accent, #1E293B));
      margin-bottom: 4.5px;
    }
    .panel--sage .panel-head { color: #235649; }
    .panel--terracotta .panel-head { color: #963422; }
    ul.list, ol.list { padding-left: 15px; display: flex; flex-direction: column; gap: 3px; font-size: 8.4pt; }
    p.body-sm { font-size: 8.4pt; margin-bottom: 4px; }
    p.body-sm:last-child { margin-bottom: 0; }
    table.mini { width: 100%; border-collapse: collapse; font-size: 8.1pt; }
    table.mini th, table.mini td { border: 1px solid #D6CFC4; padding: 3.2px 5px; text-align: left; vertical-align: top; }
    table.mini th { background: #F3EFE9; font-weight: 700; color: #1E293B; }
    .lvl-tag { display: inline-block; font-weight: 800; padding: 1px 5px; border-radius: 4px; font-size: 7.6pt; }
    .lvl-1 { background: #EFF7F4; color: #235649; border: 1px solid #2E6F5E; }
    .lvl-2 { background: #F1F4F8; color: #1E293B; border: 1px solid #334155; }
    .lvl-3 { background: #FDF3F0; color: #963422; border: 1px solid #B8432E; }
    .lvl-4 { background: #B8432E; color: #FFFFFF; }
    .step-flow { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
    .step-box { background: #FAF8F5; border: 1.2px solid #D6CFC4; border-top: 3px solid #2E6F5E; border-radius: 6px; padding: 5.5px 6px; font-size: 7.8pt; }
    .step-num { display: inline-block; background: #1E293B; color: #FFFFFF; font-weight: 800; font-size: 7.2pt; padding: 1px 5px; border-radius: 999px; margin-bottom: 3px; }
    .step-title { font-weight: 800; color: #1E293B; margin-bottom: 2px; font-size: 8pt; }
    .strip {
      border-radius: 7px;
      padding: 6.5px 9.5px;
      border: 1.3px solid #D6CFC4;
      background: #FAF8F5;
      font-size: 8.2pt;
      line-height: 1.35;
    }
    .card-footer {
      margin-top: auto;
      padding-top: 6px;
      border-top: 1.3px solid #D6CFC4;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      font-size: 7.4pt;
      color: #4B5563;
    }
`;

function generatePrintables() {
  const dir = path.join(ROOT, "printables");
  fs.mkdirSync(dir, { recursive: true });
  const generated = [];

  // 1. Staff Quick Reference Card
  const staffCardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Quick Reference Card | ${KIT_NAME}</title>
  <style>
    :root { --accent: #B8432E; --stripe: #1E293B; }
${PRINTABLE_BASE_CSS}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Classroom &amp; Substitute Desk Card</span>
        <h1>Staff Quick Reference: Calm Phone-Free Routines</h1>
        <div class="meta">[School name] | Storage Method: ___________________ | Main Office Ext.: ________ | Policy Hours: ________________</div>
      </div>
      <div class="tagline-box"><strong>Consistency Beats Intensity:</strong> Calm, neutral, 100% predictable routines end power struggles. <strong>Never</strong> physically grab a phone from a student's hand or pocket.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main id="main-content" tabindex="-1">
      <section class="panel panel--sand">
        <h2 class="panel-head">1. Verbatim Neutral De-Escalation Scripts (Flat, Calm Voice; Zero Lecturing)</h2>
        <div class="table-scroll" role="region" aria-label="Table: Verbatim Neutral De-Escalation Scripts" tabindex="0">
        <table class="mini">
          <thead>
            <tr><th scope="col" style="width:20%">Situation</th><th scope="col" style="width:52%">What to Say (Exact Script)</th><th scope="col" style="width:28%">What to Avoid</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>First Reminder</strong><br>(Private &amp; Quick)</td>
              <td><em>(Quiet voice near desk)</em> "Quick reminder, phones stay off and away during the school day. Please put it in your [Storage method] now. Thank you." <em>(Walk away immediately.)</em></td>
              <td>Calling out across the room, sighing, or hovering over the desk.</td>
            </tr>
            <tr>
              <td><strong>Second Reminder</strong><br>(Same Day / Period)</td>
              <td>"I see the phone is still out. Our school routine is that it goes into [Locked bin / Office sleeve] until [End of period / Dismissal]. Please power it off and place it in the sleeve here."</td>
              <td>Reaching for the phone, negotiating ("finish one text"), or lecturing.</td>
            </tr>
            <tr>
              <td><strong>Refusal or Escalation</strong></td>
              <td>"I'm not going to argue or take anything from your hands. You have two choices: place the phone in the sleeve and stay in class, or step into the hall to talk with [Admin/Dean]. Take 10 seconds to decide." <em>(If refusal continues, call office quietly and resume teaching.)</em></td>
              <td>Raising volume, blocking the doorway, threatening suspension, or engaging peers.</td>
            </tr>
            <tr>
              <td><strong>Hallway / Cafeteria Transition</strong></td>
              <td>"Hey [Name], friendly reminder, devices stay off and away until dismissal. Let's tuck that away right now. Thanks!" <em>(If Authorized Pass shown:)</em> "Got it, thank you." <em>(Move on.)</em></td>
              <td>Asking why a student has a pass or taking a loose phone in a crowd.</td>
            </tr>
          </tbody>
        </table>
        </div>
      </section>

      <section class="panel">
        <h2 class="panel-head">2. Graduated, Restorative-Aligned Response Ladder (Kit Default, Confirm Locally)</h2>
        <div class="table-scroll" role="region" aria-label="Table: Graduated, Restorative-Aligned Response Ladder" tabindex="0">
        <table class="mini">
          <thead>
            <tr><th scope="col" style="width:14%">Level</th><th scope="col" style="width:24%">Trigger</th><th scope="col" style="width:32%">Storage &amp; Action</th><th scope="col" style="width:30%">Restorative / Family Step</th></tr>
          </thead>
          <tbody>
            <tr><td><span class="lvl-tag lvl-1">Level 1</span></td><td>1st occurrence</td><td>Private verbal reminder; student powers off and stores device immediately.</td><td>Zero class time lost; brief positive acknowledgment.</td></tr>
            <tr><td><span class="lvl-tag lvl-2">Level 2</span></td><td>2nd occurrence / repeat same day</td><td>Student places powered-off device in labeled sleeve; locked in main office until dismissal.</td><td>2-minute reflection slip at dismissal pickup; courtesy family notice.</td></tr>
            <tr><td><span class="lvl-tag lvl-3">Level 3</span></td><td>3rd occurrence</td><td>Locked in main office; released to parent/guardian or pre-authorized adult (flexible hours).</td><td>Calm administrator/counselor call to partner on daily habits.</td></tr>
            <tr><td><span class="lvl-tag lvl-4">Level 4</span></td><td>4th+ or persistent refusal</td><td>Structured 10-day morning office check-in with clear earn-back goal.</td><td>Collaborative family/counselor support plan; avoid suspension as first response.</td></tr>
          </tbody>
        </table>
        </div>
      </section>

      <div class="grid-2">
        <section class="panel panel--sage">
          <h2 class="panel-head">3. Medical, IEP &amp; 504 Exception Hard Rules</h2>
          <ul class="list">
            <li><strong>Check discreetly first:</strong> Review your confidential SIS flag (<code>AD-1</code>) or sealed substitute list (permission only, never diagnosis).</li>
            <li><strong>Zero stigma, zero outing:</strong> Medical devices may stay on with Bluetooth/alerts; never ask a student to explain a diagnosis or IEP in front of peers.</li>
            <li><strong>NEVER confiscate a medical device:</strong> Allow prompt nurse visits on alerts; redirect recreational misuse privately and notify nurse/case manager.</li>
          </ul>
        </section>

        <section class="panel panel--terracotta">
          <h2 class="panel-head">4. Chain-of-Custody &amp; Substitute Quick Routine</h2>
          <ul class="list">
            <li><strong>Zero physical grabs:</strong> Student powers off device and places it in a padded labeled sleeve.</li>
            <li><strong>Condition check:</strong> Note any pre-existing screen crack with student present; lock in main-office cabinet; require signed pickup receipt.</li>
            <li><strong>Substitute 15-sec start:</strong> "Just like every day at [School name], please confirm phones, smartwatches, and earbuds are off and stored." Give 1 reminder; call office on refusal.</li>
          </ul>
        </section>
      </div>

      <section class="strip">
        <strong>Adult Modeling Norm:</strong> Staff keep personal phones silenced and out of sight during instruction and duty. When checking a school emergency alert or office message in view of students, narrate briefly ("Checking a message from the main office") so expectations feel fair and transparent.
      </section>
    </main>

    <footer class="card-footer">
      <span>Phone-Free Schools Implementation Kit | docs/staff-enforcement-guide.html</span>
      <span>CC BY 4.0 | Place in every classroom &amp; substitute binder</span>
    </footer>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, "staff-quick-reference-card.html"), staffCardHtml, "utf8");
  generated.push("printables/staff-quick-reference-card.html");

  // 2. Family One-Pager FAQ & Emergency Communication Sheet
  const familyFaqHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Family One-Pager FAQ &amp; Emergency Sheet | ${KIT_NAME}</title>
  <style>
    :root { --accent: #1E293B; --stripe: #2E6F5E; }
${PRINTABLE_BASE_CSS}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Refrigerator-Ready Family Quick Guide</span>
        <h1>Phone-Free Schools: Family FAQ &amp; Emergency Guide</h1>
        <div class="meta">[District name] / [School name] | Effective: [Effective date] | Policy Hours: [Arrival bell to dismissal bell]</div>
      </div>
      <div class="tagline-box"><strong>Our Shared Goal:</strong> Give every student calm, focused classrooms, healthier social connection at lunch, and fast, reliable family communication.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main id="main-content" tabindex="-1">
      <section class="strip" style="background:#EFF7F4; border-color:#B8D9CE;">
        <strong>Keep These Contacts Handy (Post on Your Refrigerator):</strong><br>
        School Main Office (Daytime Messages): <strong>[Main office phone]</strong> | Health / 504 / IEP Contact: <strong>[Health / 504 / IEP contact]</strong><br>
        Official Emergency Alert System: <strong>[Emergency notification system]</strong> | Update Your Contacts At: <strong>[Family portal / SIS URL]</strong>
      </section>

      <div class="grid-2">
        <section class="panel panel--sand">
          <h2 class="panel-head">1. How do I reach my child during the day?</h2>
          <p class="body-sm">We know plans change. Call the school main office at <strong>[Main office phone]</strong> anytime for pickup changes, appointments, or family messages. Office staff will quickly deliver your message or bring your child to a private office phone to call you back. Students can also ask any teacher for a pass to use the office or nurse phone whenever needed.</p>
        </section>

        <section class="panel panel--terracotta">
          <h2 class="panel-head">2. What about school safety and lockdowns?</h2>
          <p class="body-sm">Wanting fast updates in an emergency is completely natural. <strong>[District name]</strong> sends verified alerts directly via <strong>[Emergency notification system]</strong> (SMS, voice, and email). Safety planners ask students to keep phones quiet during lockdowns so cell towers stay open for responders, quiet rooms stay quiet without ringing or screen light, and school roads stay clear for emergency vehicles.</p>
        </section>
      </div>

      <div class="grid-2">
        <section class="panel panel--sage">
          <h2 class="panel-head">3. What about medical needs, IEPs &amp; 504 plans?</h2>
          <p class="body-sm">Your child's health and learning supports come first. Federal disability protections (IDEA, Section 504, and ADA Title II) and district policy protect devices for medical monitoring (diabetes CGMs/insulin pumps with Bluetooth and alerts on, seizure or cardiac monitors, hearing-aid/cochlear-implant controls), IEP assistive technology, or approved translation. Contact <strong>[Health / 504 / IEP contact]</strong> for a private <strong>Authorized Device Pass</strong> (no diagnosis printed; never taken away).</p>
        </section>

        <section class="panel panel--sand">
          <h2 class="panel-head">4. What about sports, jobs, clubs &amp; buses?</h2>
          <p class="body-sm">We know families rely on phones for rides, practices, and jobs. Phone-free rules apply during <strong>[Policy hours]</strong>. Students may turn on and use phones right after dismissal for sports, clubs, work, and pickup plans. On school buses, students follow <strong>[Local bus rule, e.g., silent use with headphones on secondary buses; zero filming or speaker audio]</strong>.</p>
        </section>
      </div>

      <div class="grid-2">
        <section class="panel">
          <h2 class="panel-head">5. What about smartwatches &amp; earbuds?</h2>
          <ul class="list">
            <li><strong>Phones:</strong> Turned off or silenced and stored in <strong>[Storage method]</strong> during restricted hours.</li>
            <li><strong>Smartwatches:</strong> <strong>[Stored with phones / OR / Worn strictly as a wristwatch in School Time mode with zero messaging or calling]</strong>.</li>
            <li><strong>Wireless earbuds &amp; personal tablets:</strong> Stored away during restricted hours unless documented in an IEP, 504 Plan, or IHP. Wired headphones work with school devices when teacher-directed.</li>
          </ul>
        </section>

        <section class="panel">
          <h2 class="panel-head">6. What if my child's phone is collected?</h2>
          <ul class="list">
            <li><strong>1st time:</strong> Quiet, private reminder to turn the phone off and store it (staff never grab phones).</li>
            <li><strong>2nd time:</strong> Student places phone in a labeled padded sleeve; locked safely in main office until dismissal + 2-minute check-in.</li>
            <li><strong>3rd time:</strong> Locked in office for parent/guardian or authorized adult pickup (flexible hours for working families).</li>
            <li><strong>Ongoing support:</strong> Warm family problem-solving conversation (not first-response suspension).</li>
          </ul>
        </section>
      </div>

      <section class="panel panel--sage">
        <h2 class="panel-head">Three Simple Ways Families Can Help Make Launch Smooth</h2>
        <div class="grid-3">
          <div style="font-size:8.3pt;"><strong>1. Confirm Alert Contacts:</strong> Log in to <strong>[Family portal / SIS]</strong> today so SMS, voice, and email safety alerts reach you right away.</div>
          <div style="font-size:8.3pt;"><strong>2. Set Afternoon Plans Early:</strong> Confirm pickup, bus, and practice schedules before school so students feel relaxed without midday texting.</div>
          <div style="font-size:8.3pt;"><strong>3. Register Exceptions Early:</strong> Contact <strong>[Health / 504 / IEP contact]</strong> before day one (or anytime a need arises) so passes are ready quietly.</div>
        </div>
      </section>
    </main>

    <footer class="card-footer">
      <span>Phone-Free Schools Implementation Kit | docs/family-communication-and-faq.html</span>
      <span>CC BY 4.0 | Translate into top district home languages</span>
    </footer>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, "family-one-pager-faq.html"), familyFaqHtml, "utf8");
  generated.push("printables/family-one-pager-faq.html");

  // 3. Medical & IEP Exception Workflow One-Pager
  const medicalWorkflowHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Medical &amp; IEP Exception Workflow One-Pager | ${KIT_NAME}</title>
  <style>
    :root { --accent: #2E6F5E; --stripe: #1E293B; }
${PRINTABLE_BASE_CSS}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Nurses, IEP/504 Leads &amp; Principals</span>
        <h1>Medical, IEP, Section 504 &amp; Translation Exception Workflow</h1>
        <div class="meta">[District name] | Federal Authorities: IDEA (34 CFR 300.5), Section 504 (34 CFR 104.33), ADA Title II (28 CFR Part 35)</div>
      </div>
      <div class="tagline-box"><strong>Core Compliance Rule:</strong> Federal disability protections require following IEPs/504 plans and modifying phone rules as needed. <strong>Never</strong> delay acute medical access or confiscate a medical device.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main id="main-content" tabindex="-1">
      <section class="panel panel--sand">
        <h2 class="panel-head">1. Six-Step Operational Exception Workflow</h2>
        <div class="step-flow">
          <div class="step-box">
            <span class="step-num">Step 1</span>
            <div class="step-title">Trigger / Audit</div>
            Pre-year IEP/504/IHP audit (Day -30), family request, or nurse referral.
          </div>
          <div class="step-box" style="border-top-color:#B8432E;">
            <span class="step-num" style="background:#B8432E;">Step 2</span>
            <div class="step-title">Urgent Triage</div>
            Acute medical need (CGM, seizure, cardiac)? Issue <strong>same-day interim pass</strong> immediately.
          </div>
          <div class="step-box">
            <span class="step-num">Step 3</span>
            <div class="step-title">Team Review</div>
            IEP, 504, Nurse, or ML team documents device, alerts, connectivity, backups &amp; settings (5 to 10 days).
          </div>
          <div class="step-box">
            <span class="step-num">Step 4</span>
            <div class="step-title">Discreet ID</div>
            Issue neutral <strong>Authorized Device Pass</strong> + SIS code <code>AD-1</code>. Zero diagnosis printed.
          </div>
          <div class="step-box">
            <span class="step-num">Step 5</span>
            <div class="step-title">Staff Notice</div>
            Notify teachers (SIS), subs (sealed sheet), coaches &amp; bus drivers with permission only.
          </div>
          <div class="step-box">
            <span class="step-num">Step 6</span>
            <div class="step-title">Annual Renewal</div>
            Roll over plans pre-year and hand off during elementary-middle-high transitions.
          </div>
        </div>
      </section>

      <section class="panel">
        <h2 class="panel-head">2. Legal Foundations, Telemetry Mechanics &amp; Qualifying Categories</h2>
        <div class="table-scroll" role="region" aria-label="Table: Legal Foundations, Telemetry Mechanics &amp; Qualifying Categories" tabindex="0">
        <table class="mini">
          <thead>
            <tr><th scope="col" style="width:20%">Authority / Category</th><th scope="col" style="width:19%">Citation / Basis</th><th scope="col" style="width:39%">Common K-12 Devices &amp; Everyday Needs</th><th scope="col" style="width:22%">Lead Owner</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>IDEA Assistive Technology</strong></td><td>34 CFR 300.5; ED Jan 2024 AT Guidance</td><td>AAC communication apps, speech-to-text, magnification, Bluetooth hearing-aid/cochlear-implant controls, executive-function tools across classes, lunch &amp; transitions.</td><td>IEP Case Manager / Special Ed Lead</td></tr>
            <tr><td><strong>Section 504 &amp; IHP Medical</strong></td><td>34 CFR 104.33; OCR Disability FAQ</td><td>CGMs &amp; insulin pumps (powered on, Bluetooth/Wi-Fi for follower apps, audible/vibrating alerts, nurse pass), seizure/cardiac relay wearables, sensory/anxiety plans.</td><td>School Nurse &amp; Section 504 Coordinator</td></tr>
            <tr><td><strong>ADA Title II Modification</strong></td><td>28 CFR Part 35</td><td>Reasonable modification of lockable-pouch, locker, powered-off, field-trip, athletics, or documented testing rules so disability access stays uninterrupted.</td><td>504 / ADA Coordinator &amp; Principal</td></tr>
            <tr><td><strong>ML/EL Translation</strong></td><td>State statute / written local rule</td><td>Targeted written translation/interpretation exception across classes and transitions when district-issued tools cannot meet an immediate need.</td><td>Multilingual / EL Coordinator</td></tr>
          </tbody>
        </table>
        </div>
      </section>

      <div class="grid-2">
        <section class="panel panel--sage">
          <h2 class="panel-head">3. Privacy, Settings &amp; Continuity Safeguards</h2>
          <ul class="list">
            <li><strong>Permission only, never diagnosis:</strong> Neutral passes and sealed sub/coach/bus sheets state the operational rule (e.g., "May keep phone on with alerts; allow nurse pass"), never a diagnosis unless needed for emergency health response.</li>
            <li><strong>All settings &amp; testing days:</strong> Exceptions travel across classes, lunch, buses, field trips, athletics, and testing (following documented assessment procedures, e.g., face-down on proctor desk within Bluetooth range).</li>
            <li><strong>Dead battery, lost, or broken device:</strong> Document safe charging, health-office backup receiver/meter, or loaner AT device and notify parents promptly.</li>
          </ul>
        </section>

        <section class="panel panel--terracotta">
          <h2 class="panel-head">4. Misuse, Disputed Denials &amp; Emergencies</h2>
          <ul class="list">
            <li><strong>NEVER confiscate a medical device:</strong> Redirect recreational misuse privately; if persistent, escort student <em>with</em> device to nurse/admin and partner with family on Focus/app limits.</li>
            <li><strong>Disputed denials:</strong> Provide written reason + IEP/504 review or appeal path; keep an interim medical pass active during review for acute health needs.</li>
            <li><strong>Lockouts, lockdowns, evacuations &amp; drills:</strong> Life safety first (never delay exit for stored phones). Keep medical devices on student/desk, carry portable pouch unlockers, and bring health-office go-bag backups.</li>
          </ul>
        </section>
      </div>

      <section class="strip">
        <strong>Pre-Year Verification Contacts:</strong> School Nurse: ________________________ | Section 504 Coordinator: ________________________ | Special Education / IEP Lead: ________________________ | ML/EL Coordinator: ________________________
      </section>
    </main>

    <footer class="card-footer">
      <span>Phone-Free Schools Implementation Kit | docs/medical-iep-exception-workflows.html</span>
      <span>CC BY 4.0 | Not legal advice; confirm with counsel</span>
    </footer>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, "medical-iep-exception-workflow.html"), medicalWorkflowHtml, "utf8");
  generated.push("printables/medical-iep-exception-workflow.html");

  // 4. Bell-to-Bell vs. Grade-Banded Decision Matrix
  const decisionMatrixHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Policy Model &amp; Storage Decision Matrix | ${KIT_NAME}</title>
  <style>
    :root { --accent: #334155; --stripe: #B8432E; }
${PRINTABLE_BASE_CSS}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Board &amp; Leadership Study Session Matrix</span>
        <h1>Bell-to-Bell vs. Grade-Banded Policy &amp; Storage Matrix</h1>
        <div class="meta">[District name] | Verify state statute first (docs/state-law-tracker.html) | Strictly Vendor-Neutral</div>
      </div>
      <div class="tagline-box"><strong>National Context (Dec 2026):</strong> 44 states + D.C. + PR have enacted phone laws; 77% of U.S. adults back in-class bans and 48% vs. 43% back all-day bans (Pew, July 2026).</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main id="main-content" tabindex="-1">
      <section class="panel">
        <h2 class="panel-head">1. Policy Model Comparison (Covering Phones, Smartwatches, Earbuds &amp; Personal Tablets)</h2>
        <div class="table-scroll" role="region" aria-label="Table: Policy Model Comparison" tabindex="0">
        <table class="mini">
          <thead>
            <tr><th scope="col" style="width:17%">Factor</th><th scope="col" style="width:28%">Bell-to-Bell ("Away for the Day")</th><th scope="col" style="width:27%">Instructional-Time-Only</th><th scope="col" style="width:28%">Grade-Banded (K-5 / 6-8 / 9-12)</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Core Rule</strong></td><td>Off and stored from arrival bell to dismissal bell (including hallways, lunch, recess).</td><td>Off and away during class periods; permitted during passing periods and lunch.</td><td>K-5 and 6-8 follow Bell-to-Bell; 9-12 follows Bell-to-Bell or Instructional-Time (where state law allows).</td></tr>
            <tr><td><strong>Staff Consistency</strong></td><td><strong>Highest:</strong> One clear schoolwide rule with zero start/end-of-class debate.</td><td><strong>Lower:</strong> Teachers re-collect or re-prompt phones 6 to 8 times per day.</td><td><strong>High per building:</strong> Clear campus norms tailored to student maturity.</td></tr>
            <tr><td><strong>Social Climate</strong></td><td>Eliminates lunch drama, hallway filming, and class-transition "notification bleed."</td><td>Protects direct instruction if enforced, but lunch/hall conflicts spill into class.</td><td>Full protection for K-8 while phasing structured autonomy for 9-12.</td></tr>
            <tr><td><strong>Family Buy-In</strong></td><td>Needs strong 90-day rollout explaining office messaging and lockdown alerts.</td><td>Easier initial adoption at high schools; higher day-to-day teacher fatigue.</td><td>Often easiest governance compromise in flexible-statute or local-control states.</td></tr>
          </tbody>
        </table>
        </div>
      </section>

      <section class="panel panel--sand">
        <h2 class="panel-head">2. Vendor-Neutral Storage Options Comparison (Evaluate Locally Without Brand Endorsement)</h2>
        <div class="table-scroll" role="region" aria-label="Table: Vendor-Neutral Storage Options Comparison" tabindex="0">
        <table class="mini">
          <thead>
            <tr><th scope="col" style="width:18%">Storage Option</th><th scope="col" style="width:28%">Strengths</th><th scope="col" style="width:28%">Risks &amp; Tradeoffs</th><th scope="col" style="width:26%">Primary Cost Drivers</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Lockable Pouches</strong></td><td>Student keeps possession (low district liability); strong bell-to-bell visual cue without lockers.</td><td>Attrition/tampering; exit bottlenecks if too few unlock bases; needs portable medical/emergency unlockers.</td><td>Per-student pouches, 10% to 20% annual replacement, exit unlocking stations.</td></tr>
            <tr><td><strong>Classroom Caddies / Bins</strong></td><td>Low upfront cost; instant teacher visual check per period; keeps devices inside classroom.</td><td>Mostly Instructional-Time-Only; start/end-of-period crowding; potential grab/mix-up; teacher custody load.</td><td>Low one-time pocket/bin purchase per classroom + numbering labels.</td></tr>
            <tr><td><strong>Student Lockers</strong></td><td>Zero new equipment cost where functional lockers exist; clean bell-to-bell; zero teacher liability.</td><td>Many campuses lack lockers or working locks; hallway locker checks between classes need clear norms.</td><td>Minimal lock maintenance (prohibitive only if buying new lockers).</td></tr>
            <tr><td><strong>Backpack / Off-and-Away</strong></td><td>Zero hardware cost; zero arrival/dismissal queues; zero district custody unless collected.</td><td>Highest hidden-use temptation; fails quickly unless 100% of adults enforce consistently.</td><td>Zero hardware cost; invest in PD, signage, and main-office locked cabinet.</td></tr>
            <tr><td><strong>Check-In Stations / Lockboxes</strong></td><td>Complete removal from classrooms and restrooms; strong for small schools or Level 4 plans.</td><td>High arrival/dismissal staffing; higher custody/damage liability; slow queues above ~500 students.</td><td>Lockable cabinets/mini-lockers, ID tags, and daily arrival/dismissal staff time.</td></tr>
          </tbody>
        </table>
        </div>
      </section>

      <div class="grid-2">
        <section class="panel panel--sage">
          <h2 class="panel-head">3. Non-Negotiable Policy Guardrails</h2>
          <ul class="list">
            <li><strong>Close loopholes early:</strong> Define phones, smartwatches, wireless earbuds, and personal tablets explicitly; confirm working classroom wall clocks.</li>
            <li><strong>Protect civil rights:</strong> Explicitly exempt IDEA (<code>34 CFR 300.5</code>), Section 504 (<code>34 CFR 104.33</code>), ADA Title II (<code>28 CFR Part 35</code>), IHPs, and EL translation.</li>
            <li><strong>Avoid exclusionary first responses:</strong> Pair board policy with a restorative response ladder and semester equity reviews.</li>
          </ul>
        </section>

        <section class="panel panel--terracotta">
          <h2 class="panel-head">4. Four Decisions for the Board Study Session</h2>
          <ol class="list">
            <li>Does our state statute require Bell-to-Bell or allow Grade-Banded flexibility? (Check state grant funding too.)</li>
            <li>Which storage method matches each campus's lockers, layout, staffing, and budget?</li>
            <li>What exact rule governs smartwatches, wireless earbuds, school buses, and after-school dismissal?</li>
            <li>Are we committed to a 90-day family rollout and 30-day post-launch equity review?</li>
          </ol>
        </section>
      </div>
    </main>

    <footer class="card-footer">
      <span>Phone-Free Schools Implementation Kit | docs/policy-options-and-templates.html</span>
      <span>CC BY 4.0 | Strictly vendor-neutral &amp; district-neutral</span>
    </footer>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, "bell-to-bell-vs-grade-banded-comparison.html"), decisionMatrixHtml, "utf8");
  generated.push("printables/bell-to-bell-vs-grade-banded-comparison.html");

  // 5. One-Page Getting Started Checklist
  const gettingStartedHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Getting Started Checklist | ${KIT_NAME}</title>
  <style>
    :root { --accent: #2E6F5E; --stripe: #1E293B; }
${PRINTABLE_BASE_CSS}
    .check-steps { display: flex; flex-direction: column; gap: 7px; }
    .check-step {
      display: grid;
      grid-template-columns: 0.95in 1fr;
      gap: 10px;
      align-items: start;
      border: 1.3px solid #D6CFC4;
      border-left: 4.5px solid var(--step-accent, #1E293B);
      border-radius: 7px;
      padding: 7.5px 10px;
      background: #FFFFFF;
    }
    .check-step--sage { background: #EFF7F4; border-color: #B8D9CE; --step-accent: #2E6F5E; }
    .check-step--sand { background: #FAF8F5; border-color: #D6CFC4; --step-accent: #1E293B; }
    .check-step--terracotta { background: #FDF3F0; border-color: #ECC1B7; --step-accent: #B8432E; }
    .check-badge {
      display: inline-block;
      background: var(--step-accent, #1E293B);
      color: #FFFFFF;
      font-size: 7.8pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 3px 7px;
      border-radius: 5px;
      text-align: center;
    }
    .check-time { font-size: 7.3pt; color: #4B5563; font-weight: 700; margin-top: 3px; text-align: center; }
    .check-title { font-size: 9.4pt; font-weight: 800; color: #1E293B; margin-bottom: 3px; }
    .check-items { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 2.5px; font-size: 8.3pt; }
    .check-items li::before { content: "[ ] "; font-weight: 800; color: var(--step-accent, #1E293B); }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">15-Minute District Launch Sheet</span>
        <h1>Getting Started Checklist: Phone-Free Schools Kit</h1>
        <div class="meta">No GitHub or coding tools required | Editable Word (.docx), Google Docs, PDF &amp; Excel (.xlsx) downloads</div>
      </div>
      <div class="tagline-box"><strong>Start Simple:</strong> Pick one editable template today, fill in the <strong>[Your ...]</strong> blanks, check your state's rules, and share with your leadership team.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main id="main-content" tabindex="-1">
      <div class="check-steps">
        <section class="check-step check-step--sage">
          <div>
            <div class="check-badge">Step 1</div>
            <div class="check-time">5 minutes</div>
          </div>
          <div>
            <h2 class="check-title">Pick Your First Document</h2>
            <ul class="check-items">
              <li><strong>Recommended default first document:</strong> Download the <strong>Board Policy Template</strong> (<code>board-policy-template.docx</code>) to give your board and legal counsel a clean starting draft.</li>
              <li>Or grab all 7 editable Word templates in one click via the <strong>Starter Word Kit (.zip)</strong> on <strong>Start Here in 15 Minutes</strong>.</li>
              <li>Need to see what a finished file looks like first? Review the fictional <strong>Oak Ridge Public Schools Sample Launch Letters</strong>.</li>
            </ul>
          </div>
        </section>

        <section class="check-step check-step--sand">
          <div>
            <div class="check-badge">Step 2</div>
            <div class="check-time">10 minutes</div>
          </div>
          <div>
            <h2 class="check-title">Download and Edit (Microsoft Word or Google Docs)</h2>
            <ul class="check-items">
              <li>Open the <code>.docx</code> file directly in Microsoft Word, <strong>or</strong> upload it to Google Drive, right-click it, and select <strong>Open with Google Docs</strong>.</li>
              <li>Replace every highlighted blank like <strong>[Your district name]</strong>, <strong>[Effective date]</strong>, <strong>[Your campus storage method]</strong>, and <strong>[Your main office phone number]</strong>.</li>
              <li>Download the Excel spreadsheets (<strong>90-Day Rollout Checklist</strong> and <strong>Enforcement &amp; Equity Log</strong>) in <code>.xlsx</code> format to track tasks and equity.</li>
            </ul>
          </div>
        </section>

        <section class="check-step check-step--terracotta">
          <div>
            <div class="check-badge">Step 3</div>
            <div class="check-time">15 minutes</div>
          </div>
          <div>
            <h2 class="check-title">Check Your State's Reference Page</h2>
            <ul class="check-items">
              <li>Look up your jurisdiction in the <strong>50-State (+ D.C. &amp; Puerto Rico) Law Tracker</strong> (online or in <code>state-law-tracker.xlsx</code>).</li>
              <li>Confirm whether your state requires Bell-to-Bell rules, allows Grade-Banded models, or offers storage grant funding.</li>
              <li>Verify current bill text, effective school year, and state department of education model rules directly at your state DOE website.</li>
            </ul>
          </div>
        </section>

        <section class="check-step check-step--sand">
          <div>
            <div class="check-badge">Step 4</div>
            <div class="check-time">Pre-Adoption</div>
          </div>
          <div>
            <h2 class="check-title">Review with Stakeholders and Legal Counsel</h2>
            <ul class="check-items">
              <li>Share the draft policy with <strong>district legal counsel</strong> to confirm state statutory compliance and collective bargaining alignment.</li>
              <li>Meet with <strong>school nurses, Section 504 coordinators, IEP leads, and multilingual leads</strong> to verify IDEA, Section 504, ADA Title II, and discreet pass workflows.</li>
              <li>Host family and student listening sessions (with interpretation) focused on daytime office messaging and official emergency alerts.</li>
            </ul>
          </div>
        </section>

        <section class="check-step check-step--sage">
          <div>
            <div class="check-badge">Step 5</div>
            <div class="check-time">Launch + Annual</div>
          </div>
          <div>
            <h2 class="check-title">Publish, Train Staff, and Set an Annual Review</h2>
            <ul class="check-items">
              <li>Send translated 60-day and 14-day family letters plus the one-page <strong>Family FAQ</strong>; place the <strong>Staff Quick Reference Card</strong> in every classroom and substitute binder.</li>
              <li>Run a 30-day post-launch check-in pairing family/staff/student feedback with anonymized <strong>Enforcement &amp; Equity Log</strong> reviews.</li>
              <li>Place an <strong>annual board review date</strong> on your governance calendar to adjust routines based on semester data.</li>
            </ul>
          </div>
        </section>
      </div>

      <section class="strip">
        <strong>District Kickoff Notes:</strong> Target Launch Date: ___________________ | Policy Lead: ________________________ | Nurse/504/IEP Lead: ________________________ | Legal Counsel Review Date: ___________________
      </section>
    </main>

    <footer class="card-footer">
      <span>Phone-Free Schools Implementation Kit | start-here.html</span>
      <span>CC BY 4.0 | Strictly vendor-neutral &amp; district-neutral | Not legal advice</span>
    </footer>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, "getting-started-checklist.html"), gettingStartedHtml, "utf8");
  generated.push("printables/getting-started-checklist.html");

  return generated;
}

/* ============================================================================
 * NAVIGATION, BREADCRUMBS, AND MARKDOWN -> HTML RENDERER
 * ========================================================================== */

function listMarkdownFiles() {
  const rootDocs = ["start-here.md", "README.md", "CUSTOMIZE.md", "CONTRIBUTING.md", "AGENTS.md", "CHANGELOG.md", "LICENSE-CONTENT.md"];
  const found = [];
  for (const name of rootDocs) {
    if (!fileExists(name)) {
      throw new Error(`Required Markdown file missing: ${name}`);
    }
    found.push(name);
  }

  function walk(dirRel) {
    const abs = path.join(ROOT, ...dirRel.split("/"));
    if (!fs.existsSync(abs)) return;
    const entries = fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const childRel = `${dirRel}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(childRel);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        found.push(childRel);
      }
    }
  }

  walk("docs");
  walk("templates");
  if (fileExists("tools/README.md")) {
    found.push("tools/README.md");
  }
  return found;
}

function buildNavGroups() {
  return [
    {
      title: "Start here",
      tone: "primary",
      items: [
        { label: "Home", href: "index.html" },
        { label: "Start here in 15 minutes", href: "start-here.html" },
        { label: "Completed sample letter", href: "docs/sample-family-launch-letter.html" },
        { label: "About this kit", href: "README.html" },
        { label: "Documentation hub", href: "docs/index.html" },
        { label: "Customize this kit", href: "CUSTOMIZE.html" },
        { label: "Use with AI assistants", href: "docs/using-with-ai-tools.html" }
      ]
    },
    {
      title: "Policy & state laws",
      tone: "accent",
      items: [
        { label: "Policy options & templates", href: "docs/policy-options-and-templates.html" },
        { label: "50-state law tracker", href: "docs/state-law-tracker.html" },
        { label: "Board policy template", href: "templates/board-policy-template.html" }
      ]
    },
    {
      title: "Exceptions & equity",
      tone: "sage",
      items: [
        { label: "Medical & IEP workflows", href: "docs/medical-iep-exception-workflows.html" },
        { label: "Exception request form", href: "templates/medical-iep-exception-form.html" }
      ]
    },
    {
      title: "Staff & families",
      tone: "secondary",
      items: [
        { label: "Staff enforcement guide", href: "docs/staff-enforcement-guide.html" },
        { label: "Family communication & FAQ", href: "docs/family-communication-and-faq.html" },
        { label: "Family launch letters", href: "templates/family-launch-letters.html" }
      ]
    },
    {
      title: "Sources & project",
      tone: "neutral",
      items: [
        { label: "Sources and attribution", href: "docs/sources.html" },
        { label: "Contributing", href: "CONTRIBUTING.html" },
        { label: "Changelog", href: "CHANGELOG.html" },
        { label: "Content license", href: "LICENSE-CONTENT.html" }
      ]
    }
  ];
}

function buildPagerOrder() {
  return [
    { href: "start-here.html", label: "Start here in 15 minutes" },
    { href: "README.html", label: "About this kit" },
    { href: "docs/index.html", label: "Documentation hub" },
    { href: "docs/state-law-tracker.html", label: "50-state law tracker" },
    { href: "docs/policy-options-and-templates.html", label: "Policy options and templates" },
    { href: "templates/board-policy-template.html", label: "Board policy template" },
    { href: "docs/medical-iep-exception-workflows.html", label: "Medical and IEP exception workflows" },
    { href: "templates/medical-iep-exception-form.html", label: "Medical and IEP exception form" },
    { href: "docs/staff-enforcement-guide.html", label: "Staff enforcement guide" },
    { href: "docs/family-communication-and-faq.html", label: "Family communication and FAQ" },
    { href: "templates/family-launch-letters.html", label: "Family launch letters" },
    { href: "docs/sample-family-launch-letter.html", label: "Completed sample family launch letter" },
    { href: "docs/using-with-ai-tools.html", label: "Use with AI assistants" },
    { href: "docs/sources.html", label: "Sources and attribution" },
    { href: "CUSTOMIZE.html", label: "Customize this kit" },
    { href: "CONTRIBUTING.html", label: "Contributing" },
    { href: "CHANGELOG.html", label: "Changelog" },
    { href: "LICENSE-CONTENT.html", label: "Content license" }
  ];
}

function findNavContext(navGroups, outHtmlPath) {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (item.href === outHtmlPath) {
        return { groupTitle: group.title, tone: group.tone, itemLabel: item.label };
      }
    }
  }
  return { groupTitle: "Documentation", tone: "neutral", itemLabel: null };
}

function renderNavHtml(navGroups, currentHtmlPath) {
  const parts = [];
  for (const group of navGroups) {
    parts.push(`<div class="nav-group nav-group--${group.tone}">`);
    parts.push(`<p class="nav-group-title">${escapeHtml(group.title)}</p>`);
    parts.push('<ul class="nav-list">');
    for (const item of group.items) {
      const href = relHref(currentHtmlPath, item.href);
      const current = item.href === currentHtmlPath ? ' aria-current="page"' : "";
      parts.push(`<li><a class="nav-link" href="${escapeAttr(href)}"${current}>${escapeHtml(item.label)}</a></li>`);
    }
    parts.push("</ul>");
    parts.push("</div>");
  }
  return parts.join("\n");
}

function renderJourneyBlock(mdRelPath, navCtx) {
  const journey = JOURNEY_MAP[mdRelPath];
  if (journey) {
    const activeSet = new Set(journey.steps);
    const activeLabels = journey.steps.map((n) => JOURNEY_STEPS[n - 1].label).join(", ");
    const ariaLabel = `${journey.pill}: Implementation stages ${activeLabels}`;
    const pillClass =
      journey.tone === "primary" ? "step-pill" : `step-pill step-pill--${journey.tone}`;
    const barClass =
      journey.tone === "accent"
        ? "journey-bar journey-bar--accent"
        : journey.tone === "sage"
          ? "journey-bar journey-bar--sage"
          : "journey-bar";

    const segments = JOURNEY_STEPS.map((s) => {
      let cls = "journey-seg";
      if (activeSet.has(s.num)) cls += " is-current";
      return `<span class="${cls}" title="${escapeAttr(s.label)}"></span>`;
    }).join("");

    return `<div class="journey-header">
  <div class="journey-meta">
    <span class="${pillClass}">${escapeHtml(journey.pill)}</span>
    <span class="journey-step-label">Focus: ${escapeHtml(activeLabels)}</span>
  </div>
  <div class="${barClass}" role="img" aria-label="${escapeAttr(ariaLabel)}">${segments}</div>
</div>`;
  }

  const toneMap = {
    secondary: "step-pill step-pill--secondary",
    accent: "step-pill step-pill--accent",
    sage: "step-pill step-pill--sage"
  };
  const pillToneClass = toneMap[navCtx.tone] || "step-pill step-pill--neutral";

  return `<div class="journey-header">
  <div class="journey-meta">
    <span class="${pillToneClass}">${escapeHtml(navCtx.groupTitle)}</span>
  </div>
</div>`;
}

function renderBreadcrumbs(currentHtmlPath, navCtx, pageTitlePlain) {
  const homeHref = relHref(currentHtmlPath, "index.html");
  const crumbs = [
    `<li><a href="${escapeAttr(homeHref)}">Home</a></li>`,
    `<li><span>${escapeHtml(navCtx.groupTitle)}</span></li>`,
    `<li aria-current="page"><span>${escapeHtml(navCtx.itemLabel || pageTitlePlain)}</span></li>`
  ];
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs.join("")}</ol></nav>`;
}

function renderPager(currentHtmlPath, pagerOrder) {
  const idx = pagerOrder.findIndex((p) => p.href === currentHtmlPath);
  if (idx === -1) return "";
  const prev = idx > 0 ? pagerOrder[idx - 1] : null;
  const next = idx < pagerOrder.length - 1 ? pagerOrder[idx + 1] : null;
  if (!prev && !next) return "";

  const prevHtml = prev
    ? `<a class="pager-link pager-link--prev" href="${escapeAttr(relHref(currentHtmlPath, prev.href))}"><span class="pager-dir">Previous</span><span class="pager-title">${escapeHtml(prev.label)}</span></a>`
    : "<div></div>";

  const nextHtml = next
    ? `<a class="pager-link pager-link--next" href="${escapeAttr(relHref(currentHtmlPath, next.href))}"><span class="pager-dir">Next</span><span class="pager-title">${escapeHtml(next.label)}</span></a>`
    : "<div></div>";

  return `<nav class="pager" aria-label="Page pagination">\n${prevHtml}\n${nextHtml}\n</nav>`;
}

function toFriendlyCopyText(rawMd) {
  let text = rawMd
    .replace(/\u2014/g, " - ")
    .replace(/\u2013/g, "-")
    .replace(/```mermaid[\s\S]*?```/g, "")
    .replace(/\{\{([A-Z0-9_]+)\}\}/g, (_m, key) => `[Your ${key.toLowerCase().replace(/_/g, " ")}]`)
    .replace(/`\[([^\[\]\n]+)\]`/g, (_m, inner) => FRIENDLY_PLACEHOLDER_MAP[inner.trim()] || `[${inner.trim()}]`)
    .replace(/(?<!\!)\[([^\[\]\n]{2,140})\](?!\()/g, (m, inner) => FRIENDLY_PLACEHOLDER_MAP[inner.trim()] || m)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text.replace(/<\/script/gi, "<\\/script");
}

function renderEditableActionBar(mdRelPath, currentHtmlPath, rawMd) {
  const info = CORE_EDITABLE_MAP[mdRelPath];
  if (!info) return "";
  const wordRel = `downloads/word/${info.slug}.docx`;
  const pdfRel = `downloads/pdf/${info.slug}.pdf`;
  const zipRel = "downloads/phone-free-schools-kit-starter-word-kit.zip";
  const wordHref = relHref(currentHtmlPath, wordRel);
  const pdfHref = relHref(currentHtmlPath, pdfRel);
  const zipHref = relHref(currentHtmlPath, zipRel);
  const badge = info.isDefault
    ? '<span class="action-bar-badge">Recommended first document</span>'
    : "";
  const copyText = toFriendlyCopyText(rawMd);

  return `<section class="action-bar" aria-label="Get an editable copy">
  <div class="action-bar-header">
    <h2 class="action-bar-title">Get an editable copy</h2>
    ${badge}
  </div>
  <p class="action-bar-sub">No GitHub account needed. Download a ready-to-edit Word file with plain-language <code>[Your ...]</code> blanks, save a clean PDF, or copy the text below.</p>
  <div class="action-bar-actions">
    <a class="btn btn-primary" href="${escapeAttr(wordHref)}" download>Download Word (.docx)</a>
    <a class="btn btn-secondary" href="${escapeAttr(pdfHref)}">Download PDF</a>
    ${googleDocsCopyButton(info.slug)}
    <button type="button" class="btn btn-secondary" data-copy-template>Copy text</button>
    <a class="btn btn-sage" href="${escapeAttr(zipHref)}" download>Starter Word Kit (.zip)</a>
  </div>
  <details class="gdocs-disclosure">
    <summary>Open in Google Docs</summary>
    <ol class="gdocs-steps">
      <li>Click <strong>Download Word (.docx)</strong> above.</li>
      <li>Upload the downloaded file to your <strong>Google Drive</strong>.</li>
      <li>Right-click the file in Google Drive and choose <strong>Open with &gt; Google Docs</strong> to create your own editable copy.</li>
    </ol>
  </details>
  <span class="sr-only" role="status" aria-live="polite" data-copy-status></span>
  <script type="text/plain" data-copy-source-text>${copyText}</script>
</section>`;
}

function renderPrintablePanel(mdRelPath, currentHtmlPath) {
  const info = PRINTABLE_MAP[mdRelPath];
  if (!info) return "";
  const pngRel = `printables/${info.base}.png`;
  const pdfRel = `printables/${info.base}.pdf`;
  const htmlRel = `printables/${info.base}.html`;
  const hasPng = fileExists(pngRel);
  const hasPdf = fileExists(pdfRel);
  const hasHtml = fileExists(htmlRel);
  if (!hasPng && !hasPdf && !hasHtml) return "";

  const thumb = hasPng
    ? `<a class="printable-card-thumb" href="${escapeAttr(relHref(currentHtmlPath, hasPdf ? pdfRel : htmlRel))}"><img src="${escapeAttr(relHref(currentHtmlPath, pngRel))}" alt="Preview of the print-ready ${escapeAttr(info.label)} (opens ${hasPdf ? "PDF" : "HTML"})" loading="lazy"></a>`
    : "";

  const actions = [];
  if (hasPdf) {
    actions.push(`<a class="btn btn-primary" href="${escapeAttr(relHref(currentHtmlPath, pdfRel))}">Download print-ready PDF</a>`);
  }
  if (hasHtml) {
    actions.push(`<a class="btn btn-secondary" href="${escapeAttr(relHref(currentHtmlPath, htmlRel))}">Open printable layout (HTML)</a>`);
  }

  return `<section class="printable-card-panel" aria-label="Print-ready ${escapeAttr(info.label)}">
  ${thumb}
  <div class="printable-card-info">
    <h2>Print-ready ${escapeHtml(info.label)}</h2>
    <p>${escapeHtml(info.summary)}</p>
    <div class="printable-card-actions">
      ${actions.join("\n      ")}
    </div>
  </div>
</section>`;
}

function renderPageToc(tocItems) {
  if (tocItems.length < 3) return "";
  const items = tocItems
    .map((item) => `<li><a class="page-toc-link" href="#${escapeAttr(item.id)}">${escapeHtml(item.text)}</a></li>`)
    .join("\n");
  return `<nav class="page-toc" aria-label="On this page">
  <h2 class="page-toc-title">On this page</h2>
  <ul class="page-toc-list">
    ${items}
  </ul>
</nav>`;
}

function classifyCallout(blockquoteInnerHtml) {
  const match = blockquoteInnerHtml.match(/^\s*<p>\s*<strong>([^<]+)<\/strong>/i);
  if (!match) return null;
  const lead = match[1].trim();
  if (/important|warning|caution|not legal advice|danger|alert|hard rule|privacy warning|privacy notice|never upload|verify with|completed sample|fictional/i.test(lead)) {
    return "callout-warning";
  }
  if (/attribution|copyright|independence|credit|vendor-neutrality|reference page|companion reference/i.test(lead)) {
    return "callout-attribution";
  }
  if (/^(?:note|summary|key|tip|why|reminder|standalone|kit default|privacy rule|recommended default|quick-start)\b/i.test(lead)) {
    return "callout-note";
  }
  return null;
}

function transformTextNodes(html, transformer) {
  const skipTags = new Set(["code", "pre", "script", "style", "a"]);
  const tagRegex = /(<\/?[a-zA-Z][^>]*>|<!--[\s\S]*?-->)/g;
  const parts = html.split(tagRegex);
  let skipDepth = 0;

  for (let i = 0; i < parts.length; i++) {
    const token = parts[i];
    if (!token) continue;
    if (token.startsWith("<")) {
      const openMatch = token.match(/^<([a-zA-Z0-9-]+)(?:\s|>|\/)/);
      const closeMatch = token.match(/^<\/([a-zA-Z0-9-]+)\s*>/);
      if (openMatch && !token.endsWith("/>")) {
        if (skipTags.has(openMatch[1].toLowerCase())) skipDepth++;
      } else if (closeMatch) {
        if (skipTags.has(closeMatch[1].toLowerCase()) && skipDepth > 0) skipDepth--;
      }
    } else if (skipDepth === 0) {
      parts[i] = transformer(token);
    }
  }
  return parts.join("");
}

function highlightPlaceholders(html) {
  return transformTextNodes(html, (text) =>
    text.replace(/\{\{[A-Z0-9_]+\}\}/g, (match) => `<mark class="ph">${match}</mark>`)
  );
}

function attachDiagramCaptions(html) {
  return html.replace(
    /(<figure class="diagram">[\s\S]*?<\/div>\s*)<\/figure>\s*<p>\s*(?:<em>\s*\(?(Diagram description:[\s\S]*?)\)?\s*<\/em>|<strong>\s*(Diagram description:)\s*<\/strong>([\s\S]*?))\s*<\/p>/gi,
    (_m, figStart, emText, strongLabel, strongRest) => {
      const captionHtml = emText
        ? emText.replace(/^Diagram description:/i, "<strong>Diagram description:</strong>")
        : `<strong>${strongLabel}</strong>${strongRest}`;
      return `${figStart}<figcaption class="diagram-caption">${captionHtml}</figcaption>\n</figure>`;
    }
  );
}

function rewriteHref(href) {
  if (!href) return href;
  if (/^(?:https?:|mailto:|tel:|#)/i.test(href)) return href;
  const hashIdx = href.indexOf("#");
  const pathPart = hashIdx === -1 ? href : href.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? "" : href.slice(hashIdx);
  if (pathPart.endsWith(".md")) {
    return pathPart.slice(0, -3) + ".html" + hashPart;
  }
  return href;
}

function renderMermaidScripts(currentHtmlPath) {
  const mermaidSrc = relHref(currentHtmlPath, "assets/vendor/mermaid.min.js");
  return `<script src="${escapeAttr(mermaidSrc)}"></script>
<script>
if (window.mermaid) {
  window.mermaid.initialize({
    startOnLoad: true,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      fontSize: "15px",
      primaryColor: "#F1F4F8",
      primaryTextColor: "#1E293B",
      primaryBorderColor: "#1E293B",
      secondaryColor: "#EFF7F4",
      secondaryTextColor: "#1E293B",
      secondaryBorderColor: "#2E6F5E",
      tertiaryColor: "#FDF3F0",
      tertiaryTextColor: "#1E293B",
      tertiaryBorderColor: "#B8432E",
      lineColor: "#4B5563",
      textColor: "#1E293B",
      mainBkg: "#FFFFFF",
      nodeBorder: "#1E293B",
      clusterBkg: "#FAF8F5",
      clusterBorder: "#D6CFC4",
      edgeLabelBackground: "#FFFFFF"
    },
    flowchart: { useMaxWidth: true }
  });
}
</script>`;
}

function convertMarkdownPage(mdRelPath, navGroups, pagerOrder) {
  const mdAbsPath = path.join(ROOT, ...mdRelPath.split("/"));
  const outHtmlPath = mdRelPath.replace(/\.md$/, ".html");
  const outAbsPath = path.join(ROOT, ...outHtmlPath.split("/"));
  const rawMd = fs.readFileSync(mdAbsPath, "utf8");

  const usedIds = new Map();
  const tableLabelCounts = new Map();
  const tocItems = [];
  let firstH1Html = null;
  let firstH1Text = null;
  let lastHeadingPlain = "";
  let tableCount = 0;
  let hasMermaid = false;

  function uniqueId(text) {
    const base = slugify(text);
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading(text, level) {
        if (level === 1 && firstH1Html === null) {
          firstH1Html = text;
          firstH1Text = stripHtml(text);
          lastHeadingPlain = firstH1Text;
          return "";
        }
        const effectiveLevel = level === 1 ? 2 : level;
        const plain = stripHtml(text);
        lastHeadingPlain = plain;
        const id = uniqueId(plain);
        if (effectiveLevel === 2) {
          tocItems.push({ id, text: plain });
        }
        return `<h${effectiveLevel} id="${escapeAttr(id)}">${text}<a class="heading-anchor" href="#${escapeAttr(id)}" aria-label="Link to section: ${escapeAttr(plain)}">#</a></h${effectiveLevel}>\n`;
      },

      code(code, infostring, escaped) {
        const lang = (infostring || "").trim().split(/\s+/)[0]?.toLowerCase() || "";
        if (lang === "mermaid") {
          hasMermaid = true;
          const safe = escaped ? code : escapeHtml(code.replace(/\n$/, ""));
          return `<figure class="diagram">\n<div class="diagram-canvas">\n<pre class="mermaid">${safe}</pre>\n<noscript><p class="diagram-noscript">Interactive diagram requires JavaScript. See the diagram description below for a text version.</p></noscript>\n</div>\n</figure>\n`;
        }
        const safeCode = escaped ? code : escapeHtml(code.replace(/\n$/, "") + "\n");
        const cls = lang ? ` class="language-${escapeAttr(lang)}"` : "";
        if (mdRelPath === "docs/using-with-ai-tools.md") {
          return `<div class="prompt-code-block">\n<div class="prompt-code-toolbar"><span class="prompt-code-label">Copy-paste prompt</span><button type="button" class="prompt-copy-btn" data-copy-prompt>Copy prompt</button></div>\n<pre><code${cls}>${safeCode}</code></pre>\n</div>\n`;
        }
        return `<pre><code${cls}>${safeCode}</code></pre>\n`;
      },

      blockquote(quote) {
        const calloutClass = classifyCallout(quote);
        if (calloutClass) {
          const icon = CALLOUT_ICONS[calloutClass] || CALLOUT_ICONS["callout-note"];
          return `<div class="callout ${calloutClass}">\n${icon}<div class="callout-body">\n${quote}</div>\n</div>\n`;
        }
        return `<blockquote>\n${quote}</blockquote>\n`;
      },

      checkbox() {
        return "";
      },

      listitem(text, task, checked) {
        if (task) {
          const boxClass = checked ? "task-box is-checked" : "task-box";
          const mark = checked ? "&#10003;" : "";
          const sr = checked ? "Checked: " : "Unchecked: ";
          return `<li class="task-list-item"><span class="${boxClass}" aria-hidden="true">${mark}</span><span class="sr-only">${sr}</span><span class="task-text">${text.trim()}</span></li>\n`;
        }
        return `<li>${text}</li>\n`;
      },

      list(body, ordered, start) {
        const tag = ordered ? "ol" : "ul";
        const startAttr = ordered && start !== 1 ? ` start="${start}"` : "";
        const cls = !ordered && body.includes('class="task-list-item"') ? ' class="task-list"' : "";
        return `<${tag}${cls}${startAttr}>\n${body}</${tag}>\n`;
      },

      table(header, body) {
        tableCount++;
        const baseLabel = lastHeadingPlain ? `Table: ${lastHeadingPlain}` : `Data table ${tableCount}`;
        const seen = tableLabelCounts.get(baseLabel) || 0;
        tableLabelCounts.set(baseLabel, seen + 1);
        const regionLabel = seen === 0 ? baseLabel : `${baseLabel} (${seen + 1})`;
        const tbody = body ? `<tbody>\n${body}</tbody>\n` : "";
        return `<div class="table-wrap" role="region" aria-label="${escapeAttr(regionLabel)}" tabindex="0">\n<table>\n<thead>\n${header}</thead>\n${tbody}</table>\n</div>\n`;
      },

      tablecell(content, flags) {
        const align = flags.align ? ` style="text-align:${escapeAttr(flags.align)}"` : "";
        if (flags.header) {
          return `<th scope="col"${align}>${content}</th>\n`;
        }
        const empty = content.trim() === "";
        const cls = empty ? ' class="fill-cell"' : "";
        return `<td${cls}${align}>${empty ? "" : content}</td>\n`;
      },

      link(href, title, text) {
        const rewritten = rewriteHref(href || "");
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
        if (/^https?:\/\//i.test(rewritten)) {
          return `<a href="${escapeAttr(rewritten)}"${titleAttr} rel="noopener">${text}<span class="external-indicator" aria-hidden="true">&#8599;</span><span class="sr-only"> (opens external site)</span></a>`;
        }
        return `<a href="${escapeAttr(rewritten)}"${titleAttr}>${text}</a>`;
      },

      image(href, title, text) {
        const alt = text && text.trim() ? text.trim() : "Illustration";
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
        return `<img src="${escapeAttr(href || "")}" alt="${escapeAttr(alt)}"${titleAttr} loading="lazy">`;
      }
    }
  });

  let bodyHtml = marked.parse(rawMd);
  bodyHtml = appendGoogleDocsCopyLinks(bodyHtml, mdRelPath);
  bodyHtml = appendGoogleSheetsCopyLinks(bodyHtml, mdRelPath);
  bodyHtml = attachDiagramCaptions(bodyHtml);
  bodyHtml = highlightPlaceholders(bodyHtml);

  const navCtx = findNavContext(navGroups, outHtmlPath);
  const pageTitlePlain = firstH1Text || navCtx.itemLabel || KIT_NAME;
  const pageTitleHtml = highlightPlaceholders(firstH1Html || escapeHtml(pageTitlePlain));

  const cssHref = relHref(outHtmlPath, "assets/css/site.css");
  const jsHref = relHref(outHtmlPath, "assets/js/site.js");
  const iconHref = relHref(outHtmlPath, "assets/kit-icon.svg");
  const homeHref = relHref(outHtmlPath, "index.html");
  const licenseHref = relHref(outHtmlPath, "LICENSE");
  const contentLicenseHref = relHref(outHtmlPath, "LICENSE-CONTENT.html");

  const navHtml = renderNavHtml(navGroups, outHtmlPath);
  const breadcrumbsHtml = renderBreadcrumbs(outHtmlPath, navCtx, pageTitlePlain);
  const journeyHtml = renderJourneyBlock(mdRelPath, navCtx);
  const actionBarHtml = renderEditableActionBar(mdRelPath, outHtmlPath, rawMd);
  const printablePanelHtml = renderPrintablePanel(mdRelPath, outHtmlPath);
  const pageTocHtml = renderPageToc(tocItems);
  const pagerHtml = renderPager(outHtmlPath, pagerOrder);
  const mermaidHtml = hasMermaid ? renderMermaidScripts(outHtmlPath) : "";
  const bodyClassAttr = WIDE_PAGES.has(mdRelPath) ? ' class="wide-page"' : "";

  const headerLinks = [
    { href: "index.html", label: "Home" },
    { href: "start-here.html", label: "Start here", primary: true },
    { href: "docs/policy-options-and-templates.html", label: "Policy" },
    { href: "docs/medical-iep-exception-workflows.html", label: "Exceptions" },
    { href: "docs/staff-enforcement-guide.html", label: "Staff Guide" },
    { href: "docs/family-communication-and-faq.html", label: "Families" },
    { href: "docs/state-law-tracker.html", label: "State Laws" },
    { href: "docs/using-with-ai-tools.html", label: "AI Guide" }
  ];
  const headerNavHtml = headerLinks
    .map((item) => {
      const current = item.href === outHtmlPath ? ' aria-current="page"' : "";
      const cls = item.primary && item.href !== outHtmlPath ? "header-link header-link-primary" : "header-link";
      return `        <a class="${cls}" href="${escapeAttr(relHref(outHtmlPath, item.href))}"${current}>${escapeHtml(item.label)}</a>`;
    })
    .join("\n");

  const fullTitle = pageTitlePlain === KIT_NAME ? KIT_NAME : `${pageTitlePlain} | ${KIT_NAME}`;

  const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeAttr(`${pageTitlePlain} - ${KIT_NAME}`)}">
  <link rel="icon" href="${escapeAttr(iconHref)}" type="image/svg+xml">
  <link rel="stylesheet" href="${escapeAttr(cssHref)}">
</head>
<body${bodyClassAttr}>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="header-inner">
      <a class="site-brand" href="${escapeAttr(homeHref)}">
        <img class="site-brand-icon" src="${escapeAttr(iconHref)}" alt="" aria-hidden="true" width="34" height="34">
        <span>${escapeHtml(KIT_NAME)}</span>
      </a>
      <nav class="header-nav" aria-label="Primary navigation">
${headerNavHtml}
      </nav>
    </div>
  </header>

  <div class="mobile-nav-wrap">
    <details class="mobile-nav-details">
      <summary class="mobile-nav-summary">Browse kit navigation</summary>
      <div class="mobile-nav-body">
        <nav aria-label="Site navigation (mobile)">
${navHtml}
        </nav>
      </div>
    </details>
  </div>

  <div class="site-shell">
    <aside class="sidebar-desktop" aria-label="Kit sections">
      <nav aria-label="Site navigation">
${navHtml}
      </nav>
    </aside>

    <main id="main-content" class="main-column" tabindex="-1">
      <article class="doc-card">
        ${breadcrumbsHtml}
        <div class="page-header">
          ${journeyHtml}
          <h1 class="page-title">${pageTitleHtml}</h1>
        </div>
        ${actionBarHtml}
        ${printablePanelHtml}
        ${pageTocHtml}
        <div class="doc-content">
${bodyHtml}
        </div>
        ${pagerHtml}
      </article>
    </main>
  </div>

  <footer class="site-footer">
    <div class="footer-inner">
      <p>Content: CC BY 4.0. Code: MIT.</p>
      <div class="footer-links">
        <a href="${escapeAttr(licenseHref)}">Code License (MIT)</a>
        <a href="${escapeAttr(contentLicenseHref)}">Content License (CC BY 4.0)</a>
      </div>
    </div>
  </footer>

  <script src="${escapeAttr(jsHref)}" defer></script>
  ${mermaidHtml}
</body>
</html>
`;

  fs.writeFileSync(outAbsPath, docHtml, "utf8");
  return { outHtmlPath, hasMermaid };
}

// Show readers the names of referenced pages while leaving source Markdown unchanged.
const READER_PAGE_NAMES = {
  "README.md": "Kit Overview",
  "CUSTOMIZE.md": "Customizing This Kit",
  "LICENSE-CONTENT.md": "Content License",
  "CONTRIBUTING.md": "Contributing",
  "AGENTS.md": "Agent Instructions",
  "CHANGELOG.md": "Changelog",
  "start-here.md": "Start Here",
  "docs/family-communication-and-faq.md": "Family Communication Plan and FAQ",
  "docs/index.md": "Documentation Hub",
  "docs/medical-iep-exception-workflows.md": "Medical, IEP, Section 504, and Translation Exception Workflows",
  "docs/policy-options-and-templates.md": "Policy Options, Storage Tradeoffs, and Templates",
  "docs/sample-family-launch-letter.md": "Sample Family Launch Letters",
  "docs/sources.md": "Sources and Attribution",
  "docs/staff-enforcement-guide.md": "Staff Enforcement and De-Escalation Guide",
  "docs/state-law-tracker.md": "State Phone-Law Tracker",
  "docs/using-with-ai-tools.md": "Using This Kit with AI Assistants",
  "templates/board-policy-template.md": "Board Policy Template",
  "templates/family-launch-letters.md": "Family Launch Letters and FAQ Handout Templates",
  "templates/medical-iep-exception-form.md": "Medical, IEP, Section 504, and Translation Exception Request Form",
  "tools/README.md": "Site Build and Verification Tools"
};

function readerPageReference(ref, currentHtmlPath) {
  const clean = ref.replace(/^\.\//, "");
  let target = null;
  if (Object.prototype.hasOwnProperty.call(READER_PAGE_NAMES, clean)) {
    target = clean;
  } else {
    const relative = path.posix.normalize(path.posix.join(path.posix.dirname(currentHtmlPath), clean));
    if (Object.prototype.hasOwnProperty.call(READER_PAGE_NAMES, relative)) {
      target = relative;
    } else if (!clean.includes("/")) {
      const matches = Object.keys(READER_PAGE_NAMES).filter((p) => path.posix.basename(p) === clean);
      if (matches.length === 1) target = matches[0];
    }
  }
  if (!target) return null;
  return { title: READER_PAGE_NAMES[target], html: target.replace(/\.md$/, ".html") };
}

function renderReaderPageReferences(source, currentHtmlPath) {
  const tokens = source.match(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<pre\b[^>]*>[\s\S]*?<\/pre>|<template\b[^>]*>[\s\S]*?<\/template>|<a\b[^>]*>[\s\S]*?<\/a>|<code>[^<]*<\/code>|<[^>]+>|[^<]+/gi) || [];
  const filePattern = () => /(?<![\w./:@#-])((?:\.\.?\/)*(?:[\w-]+\/)*[\w-]+\.md)(?![\w/-]|\.\w)/g;

  const plainDocument = (text) => text
    .replace(/(?<![\w./:@#-])((?:\.\.?\/)*(?:[\w-]+\/)*[\w-]+\.md)(?![\w/-]|\.\w)( file\b)?/g,
      (whole, ref, suffix, offset, full) => {
        const page = readerPageReference(ref, currentHtmlPath);
        if (!page) return whole;
        const before = full.slice(0, offset);
        const article = /(?:\b(?:the|your|our|uploaded|both|each|this|that)\s+)$/i.test(before)
          ? ""
          : (offset === 0 || /(?:[.!?:]\s+|\n\s*(?:[-*]\s+|\d+\.\s+)?)$/.test(before) ? "The " : "the ");
        const noun = " document";
        let result = article + escapeHtml(page.title) + noun;
        if (article === "The " && !/(?:[.!?]\s+|\n\s*(?:[-*]\s+|\d+\.\s+)?)$/.test(before) && offset !== 0) {
          result = "the " + escapeHtml(page.title) + noun;
        }
        return result;
      });

  function articleFor(previous, next) {
    let prev = previous || "";
    if (/(?:\b(?:the|your|our|this|that|both|each|either|a|an|matching)|&#39;s|'s|\u2019s)\s*$/i.test(prev)) return "";
    if (!prev || /^</.test(prev)) {
      if (/^<(?:p|li|span|strong|em|div)\b/i.test(prev)) return "The ";
      return "";
    }
    if (/[.!?]\s+$/.test(prev)) return "The ";
    return "the ";
  }

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (/^<(?:script|style)\b/i.test(token)) {
      if (/^<script\b[^>]*type="text\/plain"/i.test(token)) {
        tokens[i] = token.replace(/^(<script\b[^>]*>)([\s\S]*)(<\/script>)$/i,
          (_m, a, body, z) => a + plainDocument(body) + z);
      }
      continue;
    }
    if (/^<pre\b/i.test(token)) {
      tokens[i] = token.split(/(<[^>]+>)/g).map((part) => part.startsWith("<") ? part : plainDocument(part)).join("");
      continue;
    }
    if (/^<template\b/i.test(token)) {
      tokens[i] = token.split(/(<[^>]+>)/g).map((part) => part.startsWith("<") ? part : plainDocument(part)).join("");
      continue;
    }

    const anchor = token.match(/^(<a\b[^>]*>)([^<]*)(<\/a>)$/i);
    const code = token.match(/^<code>([^<]*)<\/code>$/i);
    const isText = !token.startsWith("<");
    if (!anchor && !code && !isText) continue;

    const inner = anchor ? anchor[2] : code ? code[1] : token;
    const exact = (anchor || code) ? readerPageReference(inner, currentHtmlPath) : null;
    if ((anchor || code) && !exact) continue;
    if (anchor && !/\.md$/.test(inner)) continue;
    if (code && !/\.md$/.test(inner)) continue;

    const isUpload = currentHtmlPath === "docs/using-with-ai-tools.html" &&
      tokens.slice(Math.max(0, i - 5), i).join("").includes("<em>Upload:</em>") &&
      /^\s*from the AI Prompt Bundle/i.test(tokens[i + 1] || "");

    const replace = (whole, ref, offset, full) => {
      const page = readerPageReference(ref, currentHtmlPath);
      if (!page) return whole;
      const previous = offset > 0 ? full.slice(0, offset) : (tokens[i - 1] || "");
      if (isUpload) {
        return '<a href="' + escapeAttr(relHref(currentHtmlPath, page.html)) + '">' + escapeHtml(page.title) + "</a>";
      }
      let article = articleFor(previous, full.slice(offset + whole.length));
      const label = escapeHtml(page.title) + " page";
      let link;
      if (anchor) {
        link = anchor[1] + label + anchor[3];
      } else {
        link = '<a href="' + escapeAttr(relHref(currentHtmlPath, page.html)) + '">' + label + "</a>";
      }
      return article + link;
    };

    if (anchor || code) {
      tokens[i] = inner.replace(filePattern(), replace);
    } else {
      tokens[i] = token.replace(filePattern(), replace);
    }
  }
  return tokens.join("");
}

function renderAllReaderPageReferences() {
  const maintainerPages = new Set(["CHANGELOG.html", "CONTRIBUTING.html", "AGENTS.html", "tools/README.html"]);
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const abs = path.join(dir, entry.name);
      const rel = path.relative(ROOT, abs).split(path.sep).join("/");
      if (rel === "assets/vendor" || rel === "downloads") continue;
      if (entry.isDirectory()) visit(abs);
      else if (entry.isFile() && entry.name.endsWith(".html") && !maintainerPages.has(rel)) {
        const before = fs.readFileSync(abs, "utf8");
        const after = renderReaderPageReferences(before, rel);
        if (after !== before) fs.writeFileSync(abs, after, "utf8");
      }
    }
  }
  visit(ROOT);
}

function main() {
  const genPrint = generatePrintables();

  const mdFiles = listMarkdownFiles();
  const navGroups = buildNavGroups();
  const pagerOrder = buildPagerOrder();

  const results = [];
  for (const mdRelPath of mdFiles) {
    results.push(convertMarkdownPage(toPosix(mdRelPath), navGroups, pagerOrder));
  }

  renderAllReaderPageReferences();

  console.log(
    `Generated ${genPrint.length} printable HTML one-pagers and ${results.length} rendered site HTML pages.`
  );
}

try {
  main();
} catch (err) {
  console.error("Build failed:", err);
  process.exit(1);
}
