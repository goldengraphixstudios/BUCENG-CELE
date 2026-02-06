import json
import os
import re
import zipfile
from datetime import datetime
from pathlib import Path
import xml.etree.ElementTree as ET

import docx

ROOT = Path(r"C:\Users\AJHAY\Desktop\BU Website")
DOCX_PATH = ROOT / "sample.docx"
OUT_JSON = ROOT / "data" / "bu-ce-library.json"
OUT_MEDIA_DIR = ROOT / "public" / "media"
XML_PATH = ROOT / "_docx_extract" / "word" / "document.xml"
RELS_PATH = ROOT / "_docx_extract" / "word" / "_rels" / "document.xml.rels"

OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
OUT_MEDIA_DIR.mkdir(parents=True, exist_ok=True)

# Extract images from DOCX
with zipfile.ZipFile(DOCX_PATH, "r") as z:
    for name in z.namelist():
        if name.startswith("word/media/"):
            basename = os.path.basename(name)
            out_path = OUT_MEDIA_DIR / basename
            if not out_path.exists():
                with z.open(name) as src, open(out_path, "wb") as dst:
                    dst.write(src.read())

# Topic metadata from header and core props
_doc = docx.Document(DOCX_PATH)
header_title = None
for section in _doc.sections:
    for p in section.header.paragraphs:
        if p.text.strip():
            header_title = p.text.strip()
            break
    if header_title:
        break

core = _doc.core_properties
if core.modified:
    topic_date = core.modified.date().isoformat()
else:
    topic_date = datetime.now().date().isoformat()

TOPIC_TITLE = header_title or "Fundamentals of Fluid Flow"
TOPIC_ID = re.sub(r"[^a-z0-9]+", "-", TOPIC_TITLE.lower()).strip("-")
FIELD = "Fluid Mechanics"

# Parse document.xml for structured content
xml = XML_PATH.read_text(encoding="utf-8")
rels_xml = RELS_PATH.read_text(encoding="utf-8")

ns = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "m": "http://schemas.openxmlformats.org/officeDocument/2006/math",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}

root = ET.fromstring(xml)
rels_root = ET.fromstring(rels_xml)

# Map relationship IDs to media paths
rel_map = {}
for rel in rels_root.findall(".//{http://schemas.openxmlformats.org/package/2006/relationships}Relationship"):
    r_id = rel.get("Id")
    target = rel.get("Target")
    if r_id and target and target.startswith("media/"):
        rel_map[r_id] = "/media/" + os.path.basename(target)


def sanitize_math(value: str) -> str:
    if not value:
        return value
    value = value.replace("%", "\\%")
    value = value.replace("\\mathbit", "\\mathbf")
    value = re.sub(r"\\rho(?=[A-Za-z])", r"\\rho ", value)
    value = re.sub(r"\\delta(?=[A-Za-z])", r"\\delta ", value)
    value = re.sub(
        r"\\\{\s*([A-Za-z]+)\s*\}",
        lambda match: f" {match.group(1)}",
        value,
    )
    value = re.sub(r"\\\s+", " ", value)
    return value


def extract_text_with_math(p):
    tokens = []

    def walk(node, in_math=False):
        tag = node.tag
        if tag.endswith("}oMath") or tag.endswith("}oMathPara"):
            in_math = True
        if tag.endswith("}t") and node.text:
            if in_math:
                tokens.append(("math", node.text))
            else:
                tokens.append(("text", node.text))
        if tag.endswith("}tab"):
            tokens.append(("text", " "))
        for child in list(node):
            walk(child, in_math)

    walk(p, False)

    if not tokens:
        return ""

    parts = []
    for kind, val in tokens:
        if not val:
            continue
        if parts and parts[-1][0] == kind:
            parts[-1] = (kind, parts[-1][1] + val)
        else:
            parts.append((kind, val))

    parts = [(kind, sanitize_math(val)) for kind, val in parts]
    text_only = all(kind == "math" for kind, _ in parts)
    out = ""
    for kind, val in parts:
        if kind == "text":
            out += val
        else:
            out += f"${val}$" if not text_only else val
    if text_only:
        out = f"$${out}$$"
    return out.strip()


def dedupe_consecutive(lines):
    deduped = []
    prev = None
    for line in lines:
        if line != prev:
            deduped.append(line)
        prev = line
    return deduped


def extract_textbox_lines():
    lines = []

    def walk(node, in_textbox=False):
        if node.tag.endswith("}txbxContent"):
            in_textbox = True
        if node.tag.endswith("}p") and in_textbox:
            text = extract_text_with_math(node)
            if text:
                lines.append(text)
        for child in list(node):
            walk(child, in_textbox)

    walk(root)
    return dedupe_consecutive([line.strip() for line in lines if line.strip()])


