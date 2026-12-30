#!/usr/bin/env python3
"""
Build editable Word (.docx), PDF (.pdf), Excel (.xlsx), Starter Word Kit ZIP,
and AI Prompt Bundle ZIP downloads for the Phone-Free Schools Implementation Kit.

Run from the repository root:
  uv run --with python-docx --with openpyxl python3 tools/build_downloads.py
"""

from __future__ import annotations

import csv
import html
import math
import os
import re
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_COLOR_INDEX
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter


ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS_DIR = ROOT / "downloads"
WORD_DIR = DOWNLOADS_DIR / "word"
PDF_DIR = DOWNLOADS_DIR / "pdf"
EXCEL_DIR = DOWNLOADS_DIR / "excel"
EDGE_BIN = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"

KIT_NAME = "Phone-Free Schools Implementation Kit"
STARTER_ZIP_NAME = "phone-free-schools-kit-starter-word-kit.zip"
AI_BUNDLE_ZIP_NAME = "phone-free-schools-kit-ai-prompt-bundle.zip"

CORE_TEMPLATES = [
    ("templates/board-policy-template.md", "board-policy-template"),
    ("templates/family-launch-letters.md", "family-launch-letters"),
    ("templates/medical-iep-exception-form.md", "medical-iep-exception-form"),
    ("docs/policy-options-and-templates.md", "policy-options-and-templates"),
    ("docs/family-communication-and-faq.md", "family-communication-and-faq"),
    ("docs/medical-iep-exception-workflows.md", "medical-iep-exception-workflows"),
    ("docs/staff-enforcement-guide.md", "staff-enforcement-guide"),
]

SAMPLE_DOCS = [
    ("docs/sample-family-launch-letter.md", "sample-family-launch-letter"),
]

CSV_SHEETS = [
    ("templates/enforcement-log-template.csv", "enforcement-log-template", "Enforcement Log"),
    ("templates/rollout-90-day-checklist.csv", "rollout-90-day-checklist", "90-Day Rollout Checklist"),
    ("templates/state-law-tracker.csv", "state-law-tracker", "State Law Tracker"),
]

# Friendly plain-language mapping for both {{TOKEN}} and [Bracketed] placeholders.
PLACEHOLDER_MAP = {
    "DISTRICT_NAME": "[Your district name]",
    "SHORT_DISTRICT_NAME": "[Your short district name]",
    "SCHOOL_NAME": "[Your school name]",
    "SCHOOL_YEAR": "[Your school year]",
    "EFFECTIVE_DATE": "[Effective date]",
    "ADOPTION_DATE": "[Board adoption date]",
    "ANNUAL_REVIEW_DATE": "[Annual review date]",
    "CONTACT_EMAIL": "[Your contact email]",
    "PRIVACY_CONTACT_EMAIL": "[Your privacy contact email]",
    "POLICY_NUMBER": "[Your policy number]",
    "REGULATION_NUMBER": "[Your regulation number]",
    "SUPERINTENDENT_NAME": "[Your superintendent name]",
    "STATE_NAME": "[Your state name]",
    "District name": "[Your district name]",
    "School name": "[Your school name]",
    "Policy Number": "[Your policy number]",
    "Regulation Number": "[Your regulation number]",
    "Adoption date": "[Board adoption date]",
    "Board adoption date": "[Board adoption date]",
    "Effective date": "[Effective date]",
    "State statute / policy citation": "[Your state statute or policy citation]",
    "Storage method": "[Your campus storage method]",
    "Storage method: e.g., assigned student hallway lockers / lockable pouches / classroom caddies / off and zipped inside backpacks / check-in lockboxes": "[Your campus storage method (e.g., student lockers, lockable pouches, classroom caddies, backpacks, or check-in lockboxes)]",
    "Smartwatch option: Select Option 1: Smartwatches shall be stored with personal phones during restricted hours. OR Option 2: Smartwatches may be worn strictly as a wristwatch in School Time / Do Not Disturb mode with zero messaging, calling, or notification checking.": "[Choose your smartwatch rule: Option 1: Stored with phones during restricted hours; OR Option 2: Worn strictly as a wristwatch in School Time or Do Not Disturb mode with zero messaging or calling]",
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
    "Policy hours, e.g., the full school day from arrival bell to dismissal bell": "[Your policy hours (e.g., arrival bell to dismissal bell)]",
    "Policy hours, e.g., the school day from arrival bell to dismissal bell": "[Your policy hours (e.g., arrival bell to dismissal bell)]",
    "Policy hours, e.g., arrival bell to dismissal bell": "[Your policy hours (e.g., arrival bell to dismissal bell)]",
    "First bell time": "[Your first bell time]",
    "30-day survey date": "[Your 30-day survey date]",
    "Local bus rule": "[Your local bus rule]",
    "Local bus rule, e.g., silent use with headphones permitted on middle/high school buses with zero filming or speaker audio; off-and-away on elementary buses": "[Your local bus rule (e.g., silent use with headphones on secondary buses; off-and-away on elementary buses)]",
    "Local smartwatch rule": "[Your local smartwatch rule]",
    "Select local rule: Must be stored away with phones during restricted hours / OR / May be worn strictly as a wristwatch only in School Time or Do Not Disturb mode with zero messaging or calling.": "[Choose your smartwatch rule: Stored with phones during restricted hours; OR Worn strictly as a wristwatch in School Time or Do Not Disturb mode]",
    "Local observation, e.g., calmer transitions, stronger classroom focus, and lively face-to-face conversations at lunch": "[Your Week 1 observation (e.g., calmer transitions, stronger classroom focus, and livelier lunch conversations)]",
    "Local observation, e.g., calmer hallways, stronger classroom focus, and more face-to-face conversation at lunch": "[Your Week 1 observation (e.g., calmer hallways, stronger classroom focus, and more face-to-face conversation at lunch)]",
    "School year": "[Your school year]",
    "School year, e.g., 2026-2027": "[Your school year (e.g., 2026-2027)]",
    "Parent/Guardian name": "[Parent or guardian name]",
    "Phone / Email": "[Contact phone or email]",
    "Language": "[Preferred home language]",
    "District 504 / Special Education / Student Services Director": "[Your district 504, special education, or student services director]",
    "Local appeal window, e.g., 5 school days": "[Your local appeal window (e.g., 5 school days)]",
    "Locked classroom bin / Main office sleeve": "[Your classroom bin or main office sleeve]",
    "End of period / Dismissal": "[End of period or dismissal]",
    "Administrator / Dean": "[Your administrator or dean]",
    "placeholders": "[Your ... blanks]",
    "bracketed placeholder": "[Your ... blank]",
}


