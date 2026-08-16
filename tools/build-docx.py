#!/usr/bin/env python3
"""
Build docs/model-note.docx from docs/model-note.md.

Pandoc converts the LaTeX maths to OMML, which is Word's native equation format,
so every equation in the output opens in the equation editor. Pandoc's OOXML is
not quite schema-valid however -- it emits several property blocks with their
children out of the order the schema mandates -- so the raw output is unpacked,
repaired and repacked here. Word tolerates the unrepaired file; stricter
consumers and validators do not.

Requires: pandoc on PATH, Python 3.8+. No other dependencies.

    python3 tools/build-docx.py
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "docs", "model-note.md")
OUT = os.path.join(ROOT, "docs", "model-note.docx")

# ---- schema-mandated child order for the blocks pandoc gets wrong ----------
ORDERS = {
    "w:tcPr": ["w:cnfStyle", "w:tcW", "w:gridSpan", "w:hMerge", "w:vMerge", "w:tcBorders",
               "w:shd", "w:noWrap", "w:tcMar", "w:textDirection", "w:tcFitText", "w:vAlign",
               "w:hideMark"],
    "w:tblPr": ["w:tblStyle", "w:tblpPr", "w:tblOverlap", "w:bidiVisual",
                "w:tblStyleRowBandSize", "w:tblStyleColBandSize", "w:tblW", "w:jc",
                "w:tblCellSpacing", "w:tblInd", "w:tblBorders", "w:shd", "w:tblLayout",
                "w:tblCellMar", "w:tblLook"],
    "w:pPr": ["w:pStyle", "w:keepNext", "w:keepLines", "w:pageBreakBefore", "w:framePr",
              "w:widowControl", "w:numPr", "w:suppressLineNumbers", "w:pBdr", "w:shd",
              "w:tabs", "w:suppressAutoHyphens", "w:kinsoku", "w:wordWrap",
              "w:overflowPunct", "w:topLinePunct", "w:autoSpaceDE", "w:autoSpaceDN",
              "w:bidi", "w:adjustRightInd", "w:snapToGrid", "w:spacing", "w:ind",
              "w:contextualSpacing", "w:mirrorIndents", "w:suppressOverlap", "w:jc",
              "w:textDirection", "w:textAlignment", "w:textboxTightWrap", "w:outlineLvl",
              "w:divId", "w:cnfStyle", "w:rPr", "w:sectPr", "w:pPrChange"],
    "w:style": ["w:name", "w:aliases", "w:basedOn", "w:next", "w:link", "w:autoRedefine",
                "w:hidden", "w:uiPriority", "w:semiHidden", "w:unhideWhenUsed", "w:qFormat",
                "w:locked", "w:personal", "w:personalCompose", "w:personalReply", "w:rsid",
                "w:pPr", "w:rPr", "w:tblPr", "w:trPr", "w:tcPr", "w:tblStylePr"],
}

TOK = re.compile(
    r"<(?P<n>[\w:]+)(?P<a>[^>]*?)/>|<(?P<n2>[\w:]+)(?P<a2>[^>]*?)>(?P<b>.*?)</(?P=n2)>", re.S)

SETTINGS = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
    '<w:defaultTabStop w:val="720"/>'
    '<w:characterSpacingControl w:val="doNotCompress"/>'
    '<w:updateFields w:val="true"/>'   # makes Word populate the table of contents on open
    "</w:settings>"
)


def reorder(xml, container):
    order = ORDERS[container]

    def rep(m):
        head, inner = m.group(1) or "", m.group(2)
        toks, pos = [], 0
        for t in TOK.finditer(inner):
            if t.start() < pos:
                continue
            toks.append(t.group(0))
            pos = t.end()
        leftover = inner
        for t in toks:
            leftover = leftover.replace(t, "", 1)
        if leftover.strip():          # unrecognised content: leave well alone
            return m.group(0)

        def key(tok):
            name = re.match(r"<([\w:]+)", tok).group(1)
            return order.index(name) if name in order else len(order)

        return "<%s%s>%s</%s>" % (container, head, "".join(sorted(toks, key=key)), container)

    return re.sub(r"<%s(\s[^>]*?)?>(.*?)</%s>" % (container, container), rep, xml, flags=re.S)


def repair(tmp):
    doc = os.path.join(tmp, "word", "document.xml")
    xml = open(doc, encoding="utf-8").read()
    # inside a delimiter, sepChr must precede endChr
    xml = re.sub(r"(<m:endChr[^>]*/>)\s*(<m:sepChr[^>]*/>)", r"\2\1", xml)
    for c in ("w:tcPr", "w:tblPr", "w:pPr"):
        xml = reorder(xml, c)
    open(doc, "w", encoding="utf-8").write(xml)

    sty = os.path.join(tmp, "word", "styles.xml")
    xml = open(sty, encoding="utf-8").read()
    # pandoc's reference styles carry a stray '>' inside one rPr
    xml = re.sub(r"<w:rPr>(.*?)</w:rPr>",
                 lambda m: "<w:rPr>" + re.sub(r"&gt;|&lt;", "", m.group(1)) + "</w:rPr>",
                 xml, flags=re.S)
    for c in ("w:tcPr", "w:tblPr", "w:pPr", "w:style"):
        xml = reorder(xml, c)
    open(sty, "w", encoding="utf-8").write(xml)

    num = os.path.join(tmp, "word", "numbering.xml")
    if os.path.exists(num):
        xml = open(num, encoding="utf-8").read()
        xml = re.sub(r'<w:nsid w:val="([0-9A-Fa-f]+)"\s*/>',
                     lambda m: '<w:nsid w:val="%s"/>' % m.group(1).rjust(8, "0")[:8], xml)
        open(num, "w", encoding="utf-8").write(xml)

    open(os.path.join(tmp, "word", "settings.xml"), "w", encoding="utf-8").write(SETTINGS)


def main():
    if not shutil.which("pandoc"):
        sys.exit("build-docx: pandoc not found on PATH (https://pandoc.org/installing.html)")

    # the extension matters: pandoc deduces the output format from it
    tmp_docx = OUT.replace(".docx", ".build.docx")
    subprocess.run(["pandoc", SRC, "-o", tmp_docx, "-t", "docx",
                    "--toc", "--toc-depth=2", "--number-sections"], check=True)

    with tempfile.TemporaryDirectory() as tmp:
        with zipfile.ZipFile(tmp_docx) as z:
            names = z.namelist()
            z.extractall(tmp)
        repair(tmp)
        with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
            for name in names:                      # preserve part order
                z.write(os.path.join(tmp, name), name)
    os.remove(tmp_docx)

    with zipfile.ZipFile(OUT) as z:
        body = z.read("word/document.xml").decode("utf-8")
    print("build-docx: wrote %s" % os.path.relpath(OUT, ROOT))
    print("            %d equation objects, %d images"
          % (body.count("<m:oMath>"), len([n for n in zipfile.ZipFile(OUT).namelist()
                                           if n.startswith("word/media/")])))


if __name__ == "__main__":
    main()