def extract_body_paragraphs():
    body = root.find(".//w:body", ns)
    paragraphs = []
    for child in list(body):
        if not child.tag.endswith("}p"):
            continue
        text = extract_text_with_math(child)
        images = []
        for blip in child.findall(".//a:blip", ns):
            r_id = blip.get(f"{{{ns['r']}}}embed")
            if r_id and r_id in rel_map:
                images.append(rel_map[r_id])
        if text or images:
            paragraphs.append({
                "text": text.strip(),
                "images": images,
            })
    return paragraphs


def split_markers(paragraphs):
    split_paras = []
    for para in paragraphs:
        text = para["text"]
        images = list(para["images"])
        if not text:
            split_paras.append(para)
            continue
        parts = [p for p in re.split(r"(Given:|Required:|Solution:)", text) if p]
        if len(parts) == 1:
            split_paras.append(para)
            continue
        first = True
        for part in parts:
            part = part.strip()
            if not part:
                continue
            entry = {
                "text": part,
                "images": images if first else [],
            }
            split_paras.append(entry)
            first = False
    return split_paras


textbox_lines = extract_textbox_lines()

# Build situation blocks (line + tasks from text boxes)
situation_blocks = []
seen = set()
current = None
for line in textbox_lines:
    match = re.match(r"Situation\s+(\d+)", line)
    if match:
        num = int(match.group(1))
        if num in seen:
            current = None
            continue
        seen.add(num)
        current = {"num": num, "line": line, "tasks": []}
        situation_blocks.append(current)
        continue
    if current is not None:
        current["tasks"].append(line)

# Map images to situations based on nearest preceding situation in body flow
image_map = {}
current_num = None
body_paragraphs_raw = extract_body_paragraphs()
for para in body_paragraphs_raw:
    text = para["text"]
    match = re.search(r"Situation\s+(\d+)", text)
    if match:
        current_num = int(match.group(1))
    if para["images"]:
        if current_num is not None:
            image_map.setdefault(current_num, []).extend(para["images"])

body_paragraphs = split_markers(body_paragraphs_raw)

given_indices = [i for i, p in enumerate(body_paragraphs) if p["text"] == "Given:"]

questions = []


def finalize_question(q):
    if not q:
        return None

    def normalize_lines(lines):
        return dedupe_consecutive([ln for ln in lines if ln])

    situation = q.get("situation", "").strip()
    tasks = normalize_lines(q.get("tasks", []))
    given = normalize_lines(q.get("given", []))
    required = normalize_lines(q.get("required", []))
    solution = normalize_lines(q.get("solution", []))

    lines = []
    if situation:
        lines.append(situation)
    if tasks:
        lines.append("Tasks:")
        lines.extend([f"- {line}" for line in tasks])
    if given:
        lines.append("Given:")
        lines.extend([f"- {line}" for line in given])
    if required:
        lines.append("Required:")
        lines.extend([f"- {line}" for line in required])

    question_text = "\n".join(lines).strip()

    media = []
    for m in q.get("media", []):
        if m not in media:
            media.append(m)

    return {
        "questionText": question_text,
        "media": media,
        "solutionText": "",
        "solutionSteps": solution,
    }


for idx, start in enumerate(given_indices):
    end = given_indices[idx + 1] if idx + 1 < len(given_indices) else len(body_paragraphs)
    block = body_paragraphs[start:end]

    block_info = situation_blocks[idx] if idx < len(situation_blocks) else {"line": "", "tasks": [], "num": None}
    num = block_info.get("num")

    current = {
        "situation": block_info["line"],
        "tasks": block_info.get("tasks", []),
        "given": [],
        "required": [],
        "solution": [],
        "media": image_map.get(num, []),
    }

    state = "given"
    for para in block:
        text = para["text"]
        if text.startswith("Situation"):
            continue
        if text == "Given:":
            state = "given"
            continue
        if text == "Required:":
            state = "required"
            continue
        if text == "Solution:":
            state = "solution"
            continue

        if state == "given":
            current["given"].append(text)
        elif state == "required":
            current["required"].append(text)
        elif state == "solution":
            current["solution"].append(text)

    block_payload = finalize_question(current)
    if block_payload:
        questions.append(block_payload)

# Assign IDs
question_payload = []
for idx, q in enumerate(questions, start=1):
    match = re.search(r"Situation\s+(\d+)", q["questionText"])
    if match:
        number = int(match.group(1))
        question_id = f"{TOPIC_ID}-s{number:02d}"
    else:
        question_id = f"{TOPIC_ID}-{idx:03d}"
    question_payload.append({
        "questionId": question_id,
        "date": topic_date,
        **q,
    })

payload = {
    "topics": [
        {
            "topicId": TOPIC_ID,
            "topicTitle": TOPIC_TITLE,
            "field": FIELD,
            "date": topic_date,
            "questions": question_payload,
        }
    ]
}

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)

print(f"Wrote {OUT_JSON} with {len(question_payload)} questions")