def sanitize_dashes(text: str) -> str:
    """Ensure zero em dashes or en dashes appear in any generated text."""
    return text.replace("\u2014", " - ").replace("\u2013", "-")


def friendly_placeholders(text: str) -> str:
    """Replace {{TOKEN}} and `[Bracketed]` placeholders with friendly plain-language blanks."""
    text = sanitize_dashes(text)

    # 1. Convert {{TOKEN}} patterns
    def repl_curly(match: re.Match[str]) -> str:
        key = match.group(1).strip()
        if key in PLACEHOLDER_MAP:
            return PLACEHOLDER_MAP[key]
        words = key.lower().replace("_", " ")
        return f"[Your {words}]"

    text = re.sub(r"\{\{([A-Z0-9_]+)\}\}", repl_curly, text)

    # 2. Convert backtick-wrapped `[Placeholder]` patterns (removing backticks)
    def repl_backtick_bracket(match: re.Match[str]) -> str:
        inner = match.group(1).strip()
        if inner in PLACEHOLDER_MAP:
            return PLACEHOLDER_MAP[inner]
        return f"[{inner}]"

    text = re.sub(r"`\[([^\[\]\n]+)\]`", repl_backtick_bracket, text)

    # 3. Convert plain [Key] patterns that are in PLACEHOLDER_MAP (not Markdown links)
    def repl_plain_bracket(match: re.Match[str]) -> str:
        inner = match.group(1).strip()
        if inner in PLACEHOLDER_MAP:
            return PLACEHOLDER_MAP[inner]
        return match.group(0)

    text = re.sub(r"(?<!\!)\[([^\[\]\n]{2,260})\](?!\()", repl_plain_bracket, text)
    return text


def clean_markdown_links(text: str) -> str:
    """Convert Markdown links into clean document text suitable for Word and PDF."""
    def repl(match: re.Match[str]) -> str:
        label = match.group(1)
        url = match.group(2).strip()
        if url.startswith("http://") or url.startswith("https://"):
            return f"{label} ({url})"
        return label

    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl, text)


def parse_markdown_blocks(md_text: str) -> list[dict]:
    """Parse kit Markdown into structured blocks for Word and PDF rendering."""
    text = friendly_placeholders(md_text)
    lines = text.splitlines()
    blocks: list[dict] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # Horizontal rule
        if re.match(r"^-{3,}$|^\*{3,}$", stripped):
            blocks.append({"type": "hr"})
            i += 1
            continue

        # Fenced code block
        fence_match = re.match(r"^```([a-zA-Z0-9_-]*)\s*$", stripped)
        if fence_match:
            lang = fence_match.group(1).lower()
            code_lines = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            if i < n:
                i += 1
            if lang != "mermaid":
                blocks.append({"type": "code", "lang": lang, "text": "\n".join(code_lines)})
            continue

        # Heading
        h_match = re.match(r"^(#{1,4})\s+(.+)$", stripped)
        if h_match:
            level = len(h_match.group(1))
            blocks.append({"type": "heading", "level": level, "text": h_match.group(2).strip()})
            i += 1
            continue

        # Blockquote / callout
        if stripped.startswith(">"):
            q_lines = []
            while i < n and (lines[i].strip().startswith(">") or (lines[i].strip() == "" and i + 1 < n and lines[i + 1].strip().startswith(">"))):
                raw_q = lines[i].strip()
                if raw_q.startswith(">"):
                    raw_q = raw_q[1:]
                    if raw_q.startswith(" "):
                        raw_q = raw_q[1:]
                q_lines.append(raw_q)
                i += 1
            blocks.append({"type": "blockquote", "lines": q_lines})
            continue

        # Markdown table
        if "|" in stripped and i + 1 < n and re.match(r"^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$", lines[i + 1]):
            header = [c.strip() for c in stripped.strip("|").split("|")]
            i += 2
            rows = []
            while i < n and "|" in lines[i] and lines[i].strip():
                row = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                while len(row) < len(header):
                    row.append("")
                rows.append(row[: len(header)])
                i += 1
            blocks.append({"type": "table", "header": header, "rows": rows})
            continue

        # Unordered or task list
        if re.match(r"^(\s*)[-*]\s+", line):
            items = []
            while i < n and re.match(r"^(\s*)[-*]\s+", lines[i]):
                m = re.match(r"^(\s*)[-*]\s+(.*)$", lines[i])
                indent = len(m.group(1))
                item_text = m.group(2).strip()
                is_task = False
                checked = False
                t_match = re.match(r"^\[( |x|X)\]\s+(.*)$", item_text)
                if t_match:
                    is_task = True
                    checked = t_match.group(1).lower() == "x"
                    item_text = t_match.group(2).strip()
                items.append({"indent": indent, "text": item_text, "task": is_task, "checked": checked})
                i += 1
            blocks.append({"type": "ul", "items": items})
            continue

        # Ordered list
        if re.match(r"^(\s*)\d+\.\s+", line):
            items = []
            while i < n and re.match(r"^(\s*)\d+\.\s+", lines[i]):
                m = re.match(r"^(\s*)(\d+)\.\s+(.*)$", lines[i])
                indent = len(m.group(1))
                num = m.group(2)
                item_text = m.group(3).strip()
                items.append({"indent": indent, "num": num, "text": item_text})
                i += 1
            blocks.append({"type": "ol", "items": items})
            continue

        # Paragraph
        p_lines = [stripped]
        i += 1
        while (
            i < n
            and lines[i].strip()
            and not lines[i].strip().startswith("#")
            and not lines[i].strip().startswith(">")
            and not lines[i].strip().startswith("```")
            and not re.match(r"^-{3,}$|^\*{3,}$", lines[i].strip())
            and not re.match(r"^(\s*)[-*]\s+", lines[i])
            and not re.match(r"^(\s*)\d+\.\s+", lines[i])
            and not ("|" in lines[i] and i + 1 < n and re.match(r"^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$", lines[i + 1]))
        ):
            p_lines.append(lines[i].strip())
            i += 1
        blocks.append({"type": "paragraph", "text": " ".join(p_lines)})

    return blocks


