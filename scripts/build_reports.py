#!/usr/bin/env python3
"""Render Mermaid diagrams and build submission PDFs for ACCI reports."""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path("/workspace")
REPORT = ROOT / "Report"
DIAG = REPORT / "diagrams"
OUT_HTML = REPORT / "build"


def render_mermaid() -> None:
    mmd_files = sorted(DIAG.glob("*.mmd"))
    if not mmd_files:
        print("No mermaid files found")
        return
    for mmd in mmd_files:
        png = mmd.with_suffix(".png")
        print(f"Rendering {mmd.name} -> {png.name}")
        cmd = [
            "npx",
            "-y",
            "@mermaid-js/mermaid-cli@11.4.2",
            "-i",
            str(mmd),
            "-o",
            str(png),
            "-b",
            "white",
            "-s",
            "2",
        ]
        subprocess.run(cmd, check=True)


def md_to_html(md_path: Path, title: str) -> Path:
    import markdown as md

    OUT_HTML.mkdir(parents=True, exist_ok=True)
    text = md_path.read_text(encoding="utf-8")
    # Point images to absolute file URIs for weasyprint
    def repl_img(match: re.Match[str]) -> str:
        alt, src = match.group(1), match.group(2)
        if src.startswith("diagrams/"):
            abs_src = (REPORT / src).resolve().as_uri()
            return f'![{alt}]({abs_src})'
        return match.group(0)

    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", repl_img, text)
    body = md.markdown(
        text,
        extensions=["tables", "fenced_code", "toc", "nl2br"],
    )
    css = """
    @page { size: A4; margin: 18mm 16mm 18mm 16mm; }
    body { font-family: 'Noto Sans', 'DejaVu Sans', sans-serif; font-size: 11pt; color: #1a1a1a; line-height: 1.45; }
    h1 { font-size: 18pt; color: #0f5c4c; page-break-before: always; }
    h1:first-of-type { page-break-before: avoid; }
    h2 { font-size: 14pt; color: #0f5c4c; margin-top: 1.2em; border-bottom: 1px solid #c9c1b5; padding-bottom: .2em; }
    h3 { font-size: 12pt; color: #184e45; }
    table { border-collapse: collapse; width: 100%; margin: .8em 0 1em; font-size: 10pt; }
    th, td { border: 1px solid #b7b1a7; padding: 5px 7px; vertical-align: top; }
    th { background: #e8f2ef; }
    code, pre { font-family: 'DejaVu Sans Mono', monospace; font-size: 9pt; }
    pre { background: #f6f3ee; padding: 10px; border: 1px solid #ddd; white-space: pre-wrap; }
    img { max-width: 100%; height: auto; display: block; margin: 10px auto; page-break-inside: avoid; }
    blockquote { border-left: 3px solid #0f5c4c; margin-left: 0; padding-left: 10px; color: #333; }
    """
    html = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>{title}</title>
<style>{css}</style></head><body>{body}</body></html>"""
    out = OUT_HTML / (md_path.stem + ".html")
    out.write_text(html, encoding="utf-8")
    return out


def html_to_pdf(html_path: Path, pdf_path: Path) -> None:
    from weasyprint import HTML

    print(f"PDF {html_path.name} -> {pdf_path.name}")
    HTML(filename=str(html_path)).write_pdf(str(pdf_path))


def main() -> int:
    render_mermaid()
    mapping = [
        (REPORT / "GD1_BaoCao_Chuan.md", "Báo cáo GĐ1 ACCI", REPORT / "GD1_BaoCao_Chuan.pdf"),
        (REPORT / "GD2_BaoCao_Chuan.md", "Báo cáo GĐ2 ACCI", REPORT / "GD2_BaoCao_Chuan.pdf"),
    ]
    for md_path, title, pdf_path in mapping:
        html_path = md_to_html(md_path, title)
        html_to_pdf(html_path, pdf_path)
    print("Done.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
