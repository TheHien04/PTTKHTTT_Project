// Internal DOCX exporter for the canonical Markdown report.
// Run from the Codex Node runtime with `nodeRepl.cwd` available.
(async () => {
  const [{ marked }, dx, fs, path] = await Promise.all([
    import("marked"),
    import("docx"),
    import("node:fs/promises"),
    import("node:path"),
  ]);
  const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    WidthType, AlignmentType, BorderStyle, VerticalAlign, HeadingLevel,
    Header, Footer,
  } = dx;
  const root = nodeRepl.cwd;
  const markdown = await fs.readFile(path.join(root, "Report/ACCI_Bao_cao_do_an_Final.md"), "utf8");
  const tokens = marked.lexer(markdown);
  const children = [];
  const NAVY = "173F4A";
  const TEAL = "176D6B";
  const GRID = "D9E2E5";

  function plain(value) {
    return String(value || "")
      .replace(/<br\s*\/?\s*>/gi, " / ")
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\\\|/g, "|");
  }

  function inline(value) {
    const output = [];
    const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    let cursor = 0;
    let match;
    while ((match = pattern.exec(value))) {
      if (match.index > cursor) output.push(new TextRun({ text: plain(value.slice(cursor, match.index)) }));
      const token = match[0];
      if (token.startsWith("**")) output.push(new TextRun({ text: plain(token.slice(2, -2)), bold: true }));
      else if (token.startsWith("*")) output.push(new TextRun({ text: plain(token.slice(1, -1)), italics: true }));
      else if (token.startsWith("`")) output.push(new TextRun({ text: token.slice(1, -1), font: "Menlo", size: 18, color: "37515B" }));
      else {
        const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        output.push(new TextRun({ text: plain(link?.[1] || token), color: TEAL, underline: { color: TEAL } }));
      }
      cursor = pattern.lastIndex;
    }
    if (cursor < value.length) output.push(new TextRun({ text: plain(value.slice(cursor)) }));
    return output.length ? output : [new TextRun({ text: plain(value) })];
  }

  function paragraph(content, options = {}) {
    return new Paragraph({ children: Array.isArray(content) ? content : inline(content), ...options });
  }

  function table(token) {
    const matrix = [token.header, ...token.rows];
    const columns = matrix[0].length;
    const cellWidth = Math.floor(9360 / columns);
    const borders = {
      top: { style: BorderStyle.SINGLE, size: 4, color: GRID },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: GRID },
      left: { style: BorderStyle.SINGLE, size: 4, color: GRID },
      right: { style: BorderStyle.SINGLE, size: 4, color: GRID },
      insideH: { style: BorderStyle.SINGLE, size: 4, color: GRID },
      insideV: { style: BorderStyle.SINGLE, size: 4, color: GRID },
    };
    return new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: Array(columns).fill(cellWidth),
      borders,
      rows: matrix.map((row, rowIndex) => new TableRow({
        cantSplit: true,
        children: row.map((cell) => new TableCell({
          width: { size: cellWidth, type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          shading: rowIndex === 0
            ? { fill: NAVY, type: "clear" }
            : { fill: rowIndex % 2 === 0 ? "F5F8F8" : "FFFFFF", type: "clear" },
          margins: { top: 90, bottom: 90, left: 100, right: 100 },
          children: [new Paragraph({
            spacing: { after: 0, line: 245 },
            children: [new TextRun({
              text: plain(cell.text || cell),
              bold: rowIndex === 0,
              color: rowIndex === 0 ? "FFFFFF" : "20343A",
              size: 18,
              font: "Aptos",
            })],
          })],
        })),
      })),
    });
  }

  children.push(paragraph("TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN", {
    alignment: AlignmentType.CENTER,
    spacing: { before: 1800, after: 70 },
    children: [new TextRun({ text: "TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN", bold: true, size: 26, font: "Aptos" })],
  }));
  children.push(paragraph("ĐẠI HỌC QUỐC GIA TP. HỒ CHÍ MINH", {
    alignment: AlignmentType.CENTER,
    spacing: { after: 1500 },
    children: [new TextRun({ text: "ĐẠI HỌC QUỐC GIA TP. HỒ CHÍ MINH", size: 22, font: "Aptos" })],
  }));
  children.push(paragraph("BÁO CÁO ĐỒ ÁN THỰC HÀNH", {
    alignment: AlignmentType.CENTER,
    spacing: { before: 500, after: 100 },
    children: [new TextRun({ text: "BÁO CÁO ĐỒ ÁN THỰC HÀNH", bold: true, size: 34, font: "Aptos Display" })],
  }));
  children.push(paragraph("PHÂN TÍCH THIẾT KẾ HỆ THỐNG THÔNG TIN · TH2012", {
    alignment: AlignmentType.CENTER,
    spacing: { after: 1000 },
    children: [new TextRun({ text: "PHÂN TÍCH THIẾT KẾ HỆ THỐNG THÔNG TIN · TH2012", bold: true, size: 22, color: TEAL, font: "Aptos" })],
  }));
  children.push(paragraph("HỆ THỐNG QUẢN LÝ TRUNG TÂM TỔ CHỨC THI ACCI", {
    alignment: AlignmentType.CENTER,
    spacing: { before: 450, after: 250 },
    children: [new TextRun({ text: "HỆ THỐNG QUẢN LÝ TRUNG TÂM TỔ CHỨC THI ACCI", bold: true, size: 25, font: "Aptos Display" })],
  }));
  children.push(paragraph("Nhóm 05 · Học kỳ 2 năm học 2024–2025", {
    alignment: AlignmentType.CENTER,
    spacing: { after: 450 },
    children: [new TextRun({ text: "Nhóm 05 · Học kỳ 2 năm học 2024–2025", size: 20, italics: true, color: "50656B" })],
  }));
  for (const member of [
    "22127107 · Nguyễn Thế Hiển (nhóm trưởng)",
    "22127217 · Trần Xuân Kiên",
    "22127355 · Nguyễn Trần Đại Quốc",
    "22127356 · Trần Nguyễn Lộc Quý",
    "20127293 · Quí Nguyễn Phước Định Quân",
  ]) children.push(paragraph(member, { alignment: AlignmentType.CENTER, spacing: { after: 55 }, children: [new TextRun({ text: member, size: 19, color: "263C42" })] }));
  children.push(new Paragraph({ pageBreakBefore: true, children: [new TextRun({ text: "", size: 2 })] }));

  let diagramCount = 0;
  for (const token of tokens) {
    if (token.type === "heading" && token.depth === 1) continue;
    if (token.type === "space") continue;
    if (token.type === "heading" && token.depth === 2) {
      children.push(paragraph(plain(token.text), { heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 120 }, keepNext: true }));
      continue;
    }
    if (token.type === "heading" && token.depth === 3) {
      children.push(paragraph(plain(token.text), { heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 80 }, keepNext: true }));
      continue;
    }
    if (token.type === "heading" && token.depth >= 4) {
      children.push(paragraph(plain(token.text), { heading: HeadingLevel.HEADING_3, spacing: { before: 160, after: 60 }, keepNext: true }));
      continue;
    }
    if (token.type === "paragraph") {
      children.push(paragraph(token.text, { spacing: { after: 100, line: 276 } }));
      continue;
    }
    if (token.type === "blockquote") {
      children.push(paragraph(plain(token.text), { indent: { left: 250 }, spacing: { before: 90, after: 120 }, border: { left: { style: BorderStyle.SINGLE, size: 14, color: "71A5A2", space: 8 } } }));
      continue;
    }
    if (token.type === "hr") {
      children.push(paragraph("", { spacing: { before: 120, after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: GRID, space: 1 } } }));
      continue;
    }
    if (token.type === "table") {
      children.push(table(token));
      children.push(paragraph("", { spacing: { after: 70 } }));
      continue;
    }
    if (token.type === "list") {
      let number = 0;
      for (const item of token.items) {
        number += 1;
        children.push(new Paragraph({
          indent: { left: 360, hanging: 230 },
          spacing: { after: 55, line: 250 },
          children: [new TextRun({ text: `${token.ordered ? `${number}.` : "•"}  `, bold: token.ordered, color: TEAL }), ...inline(item.text)],
        }));
      }
      continue;
    }
    if (token.type === "code") {
      if (token.lang === "mermaid") {
        diagramCount += 1;
        const title = token.text.match(/^\s*accTitle:\s*(.+)$/m)?.[1]?.trim() || `Sơ đồ ${diagramCount}`;
        const description = token.text.match(/^\s*accDescr:\s*([\s\S]*?)(?=\n\s*\n|$)/m)?.[1]?.trim();
        children.push(paragraph(title, {
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 110, after: 45 },
          keepNext: true,
          children: [new TextRun({ text: title, bold: true, size: 19, color: TEAL, font: "Aptos" })],
        }));
        if (description) children.push(paragraph(description, {
          spacing: { before: 25, after: 60, line: 250 },
          shading: { fill: "F4F7F7", type: "clear" },
          indent: { left: 150, right: 120 },
          border: { left: { style: BorderStyle.SINGLE, size: 12, color: "71A5A2", space: 7 } },
          children: [new TextRun({ text: description, size: 17, color: "37515B" })],
        }));
        children.push(paragraph("Hình và mã Mermaid có thể mở, phóng to và chỉnh sửa trong `Report/ACCI_Bao_cao_do_an_Final.md` bằng Markdown Preview của VS Code.", {
          spacing: { before: 0, after: 100 },
          children: [new TextRun({ text: "Hình và mã Mermaid có thể mở, phóng to và chỉnh sửa trong Report/ACCI_Bao_cao_do_an_Final.md bằng Markdown Preview của VS Code.", italics: true, size: 16, color: "60747A" })],
        }));
      } else {
        children.push(paragraph(token.text || "", {
          spacing: { before: 80, after: 120 },
          shading: { fill: "F4F7F7", type: "clear" },
          indent: { left: 160, right: 120 },
          children: [new TextRun({ text: token.text || "", font: "Menlo", size: 16, color: "27454D" })],
        }));
      }
    }
  }

  const doc = new Document({
    creator: "Nhóm 05 · TH2012",
    title: "Phân tích thiết kế hệ thống thông tin ACCI",
    subject: "Báo cáo đồ án thực hành PTTK HTTT",
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 900, bottom: 900, left: 1050, right: 1050 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "TH2012  ·  HỆ THỐNG ACCI", size: 16, color: "60747A" })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Nhóm 05  ·  Báo cáo phân tích thiết kế", size: 16, color: "60747A" })] })] }) },
      children,
    }],
    styles: {
      default: { document: { run: { font: "Aptos", size: 20, color: "20343A" }, paragraph: { spacing: { after: 100, line: 276 } } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Aptos Display", bold: true, size: 29, color: "111111" }, paragraph: { spacing: { before: 360, after: 120 }, keepNext: true } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Aptos Display", bold: true, size: 23, color: "111111" }, paragraph: { spacing: { before: 260, after: 90 }, keepNext: true } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Aptos", bold: true, size: 21, color: "111111" }, paragraph: { spacing: { before: 180, after: 75 }, keepNext: true } },
      ],
    },
  });
  const buffer = await Packer.toBuffer(doc);
  const output = path.join(root, "Report/ACCI_Bao_cao_do_an_Final.docx");
  await fs.writeFile(output, buffer);
  nodeRepl.write(JSON.stringify({ output, bytes: buffer.length, mermaidDiagrams: diagramCount, markdownCharacters: markdown.length }));
})()