def is_placeholder_bracket(token: str) -> bool:
    """Return True if [token] is a user-fillable blank rather than a checkbox or citation."""
    if not (token.startswith("[") and token.endswith("]")):
        return False
    inner = token[1:-1].strip()
    if inner in ("", " ", "x", "X"):
        return False
    # Fillable blanks typically start with Your, Option, Choose, Board, Effective, Student, Parent,
    # Contact, Preferred, End of, Date, Yes, Role, Describe, e.g., School, Grade, Homeroom
    if re.match(
        r"^(Your |Choose |OPTION |Select |Board |Effective |Student |Parent|Contact |Preferred |End of |Date|Yes / No|Role |Describe |e\.g\.,|Grade|Homeroom|School |Local )",
        inner,
    ):
        return True
    return False


# ----------------------------------------------------------------------------
# Word (.docx) Rendering Helpers
# ----------------------------------------------------------------------------

COLOR_PRIMARY = RGBColor(0x1E, 0x29, 0x3B)
COLOR_SECONDARY = RGBColor(0x33, 0x41, 0x55)
COLOR_ACCENT = RGBColor(0xB8, 0x43, 0x2E)
COLOR_SAGE = RGBColor(0x2E, 0x6F, 0x5E)
COLOR_MUTED = RGBColor(0x4B, 0x55, 0x63)
COLOR_TEXT = RGBColor(0x1E, 0x29, 0x3B)


def set_cell_shading(cell, fill_hex: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tc_pr.append(shd)


def set_cell_margins(cell, top=90, bottom=90, left=130, right=130) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tc_mar.append(node)
    tc_pr.append(tc_mar)


def set_table_borders(table, border_hex: str = "D6CFC4") -> None:
    tbl_pr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:left w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        "</w:tblBorders>"
    )
    tbl_pr.append(borders)


def set_box_borders(cell, left_hex: str, border_hex: str = "D6CFC4") -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{border_hex}"/>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{left_hex}"/>'
        "</w:tcBorders>"
    )
    tc_pr.append(borders)


def set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tr_pr.append(tbl_header)


def add_page_number_field(run) -> None:
    fld_char_begin = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls("w"))
    instr_text = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls("w"))
    fld_char_sep = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls("w"))
    fld_char_end = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls("w"))
    run._r.append(fld_char_begin)
    run._r.append(instr_text)
    run._r.append(fld_char_sep)
    run._r.append(fld_char_end)


def add_inline_runs(paragraph, raw_text: str, base_size: float = 10.5, base_color: RGBColor = COLOR_TEXT, base_bold: bool = False, base_italic: bool = False) -> None:
    """Render bold, italic, inline code, <br>, and highlighted [Your ...] blanks into Word runs."""
    text = clean_markdown_links(raw_text)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.IGNORECASE)

    # Tokenize inline markdown + [Blank] spans
    pattern = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\[\]\n]{2,260}\]|\n)")
    pos = 0
    for match in pattern.finditer(text):
        if match.start() > pos:
            r = paragraph.add_run(text[pos : match.start()])
            r.font.name = "Calibri"
            r.font.size = Pt(base_size)
            r.font.color.rgb = base_color
            r.bold = base_bold
            r.italic = base_italic

        tok = match.group(0)
        if tok == "\n":
            paragraph.add_run().add_break()
        elif tok.startswith("**") and tok.endswith("**"):
            inner = tok[2:-2]
            add_inline_runs(paragraph, inner, base_size=base_size, base_color=base_color, base_bold=True, base_italic=base_italic)
        elif tok.startswith("*") and tok.endswith("*"):
            inner = tok[1:-1]
            add_inline_runs(paragraph, inner, base_size=base_size, base_color=base_color, base_bold=base_bold, base_italic=True)
        elif tok.startswith("`") and tok.endswith("`"):
            inner = tok[1:-1]
            r = paragraph.add_run(inner)
            r.font.name = "Consolas"
            r.font.size = Pt(max(base_size - 1.0, 8.5))
            r.font.color.rgb = COLOR_PRIMARY
            r.bold = base_bold
        elif is_placeholder_bracket(tok):
            r = paragraph.add_run(tok)
            r.font.name = "Calibri"
            r.font.size = Pt(base_size)
            r.font.color.rgb = COLOR_ACCENT
            r.bold = True
            r.font.highlight_color = WD_COLOR_INDEX.YELLOW
        else:
            r = paragraph.add_run(tok)
            r.font.name = "Calibri"
            r.font.size = Pt(base_size)
            r.font.color.rgb = base_color
            r.bold = base_bold
            r.italic = base_italic

        pos = match.end()

    if pos < len(text):
        r = paragraph.add_run(text[pos:])
        r.font.name = "Calibri"
        r.font.size = Pt(base_size)
        r.font.color.rgb = base_color
        r.bold = base_bold
        r.italic = base_italic


def build_docx(md_path: Path, out_docx: Path, is_sample: bool = False) -> tuple[str, list[dict]]:
    """Convert a Markdown template or guide into a cleanly formatted Word .docx file."""
    raw_md = md_path.read_text(encoding="utf-8")
    blocks = parse_markdown_blocks(raw_md)

    doc_title = md_path.stem.replace("-", " ").title()
    for blk in blocks:
        if blk["type"] == "heading" and blk["level"] == 1:
            doc_title = clean_markdown_links(blk["text"])
            break

    doc = Document()

    # Configure US Letter margins
    for section in doc.sections:
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)

        # Clean header & footer
        header_p = section.header.paragraphs[0]
        header_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        hr = header_p.add_run(f"{KIT_NAME}  |  {doc_title}")
        hr.font.name = "Calibri"
        hr.font.size = Pt(8.5)
        hr.font.color.rgb = COLOR_MUTED

        footer_p = section.footer.paragraphs[0]
        footer_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        fr1 = footer_p.add_run(f"{KIT_NAME} (CC BY 4.0)  |  Page ")
        fr1.font.name = "Calibri"
        fr1.font.size = Pt(8.5)
        fr1.font.color.rgb = COLOR_MUTED
        fr_pg = footer_p.add_run()
        fr_pg.font.name = "Calibri"
        fr_pg.font.size = Pt(8.5)
        fr_pg.font.color.rgb = COLOR_MUTED
        add_page_number_field(fr_pg)

    # Set default Normal style
    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(10.5)
    normal_style.font.color.rgb = COLOR_TEXT
    normal_style.paragraph_format.space_after = Pt(6)
    normal_style.paragraph_format.line_spacing = 1.15

    # Document title banner
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(4)
    tr = title_p.add_run(doc_title)
    tr.font.name = "Calibri"
    tr.font.size = Pt(20)
    tr.font.bold = True
    tr.font.color.rgb = COLOR_PRIMARY

    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_before = Pt(0)
    sub_p.paragraph_format.space_after = Pt(10)
    sr = sub_p.add_run(f"{KIT_NAME}  |  Open-Source K-12 District Resource (CC BY 4.0)")
    sr.font.name = "Calibri"
    sr.font.size = Pt(9.5)
    sr.font.color.rgb = COLOR_SAGE
    sr.font.bold = True

    # Top instruction note box
    note_tbl = doc.add_table(rows=1, cols=1)
    note_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    note_cell = note_tbl.cell(0, 0)
    if is_sample:
        set_cell_shading(note_cell, "FDF3F0")
        set_box_borders(note_cell, left_hex="B8432E", border_hex="ECC1B7")
        set_cell_margins(note_cell, top=100, bottom=100, left=160, right=140)
        np = note_cell.paragraphs[0]
        np.paragraph_format.space_after = Pt(0)
        add_inline_runs(
            np,
            "**Completed Sample (Fictional District):** This filled-in example for Oak Ridge Public Schools shows what a finished document looks like. Do not adopt it as-is; use the blank editable Family Launch Letters template for your district.",
            base_size=9.5,
        )
    else:
        set_cell_shading(note_cell, "EFF7F4")
        set_box_borders(note_cell, left_hex="2E6F5E", border_hex="B8D9CE")
        set_cell_margins(note_cell, top=100, bottom=100, left=160, right=140)
        np = note_cell.paragraphs[0]
        np.paragraph_format.space_after = Pt(0)
        add_inline_runs(
            np,
            "**How to use this editable template:** Replace every highlighted blank like [Your district name] with your district's verified details, review with your leadership team and legal counsel, and save your district copy. To edit in Google Docs, upload this .docx file to Google Drive, right-click it, and choose Open with Google Docs.",
            base_size=9.5,
        )

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(0)
    spacer.paragraph_format.space_after = Pt(4)

    first_h1_skipped = False
    for blk in blocks:
        btype = blk["type"]

        if btype == "heading":
            level = blk["level"]
            if level == 1 and not first_h1_skipped:
                first_h1_skipped = True
                continue
            p = doc.add_paragraph()
            p.paragraph_format.keep_with_next = True
            if level <= 2:
                p.paragraph_format.space_before = Pt(14)
                p.paragraph_format.space_after = Pt(5)
                add_inline_runs(p, blk["text"], base_size=14, base_color=COLOR_PRIMARY, base_bold=True)
                pPr = p._p.get_or_add_pPr()
                pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="6" w:space="3" w:color="E8E2D8"/></w:pBdr>')
                pPr.append(pBdr)
            elif level == 3:
                p.paragraph_format.space_before = Pt(11)
                p.paragraph_format.space_after = Pt(4)
                add_inline_runs(p, blk["text"], base_size=12, base_color=COLOR_SECONDARY, base_bold=True)
            else:
                p.paragraph_format.space_before = Pt(8)
                p.paragraph_format.space_after = Pt(3)
                add_inline_runs(p, blk["text"], base_size=11, base_color=COLOR_ACCENT, base_bold=True)

        elif btype == "paragraph":
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(6)
            add_inline_runs(p, blk["text"], base_size=10.5)

        elif btype == "hr":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.space_after = Pt(6)
            pPr = p._p.get_or_add_pPr()
            pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="4" w:space="1" w:color="D6CFC4"/></w:pBdr>')
            pPr.append(pBdr)

        elif btype == "blockquote":
            q_text = "\n".join(blk["lines"]).strip()
            is_warning = bool(re.match(r"^\*\*(?:Not legal advice|Warning|Privacy Notice|Privacy Warning|Important|Key rule|Completed Sample)", q_text, re.IGNORECASE))
            tbl = doc.add_table(rows=1, cols=1)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            cell = tbl.cell(0, 0)
            if is_warning:
                set_cell_shading(cell, "FDF3F0")
                set_box_borders(cell, left_hex="B8432E", border_hex="ECC1B7")
            else:
                set_cell_shading(cell, "FAF8F5")
                set_box_borders(cell, left_hex="2E6F5E", border_hex="D6CFC4")
            set_cell_margins(cell, top=90, bottom=90, left=150, right=140)

            # Group blockquote lines into paragraphs separated by blank lines
            paras: list[list[str]] = [[]]
            for ql in blk["lines"]:
                if ql.strip() == "":
                    if paras[-1]:
                        paras.append([])
                else:
                    paras[-1].append(ql.strip())
            paras = [p_l for p_l in paras if p_l]

            for idx, p_lines in enumerate(paras):
                cp = cell.paragraphs[0] if idx == 0 else cell.add_paragraph()
                cp.paragraph_format.space_after = Pt(0 if idx == len(paras) - 1 else 5)
                cp.paragraph_format.line_spacing = 1.15
                joined = "\n".join(p_lines)
                if len(p_lines) > 1 and any(l.startswith("- ") for l in p_lines):
                    for l_idx, sub_l in enumerate(p_lines):
                        sp = cp if l_idx == 0 else cell.add_paragraph()
                        sp.paragraph_format.space_after = Pt(3)
                        if sub_l.startswith("- "):
                            sp.paragraph_format.left_indent = Inches(0.2)
                            add_inline_runs(sp, "• " + sub_l[2:], base_size=10)
                        else:
                            add_inline_runs(sp, sub_l, base_size=10)
                else:
                    add_inline_runs(cp, joined, base_size=10)

            sp_after = doc.add_paragraph()
            sp_after.paragraph_format.space_before = Pt(0)
            sp_after.paragraph_format.space_after = Pt(4)

        elif btype == "ul":
            for item in blk["items"]:
                p = doc.add_paragraph()
                indent_level = 0.25 + (0.2 if item["indent"] >= 2 else 0)
                p.paragraph_format.left_indent = Inches(indent_level)
                p.paragraph_format.first_line_indent = Inches(-0.18)
                p.paragraph_format.space_after = Pt(3.5)
                if item["task"]:
                    prefix = "[X] " if item["checked"] else "[ ] "
                else:
                    prefix = "• "
                pr = p.add_run(prefix)
                pr.font.name = "Calibri"
                pr.font.size = Pt(10.5)
                pr.font.bold = True
                pr.font.color.rgb = COLOR_SAGE if item["task"] else COLOR_PRIMARY
                add_inline_runs(p, item["text"], base_size=10.5)

        elif btype == "ol":
            for item in blk["items"]:
                p = doc.add_paragraph()
                indent_level = 0.3 + (0.2 if item["indent"] >= 2 else 0)
                p.paragraph_format.left_indent = Inches(indent_level)
                p.paragraph_format.first_line_indent = Inches(-0.22)
                p.paragraph_format.space_after = Pt(4)
                pr = p.add_run(f"{item['num']}. ")
                pr.font.name = "Calibri"
                pr.font.size = Pt(10.5)
                pr.font.bold = True
                pr.font.color.rgb = COLOR_PRIMARY
                add_inline_runs(p, item["text"], base_size=10.5)

        elif btype == "table":
            header = blk["header"]
            rows = blk["rows"]
            tbl = doc.add_table(rows=1 + len(rows), cols=len(header))
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_borders(tbl, "D6CFC4")
            set_repeat_table_header(tbl.rows[0])

            for c_idx, h_text in enumerate(header):
                cell = tbl.rows[0].cells[c_idx]
                cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                set_cell_shading(cell, "1E293B")
                set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
                cp = cell.paragraphs[0]
                cp.paragraph_format.space_after = Pt(0)
                add_inline_runs(cp, h_text, base_size=9.5, base_color=RGBColor(0xFF, 0xFF, 0xFF), base_bold=True)

            for r_idx, row_vals in enumerate(rows):
                bg = "FAF8F5" if r_idx % 2 == 1 else "FFFFFF"
                for c_idx, val in enumerate(row_vals):
                    cell = tbl.rows[r_idx + 1].cells[c_idx]
                    cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
                    set_cell_shading(cell, bg)
                    set_cell_margins(cell, top=70, bottom=70, left=100, right=100)
                    cp = cell.paragraphs[0]
                    cp.paragraph_format.space_after = Pt(0)
                    cp.paragraph_format.line_spacing = 1.12
                    add_inline_runs(cp, val, base_size=9.2)

            sp_after = doc.add_paragraph()
            sp_after.paragraph_format.space_before = Pt(0)
            sp_after.paragraph_format.space_after = Pt(4)

        elif btype == "code":
            tbl = doc.add_table(rows=1, cols=1)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            cell = tbl.cell(0, 0)
            set_cell_shading(cell, "FAF8F5")
            set_box_borders(cell, left_hex="1E293B", border_hex="D6CFC4")
            set_cell_margins(cell, top=100, bottom=100, left=140, right=140)
            cp = cell.paragraphs[0]
            cp.paragraph_format.space_after = Pt(0)
            cp.paragraph_format.line_spacing = 1.08
            r = cp.add_run(blk["text"])
            r.font.name = "Consolas"
            r.font.size = Pt(8.5)
            r.font.color.rgb = COLOR_PRIMARY

            sp_after = doc.add_paragraph()
            sp_after.paragraph_format.space_before = Pt(0)
            sp_after.paragraph_format.space_after = Pt(4)

    out_docx.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_docx))
    return doc_title, blocks


# ----------------------------------------------------------------------------
# PDF Rendering Helpers (Clean Print HTML -> Headless Microsoft Edge)
# ----------------------------------------------------------------------------

def render_inline_html(raw_text: str) -> str:
    """Convert inline Markdown + friendly blanks into clean print-ready HTML."""
    text = clean_markdown_links(raw_text)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.IGNORECASE)

    pattern = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\[\]\n]{2,260}\]|\n)")
    out = []
    pos = 0
    for match in pattern.finditer(text):
        if match.start() > pos:
            out.append(html.escape(text[pos : match.start()]))
        tok = match.group(0)
        if tok == "\n":
            out.append("<br>")
        elif tok.startswith("**") and tok.endswith("**"):
            out.append(f"<strong>{render_inline_html(tok[2:-2])}</strong>")
        elif tok.startswith("*") and tok.endswith("*"):
            out.append(f"<em>{render_inline_html(tok[1:-1])}</em>")
        elif tok.startswith("`") and tok.endswith("`"):
            out.append(f"<code>{html.escape(tok[1:-1])}</code>")
        elif is_placeholder_bracket(tok):
            out.append(f'<mark class="blank">{html.escape(tok)}</mark>')
        else:
            out.append(html.escape(tok))
        pos = match.end()

    if pos < len(text):
        out.append(html.escape(text[pos:]))
    return "".join(out)


def blocks_to_pdf_html(doc_title: str, blocks: list[dict], is_sample: bool = False) -> str:
    """Build clean, US-Letter print HTML for headless Edge PDF export."""
    body_parts: list[str] = []

    if is_sample:
        body_parts.append(
            '<div class="top-note top-note--warn">'
            "<strong>Completed Sample (Fictional District):</strong> This filled-in example for Oak Ridge Public Schools shows what a finished document looks like. Do not adopt it as-is; use the blank editable Family Launch Letters template for your district."
            "</div>"
        )
    else:
        body_parts.append(
            '<div class="top-note">'
            '<strong>How to use this template:</strong> Replace every highlighted blank like <mark class="blank">[Your district name]</mark> with your district\'s verified details, review with leadership and legal counsel, and save your district copy. Download the Word (.docx) version to edit in Microsoft Word or Google Docs.'
            "</div>"
        )

    first_h1_skipped = False
    for blk in blocks:
        btype = blk["type"]
        if btype == "heading":
            level = blk["level"]
            if level == 1 and not first_h1_skipped:
                first_h1_skipped = True
                continue
            tag = f"h{min(max(level, 2), 4)}"
            body_parts.append(f"<{tag}>{render_inline_html(blk['text'])}</{tag}>")
        elif btype == "paragraph":
            body_parts.append(f"<p>{render_inline_html(blk['text'])}</p>")
        elif btype == "hr":
            body_parts.append("<hr>")
        elif btype == "blockquote":
            q_text = "\n".join(blk["lines"]).strip()
            is_warning = bool(re.match(r"^\*\*(?:Not legal advice|Warning|Privacy Notice|Privacy Warning|Important|Key rule|Completed Sample)", q_text, re.IGNORECASE))
            cls = "callout callout--warn" if is_warning else "callout"
            paras: list[list[str]] = [[]]
            for ql in blk["lines"]:
                if ql.strip() == "":
                    if paras[-1]:
                        paras.append([])
                else:
                    paras[-1].append(ql.strip())
            paras = [p_l for p_l in paras if p_l]
            inner = []
            for p_lines in paras:
                if any(l.startswith("- ") for l in p_lines):
                    ul_buf = []
                    for sub_l in p_lines:
                        if sub_l.startswith("- "):
                            ul_buf.append(f"<li>{render_inline_html(sub_l[2:])}</li>")
                        else:
                            if ul_buf:
                                inner.append("<ul>" + "".join(ul_buf) + "</ul>")
                                ul_buf = []
                            inner.append(f"<p>{render_inline_html(sub_l)}</p>")
                    if ul_buf:
                        inner.append("<ul>" + "".join(ul_buf) + "</ul>")
                else:
                    inner.append("<p>" + "<br>".join(render_inline_html(x) for x in p_lines) + "</p>")
            body_parts.append(f'<div class="{cls}">{"".join(inner)}</div>')
        elif btype == "ul":
            lis = []
            for item in blk["items"]:
                if item["task"]:
                    box = "&#9745;" if item["checked"] else "&#9744;"
                    lis.append(f'<li class="task"><span class="box">{box}</span> {render_inline_html(item["text"])}</li>')
                else:
                    lis.append(f"<li>{render_inline_html(item['text'])}</li>")
            body_parts.append("<ul>" + "".join(lis) + "</ul>")
        elif btype == "ol":
            lis = [f"<li>{render_inline_html(item['text'])}</li>" for item in blk["items"]]
            body_parts.append("<ol>" + "".join(lis) + "</ol>")
        elif btype == "table":
            ths = "".join(f"<th>{render_inline_html(h)}</th>" for h in blk["header"])
            trs = []
            for row in blk["rows"]:
                tds = "".join(f"<td>{render_inline_html(c)}</td>" for c in row)
                trs.append(f"<tr>{tds}</tr>")
            body_parts.append(f"<table><thead><tr>{ths}</tr></thead><tbody>{''.join(trs)}</tbody></table>")
        elif btype == "code":
            body_parts.append(f"<pre>{html.escape(blk['text'])}</pre>")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{html.escape(doc_title)} | {html.escape(KIT_NAME)}</title>
<style>
  @page {{ size: letter portrait; margin: 0.65in 0.7in; }}
  * {{ box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  body {{
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Calibri, Arial, sans-serif;
    font-size: 10pt;
    line-height: 1.48;
    color: #1E293B;
    margin: 0;
  }}
  header.doc-head {{
    border-bottom: 2.5px solid #1E293B;
    padding-bottom: 10px;
    margin-bottom: 14px;
  }}
  .eyebrow {{
    font-size: 8.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #2E6F5E;
    margin-bottom: 4px;
  }}
  h1 {{ font-size: 18pt; line-height: 1.2; margin: 0; color: #1E293B; }}
  h2 {{
    font-size: 13pt;
    color: #1E293B;
    margin: 18px 0 7px;
    padding-bottom: 4px;
    border-bottom: 1px solid #E8E2D8;
    page-break-after: avoid;
    break-after: avoid;
  }}
  h3 {{ font-size: 11pt; color: #334155; margin: 13px 0 5px; page-break-after: avoid; break-after: avoid; }}
  h4 {{ font-size: 10pt; color: #963422; margin: 10px 0 4px; page-break-after: avoid; break-after: avoid; }}
  p {{ margin: 0 0 8px; }}
  ul, ol {{ margin: 0 0 9px; padding-left: 20px; }}
  li {{ margin-bottom: 4px; }}
  li.task {{ list-style: none; margin-left: -16px; }}
  li.task .box {{ color: #2E6F5E; font-weight: 700; margin-right: 4px; }}
  hr {{ border: 0; border-top: 1px solid #D6CFC4; margin: 14px 0; }}
  code {{
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 8.8pt;
    background: #F3EFE9;
    padding: 1px 4px;
    border-radius: 3px;
  }}
  pre {{
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 8.2pt;
    line-height: 1.35;
    background: #FAF8F5;
    border: 1px solid #D6CFC4;
    border-left: 4px solid #1E293B;
    padding: 10px 12px;
    border-radius: 4px;
    white-space: pre-wrap;
    page-break-inside: avoid;
    break-inside: avoid;
  }}
  mark.blank {{
    background: #FEF3C7;
    color: #963422;
    font-weight: 700;
    padding: 0 3px;
    border-radius: 3px;
    border: 1px solid #F5D08A;
  }}
  .top-note {{
    background: #EFF7F4;
    border: 1px solid #B8D9CE;
    border-left: 4px solid #2E6F5E;
    border-radius: 5px;
    padding: 9px 12px;
    font-size: 9.2pt;
    margin-bottom: 14px;
  }}
  .top-note--warn {{
    background: #FDF3F0;
    border-color: #ECC1B7;
    border-left-color: #B8432E;
  }}
  .callout {{
    background: #FAF8F5;
    border: 1px solid #D6CFC4;
    border-left: 4px solid #2E6F5E;
    border-radius: 5px;
    padding: 9px 12px;
    margin: 10px 0 12px;
    font-size: 9.5pt;
    page-break-inside: avoid;
    break-inside: avoid;
  }}
  .callout--warn {{
    background: #FDF3F0;
    border-color: #ECC1B7;
    border-left-color: #B8432E;
  }}
  .callout p:last-child, .callout ul:last-child {{ margin-bottom: 0; }}
  table {{
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px;
    font-size: 8.8pt;
    line-height: 1.38;
  }}
  thead {{ display: table-header-group; }}
  tr {{ page-break-inside: avoid; break-inside: avoid; }}
  th, td {{
    border: 1px solid #D6CFC4;
    padding: 5.5px 7px;
    text-align: left;
    vertical-align: top;
  }}
  th {{
    background: #1E293B;
    color: #FFFFFF;
    font-weight: 700;
  }}
  tbody tr:nth-child(even) {{ background: #FAF8F5; }}
  footer.doc-foot {{
    margin-top: 18px;
    padding-top: 8px;
    border-top: 1px solid #D6CFC4;
    font-size: 8pt;
    color: #4B5563;
    display: flex;
    justify-content: space-between;
  }}
</style>
</head>
<body>
  <header class="doc-head">
    <div class="eyebrow">{html.escape(KIT_NAME)} | Editable District Resource</div>
    <h1>{html.escape(doc_title)}</h1>
  </header>
  {"".join(body_parts)}
  <footer class="doc-foot">
    <span>{html.escape(KIT_NAME)}</span>
    <span>Open-Source Content: CC BY 4.0 | Not legal advice</span>
  </footer>
</body>
</html>
"""


def build_pdf(doc_title: str, blocks: list[dict], out_pdf: Path, tmp_dir: Path, is_sample: bool = False) -> None:
    """Render clean PDF using headless Microsoft Edge with zero header/footer paths."""
    if not os.path.exists(EDGE_BIN):
        raise FileNotFoundError(f"Microsoft Edge not found at {EDGE_BIN}")

    html_content = blocks_to_pdf_html(doc_title, blocks, is_sample=is_sample)
    tmp_html = tmp_dir / f"{out_pdf.stem}.html"
    tmp_html.write_text(html_content, encoding="utf-8")
    out_pdf.parent.mkdir(parents=True, exist_ok=True)

    subprocess.run(
        [
            EDGE_BIN,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--run-all-compositor-stages-before-draw",
            "--print-to-pdf-no-header",
            "--no-pdf-header-footer",
            f"--print-to-pdf={out_pdf}",
            f"file://{tmp_html}",
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


# ----------------------------------------------------------------------------
# Excel (.xlsx) Builder
# ----------------------------------------------------------------------------

def build_xlsx(csv_path: Path, out_xlsx: Path, sheet_title: str) -> None:
    """Convert a CSV tracker into a formatted Excel workbook."""
    wb = Workbook()
    ws = wb.active
    ws.title = sheet_title[:31]

    header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
    zebra_fill = PatternFill(start_color="FAF8F5", end_color="FAF8F5", fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    body_font = Font(name="Calibri", size=10, color="1E293B")
    thin_side = Side(style="thin", color="D6CFC4")
    cell_border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)

    with csv_path.open("r", encoding="utf-8", newline="") as fh:
        reader = list(csv.reader(fh))

    if not reader:
        raise ValueError(f"Empty CSV file: {csv_path}")

    col_count = len(reader[0])
    col_widths = [12] * col_count

    for r_idx, row in enumerate(reader, start=1):
        max_lines = 1
        for c_idx in range(1, col_count + 1):
            raw_val = row[c_idx - 1] if c_idx - 1 < len(row) else ""
            val = sanitize_dashes(raw_val)
            cell = ws.cell(row=r_idx, column=c_idx, value=val)
            cell.border = cell_border
            if r_idx == 1:
                display_header = val.replace("_", " ").title()
                cell.value = display_header
                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
                col_widths[c_idx - 1] = max(col_widths[c_idx - 1], min(len(display_header) + 4, 48))
            else:
                cell.font = body_font
                if r_idx % 2 == 1:
                    cell.fill = zebra_fill
                cell.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
                col_widths[c_idx - 1] = max(col_widths[c_idx - 1], min(len(val) + 3, 52))

        if r_idx == 1:
            ws.row_dimensions[r_idx].height = 28

    # Apply column widths and estimate wrapped row heights
    for c_idx, width in enumerate(col_widths, start=1):
        ws.column_dimensions[get_column_letter(c_idx)].width = width

    for r_idx in range(2, len(reader) + 1):
        max_lines = 1
        for c_idx in range(1, col_count + 1):
            val = str(ws.cell(row=r_idx, column=c_idx).value or "")
            eff_width = max(col_widths[c_idx - 1] - 3, 10)
            lines = sum(max(1, math.ceil(len(part) / eff_width)) for part in val.splitlines() or [""])
            max_lines = max(max_lines, lines)
        ws.row_dimensions[r_idx].height = max(20, min(max_lines * 14.5 + 6, 180))

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(col_count)}{len(reader)}"
    ws.sheet_view.showGridLines = True

    out_xlsx.parent.mkdir(parents=True, exist_ok=True)
    wb.save(str(out_xlsx))


# ----------------------------------------------------------------------------
# ZIP Builders
# ----------------------------------------------------------------------------

AI_README_TEXT = """PHONE-FREE SCHOOLS IMPLEMENTATION KIT - AI PROMPT BUNDLE
=========================================================

Use these clean kit Markdown files with your district-approved AI assistant
to speed up drafting board policies, family letters, FAQs, and staff training.

STRICT STUDENT-PRIVACY RULES (READ FIRST)
-----------------------------------------
1. NEVER upload, paste, or enter student names, student IDs, IEPs, Section 504
   plans, Individualized Healthcare Plans (IHPs), medical records, health notes,
   or student discipline logs into any AI tool.
2. Use ONLY district-approved education or enterprise AI accounts where model
   training on uploaded files is disabled.
3. Humans review all output: verify every state statute, effective date,
   IDEA/Section 504/ADA Title II protection, and family translation before use.

FILES INCLUDED IN THIS BUNDLE
-----------------------------
- board-policy-template.md (Default first document)
- family-launch-letters.md
- medical-iep-exception-form.md
- policy-options-and-templates.md
- family-communication-and-faq.md
- medical-iep-exception-workflows.md
- staff-enforcement-guide.md
- state-law-tracker.md (52-jurisdiction reference tracker)
- rollout-90-day-checklist.csv (90-day launch milestones)

FOUR QUICK-START COPY-PASTE PROMPTS (5 MINUTES)
-----------------------------------------------

PROMPT 1: Adapt the Board Policy Template to Your State
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Use only the uploaded Phone-Free Schools Implementation Kit files
(board-policy-template.md, policy-options-and-templates.md,
medical-iep-exception-workflows.md, and state-law-tracker.md).
Do not invent statutory citations or commercial vendor names.

Adapt board-policy-template.md for a K-12 public school district in
[Your state name] serving grades [Your grade bands, e.g., K-5, 6-8, 9-12]
using the [Your policy model, e.g., Bell-to-Bell] model and
[Your campus storage method, e.g., student lockers or backpacks].
Preserve all IDEA, Section 504, ADA Title II, and restorative enforcement
protections, keep unconfirmed details as [Your ...] blanks, and end with
a short checklist of items for district legal counsel to verify.


PROMPT 2: Draft Your 60-Day Family Launch Letter and FAQ
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Use only the uploaded Phone-Free Schools Implementation Kit files
(family-launch-letters.md and family-communication-and-faq.md).

Localize the 60-day Family Announcement Letter and 6 core Family FAQ answers
for [Your district name] starting [Effective date], using [Your policy model],
[Your campus storage method], and [Your emergency notification system].
Write in warm, plain language (Grade 6 to 8 reading level) ready for human
translation, and keep unconfirmed phone numbers or web addresses as [Your ...]
blanks.


PROMPT 3: Create a 10-Minute School Board Study-Session Briefing
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Use only the uploaded Phone-Free Schools Implementation Kit files
(policy-options-and-templates.md and state-law-tracker.md).

Draft a concise 6-slide school board briefing comparing Bell-to-Bell,
Instructional-Time-Only, and Grade-Banded models for [Your district name]
in [Your state name]. Include a vendor-neutral comparison of two storage
options ([Option 1] vs. [Option 2]), one slide on medical/IEP safeguards,
and 4 decision questions for the board.


PROMPT 4: Build 15-Minute Staff PD Role-Play Scenarios
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Use only the uploaded Phone-Free Schools Implementation Kit files
(staff-enforcement-guide.md and medical-iep-exception-workflows.md).
Never use real student or staff names.

Write 4 short staff training role-play scenarios for [Your school level,
e.g., middle and high school] teachers and substitutes covering a first
reminder, a second reminder, a calm refusal handoff without physical contact,
and honoring a discreet Authorized Device Pass. Include the exact neutral
scripts from staff-enforcement-guide.md and 2 debrief questions per scenario.
"""


def build_zips(core_docx_paths: list[Path]) -> None:
    """Build the Starter Word Kit ZIP and the AI Prompt Bundle ZIP."""
    DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Starter Word Kit ZIP: ONLY the core .docx files at root (no folders, no md)
    starter_zip = DOWNLOADS_DIR / STARTER_ZIP_NAME
    with zipfile.ZipFile(starter_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for docx_path in core_docx_paths:
            zf.write(docx_path, arcname=docx_path.name)

    # 2. AI Prompt Bundle ZIP: core Markdown templates + reference tracker + README-AI-PROMPTS.txt
    ai_zip = DOWNLOADS_DIR / AI_BUNDLE_ZIP_NAME
    bundle_files = [ROOT / rel for rel, _ in CORE_TEMPLATES] + [
        ROOT / "docs/state-law-tracker.md",
        ROOT / "templates/rollout-90-day-checklist.csv",
    ]
    with zipfile.ZipFile(ai_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("README-AI-PROMPTS.txt", sanitize_dashes(AI_README_TEXT).strip() + "\n")
        for fpath in bundle_files:
            if fpath.exists():
                zf.write(fpath, arcname=fpath.name)


def main() -> None:
    WORD_DIR.mkdir(parents=True, exist_ok=True)
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    EXCEL_DIR.mkdir(parents=True, exist_ok=True)

    core_docx_paths: list[Path] = []

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)

        print(f"Building {len(CORE_TEMPLATES)} core Word (.docx) and PDF files...")
        for rel_md, slug in CORE_TEMPLATES:
            md_path = ROOT / rel_md
            if not md_path.exists():
                raise FileNotFoundError(f"Missing core template: {rel_md}")
            out_docx = WORD_DIR / f"{slug}.docx"
            out_pdf = PDF_DIR / f"{slug}.pdf"
            title, blocks = build_docx(md_path, out_docx, is_sample=False)
            build_pdf(title, blocks, out_pdf, tmp_dir, is_sample=False)
            core_docx_paths.append(out_docx)
            print(f"  built {slug}.docx and {slug}.pdf")

        for rel_md, slug in SAMPLE_DOCS:
            md_path = ROOT / rel_md
            if md_path.exists():
                out_docx = WORD_DIR / f"{slug}.docx"
                out_pdf = PDF_DIR / f"{slug}.pdf"
                title, blocks = build_docx(md_path, out_docx, is_sample=True)
                build_pdf(title, blocks, out_pdf, tmp_dir, is_sample=True)
                print(f"  built sample {slug}.docx and {slug}.pdf")

    print(f"Building {len(CSV_SHEETS)} Excel (.xlsx) workbooks...")
    for rel_csv, slug, sheet_title in CSV_SHEETS:
        csv_path = ROOT / rel_csv
        if not csv_path.exists():
            raise FileNotFoundError(f"Missing CSV file: {rel_csv}")
        out_xlsx = EXCEL_DIR / f"{slug}.xlsx"
        build_xlsx(csv_path, out_xlsx, sheet_title)
        print(f"  built {slug}.xlsx")

    print("Building Starter Word Kit ZIP and AI Prompt Bundle ZIP...")
    build_zips(core_docx_paths)
    print(f"  built {STARTER_ZIP_NAME} ({len(core_docx_paths)} Word files)")
    print(f"  built {AI_BUNDLE_ZIP_NAME}")
    print("All downloads built successfully.")



def check_drive_copy_mapping() -> None:
    """Warn when a downloadable template has no Google Drive copy mapped.

    The Google Docs and Google Sheets copy links come from
    data/google-drive-copies.json. Completed sample documents are not hosted in Drive.
    """
    import json

    mapping_path = ROOT / "data" / "google-drive-copies.json"
    if not mapping_path.exists():
        print("WARNING: data/google-drive-copies.json is missing; no Google Drive copy links can be built.")
        return
    mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
    docs = set((mapping.get("docs") or {}).keys())
    sheets = set((mapping.get("sheets") or {}).keys())
    word_dir = DOWNLOADS_DIR / "word"
    excel_dir = DOWNLOADS_DIR / "excel"
    word = {p.stem for p in word_dir.glob("*.docx") if not p.stem.startswith("sample-")} if word_dir.exists() else set()
    excel = {p.stem for p in excel_dir.glob("*.xlsx")} if excel_dir.exists() else set()
    problems = []
    for slug in sorted(word - docs):
        problems.append(f"Word template '{slug}' has no Google Doc ID in data/google-drive-copies.json")
    for slug in sorted(excel - sheets):
        problems.append(f"Excel tracker '{slug}' has no Google Sheet ID in data/google-drive-copies.json")
    for slug in sorted(docs - word):
        problems.append(f"Google Doc mapping '{slug}' has no matching downloads/word/{slug}.docx")
    for slug in sorted(sheets - excel):
        problems.append(f"Google Sheet mapping '{slug}' has no matching downloads/excel/{slug}.xlsx")
    for kind in ("docs", "sheets"):
        for slug, entry in (mapping.get(kind) or {}).items():
            if not (entry or {}).get("id"):
                problems.append(f"Mapping '{slug}' has an empty Drive ID")
    if problems:
        for p in problems:
            print(f"WARNING: {p}")
        print("WARNING: Update the Drive copies and data/google-drive-copies.json (see AGENTS.md).")
    else:
        print(f"Google Drive copy mapping OK: {len(docs)} Docs and {len(sheets)} Sheets mapped.")

if __name__ == "__main__":
    try:
        main()
        check_drive_copy_mapping()
    except Exception as exc:
        print(f"Download build failed: {exc}", file=sys.stderr)
        sys.exit(1)
