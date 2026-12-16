// Build the six final phase reports from their Markdown sources.
// Run through the Codex Node runtime so `marked` and `docx` resolve there.
await (async () => {
  const [{ marked }, dx, fs, path, zipModule] = await Promise.all([
    import("marked"),
    import("docx"),
    import("node:fs/promises"),
    import("node:path"),
    import("jszip"),
  ]);
  const JSZip = zipModule.default;
  const {
    Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
    WidthType, AlignmentType, BorderStyle, VerticalAlign, HeadingLevel,
    Header, Footer,
  } = dx;
  const reportDir = path.join(nodeRepl.cwd, "Report");
  // Academic blue/red palette follows the original submitted reports.
  const NAVY = "2F5597";
  const TEAL = "4F81BD";
  const RED = "C0504D";
  const GRID = "D6E0EF";

  function plain(value) {
    return String(value || "")
      .replace(/<br\s*\/?\s*>/gi, " / ")
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\\\|/g, "|");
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
    const borders = Object.fromEntries(["top", "bottom", "left", "right", "insideH", "insideV"].map((key) => [key, { style: BorderStyle.SINGLE, size: 4, color: GRID }]));
    return new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: Array(columns).fill(cellWidth), borders,
      rows: matrix.map((row, rowIndex) => new TableRow({
        cantSplit: true,
        tableHeader: rowIndex === 0,
        children: row.map((cell) => new TableCell({
          width: { size: cellWidth, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
          shading: { fill: rowIndex === 0 ? NAVY : rowIndex % 2 === 0 ? "F1F5FB" : "FFFFFF", type: "clear" },
          margins: { top: 75, bottom: 75, left: 90, right: 90 },
          children: [new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({
            text: plain(cell.text || cell), bold: rowIndex === 0,
            color: rowIndex === 0 ? "FFFFFF" : "20343A", size: 17, font: "Aptos",
          })] })],
        })),
      })),
    });
  }

  async function makeDocx(markdownPath, outputPath, stageTitle, options) {
    const markdown = await fs.readFile(markdownPath, "utf8");
    const tokens = marked.lexer(markdown);
    const children = [];
    const english = options.language === "en";
    const cover = english ? {
      university: "UNIVERSITY OF SCIENCE",
      parent: "VIETNAM NATIONAL UNIVERSITY, HO CHI MINH CITY",
      report: "PRACTICAL PROJECT REPORT",
      course: "INFORMATION SYSTEMS ANALYSIS AND DESIGN · TH2012",
      project: "ACCI EXAMINATION CENTRE MANAGEMENT SYSTEM",
      group: "Team 05 · Semester 2, Academic Year 2024–2025",
      header: "TH2012 | ACCI SYSTEM",
      footer: "Team 05 | Information Systems Analysis and Design",
    } : {
      university: "TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN",
      parent: "ĐẠI HỌC QUỐC GIA THÀNH PHỐ HỒ CHÍ MINH",
      report: "BÁO CÁO ĐỒ ÁN THỰC HÀNH",
      course: "PHÂN TÍCH THIẾT KẾ HỆ THỐNG THÔNG TIN TH2012",
      project: "HỆ THỐNG QUẢN LÝ TRUNG TÂM TỔ CHỨC THI ACCI",
      group: "Nhóm 05 · Học kỳ 2 năm học 2024–2025",
      header: "TH2012 | HỆ THỐNG ACCI",
      footer: "Nhóm 05 | Báo cáo phân tích thiết kế",
    };
    for (const [text, size, bold, before, after, color] of [
      [cover.university, 26, true, 1750, 70],
      [cover.parent, 22, false, 0, 1450],
      [cover.report, 33, true, 450, 140],
      [cover.course, 21, true, 0, 950, TEAL],
      [stageTitle.toLocaleUpperCase(english ? "en-US" : "vi-VN"), 25, true, 380, 260],
      [cover.project, 20, false, 0, 280, "50656B"],
      [cover.group, 19, false, 0, 350, "50656B"],
    ]) children.push(paragraph(text, {
      alignment: AlignmentType.CENTER, spacing: { before, after },
      children: [new TextRun({ text, size, bold, ...(color ? { color } : {}), font: size >= 25 ? "Aptos Display" : "Aptos", italics: text === cover.group })],
    }));

    for (const member of [
      "22127107 · Nguyễn Thế Hiển (nhóm trưởng)",
      "22127217 · Trần Xuân Kiên",
      "22127355 · Nguyễn Trần Đại Quốc",
      "22127356 · Trần Nguyễn Lộc Quý",
      "20127293 · Quí Nguyễn Phước Định Quân",
    ]) children.push(paragraph(member, { alignment: AlignmentType.CENTER, spacing: { after: 50 }, children: [new TextRun({ text: member, size: 18, color: "263C42" })] }));
    children.push(new Paragraph({ pageBreakBefore: true, children: [new TextRun({ text: "", size: 2 })] }));

    let diagramCount = 0;
    let figureCount = 0;
    async function imageParagraph(imagePath, altText) {
      const data = await fs.readFile(imagePath);
      let fallback = data;
      let sourceWidth = 900;
      let sourceHeight = 600;
      if (/\.svg$/i.test(imagePath)) {
        const fallbackPath = path.join(path.dirname(imagePath), "fallback", path.basename(imagePath).replace(/\.svg$/i, ".png"));
        fallback = await fs.readFile(fallbackPath);
        const svg = data.toString("utf8");
        const viewBox = svg.match(/viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/i);
        sourceWidth = Number(viewBox?.[1] || 900);
        sourceHeight = Number(viewBox?.[2] || 600);
      } else if (/\.png$/i.test(imagePath) && data.length >= 24) {
        sourceWidth = data.readUInt32BE(16);
        sourceHeight = data.readUInt32BE(20);
      } else {
        throw new Error(`Unsupported report image: ${imagePath}`);
      }
      const scale = Math.min(650 / sourceWidth, 600 / sourceHeight);
      const width = Math.max(1, Math.round(sourceWidth * scale));
      const height = Math.max(1, Math.round(sourceHeight * scale));
      return paragraph([new ImageRun({
        // Embed the normalized PNG fallback as the primary image for broad Word compatibility.
        // Keep the SVG diagram sources in the project for editing and VS Code previews.
        data: fallback, type: "png", transformation: { width, height },
        altText: { title: altText, description: altText },
      })], { alignment: AlignmentType.CENTER, spacing: { before: 60, after: 140 } });
    }

    for (const token of tokens) {
      if (token.type === "heading" && token.depth === 1) continue;
      if (token.type === "space") continue;
      if (token.type === "heading" && token.depth === 2) {
        children.push(paragraph(plain(token.text), { heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 120 }, keepNext: true }));
      } else if (token.type === "heading" && token.depth === 3) {
        children.push(paragraph(plain(token.text), { heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 80 }, keepNext: true }));
      } else if (token.type === "heading" && token.depth >= 4) {
        children.push(paragraph(plain(token.text), { heading: HeadingLevel.HEADING_3, spacing: { before: 160, after: 60 }, keepNext: true }));
      } else if (token.type === "paragraph") {
        const images = (token.tokens || []).filter((part) => part.type === "image");
        if (images.length) {
          for (const part of token.tokens) {
            if (part.type === "image") {
              figureCount += 1;
              const imagePath = path.resolve(reportDir, decodeURIComponent(part.href));
              const altText = plain(part.text || (english ? "Diagram" : "Sơ đồ"));
              children.push(paragraph(altText, { alignment: AlignmentType.CENTER, spacing: { before: 90, after: 35 }, keepNext: true, children: [new TextRun({ text: altText, italics: true, size: 16, color: "50656B" })] }));
              children.push(await imageParagraph(imagePath, altText));
            } else if (part.type === "text" && part.text.trim()) {
              children.push(paragraph(part.text, { spacing: { after: 95, line: 270 } }));
            }
          }
        } else {
          const standaloneEmphasis = /^\*\*[^*]+\*\*:?$/.test(token.text.trim());
          children.push(paragraph(token.text, { spacing: { after: 95, line: 270 }, ...(standaloneEmphasis ? { keepNext: true } : {}) }));
        }
      } else if (token.type === "blockquote") {
        children.push(paragraph(plain(token.text), { indent: { left: 250 }, spacing: { before: 90, after: 110 }, border: { left: { style: BorderStyle.SINGLE, size: 12, color: "71A5A2", space: 8 } } }));
      } else if (token.type === "table") {
        children.push(table(token));
        children.push(paragraph("", { spacing: { after: 60 } }));
      } else if (token.type === "list") {
        let number = 0;
        for (const item of token.items) {
          number += 1;
          children.push(new Paragraph({
            indent: { left: 360, hanging: 230 }, spacing: { after: 45, line: 245 },
            children: [new TextRun({ text: `${token.ordered ? `${number}.` : "•"}  `, bold: token.ordered, color: TEAL }), ...inline(item.text)],
          }));
        }
      } else if (token.type === "code" && token.lang === "mermaid") {
        diagramCount += 1;
        figureCount += 1;
        const title = token.text.match(/^\s*accTitle:\s*(.+)$/m)?.[1]?.trim() || `${english ? "Figure" : "Sơ đồ"} ${diagramCount}`;
        const description = token.text.match(/^\s*accDescr:\s*([\s\S]*?)(?=\n\s*\n|$)/m)?.[1]?.trim();
        children.push(paragraph(title, { heading: HeadingLevel.HEADING_3, spacing: { before: 110, after: 45 }, keepNext: true, children: [new TextRun({ text: title, bold: true, size: 19, color: TEAL })] }));
        if (description) children.push(paragraph(description, { spacing: { before: 25, after: 50, line: 240 }, shading: { fill: "F4F7F7", type: "clear" }, indent: { left: 140, right: 120 }, border: { left: { style: BorderStyle.SINGLE, size: 10, color: "71A5A2", space: 7 } }, children: [new TextRun({ text: description, size: 16, color: "37515B" })] }));
        const figureName = `${options.series}-${String(diagramCount).padStart(2, "0")}.svg`;
        const figurePath = path.join(reportDir, "diagrams", english ? "en" : "vi", figureName);
        children.push(await imageParagraph(figurePath, `${title}${description ? ` — ${description}` : ""}`));
      } else if (token.type === "code") {
        children.push(paragraph(token.text || "", { spacing: { before: 70, after: 100 }, shading: { fill: "F4F7F7", type: "clear" }, indent: { left: 140, right: 110 }, children: [new TextRun({ text: token.text || "", font: "Menlo", size: 16, color: "27454D" })] }));
      }
    }

    const doc = new Document({
      creator: "Team 05 TH2012",
      title: stageTitle,
      subject: english ? "Information Systems Analysis and Design project report" : "Báo cáo đồ án thực hành Phân tích thiết kế hệ thống thông tin",
      sections: [{
        properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 850, bottom: 850, left: 1050, right: 1050 } } },
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: cover.header, size: 15, color: "60747A" })] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: cover.footer, size: 15, color: "60747A" })] })] }) },
        children,
      }],
      styles: {
        default: { document: { run: { font: "Aptos", size: 19, color: "20343A" }, paragraph: { spacing: { after: 95, line: 270 } } } },
        paragraphStyles: [
          { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Aptos Display", bold: true, size: 28, color: TEAL }, paragraph: { spacing: { before: 340, after: 115 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "D6E0EF", space: 4 } } } },
          { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Aptos Display", bold: true, size: 23, color: RED }, paragraph: { spacing: { before: 245, after: 85 }, keepNext: true } },
          { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Aptos", bold: true, size: 20, color: NAVY }, paragraph: { spacing: { before: 170, after: 65 }, keepNext: true } },
        ],
      },
    });
    const buffer = await Packer.toBuffer(doc);
    const archive = await JSZip.loadAsync(buffer);
    const documentXml = await archive.file("word/document.xml").async("string");
    let pictureIndex = 0;
    const compatibleDocumentXml = documentXml.replace(/<wp:docPr\b[^>]*\/>/g, (element) => {
      if (/\sname=/.test(element)) return element;
      pictureIndex += 1;
      return element.replace(/\/>$/, ` name="Picture ${pictureIndex}"/>`);
    });
    archive.file("word/document.xml", compatibleDocumentXml);
    const compatibleBuffer = await archive.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    await fs.writeFile(outputPath, compatibleBuffer);
    return { outputPath, bytes: compatibleBuffer.length, diagrams: diagramCount, figures: figureCount };
  }

  const deliverables = [
    ["GD1_Phan_tich_nghiep_vu_va_he_thong.md", "GD1_Phan_tich_nghiep_vu_va_he_thong.docx", "Giai đoạn 1 phân tích nghiệp vụ và phân tích hệ thống", "GD1", "vi"],
    ["GD1_System_Analysis_EN.md", "GD1_System_Analysis_EN.docx", "Phase 1: Business and System Analysis", "GD1", "en"],
    ["GD2_Thiet_ke_he_thong.md", "GD2_Thiet_ke_he_thong.docx", "Giai đoạn 2 thiết kế hệ thống", "GD2", "vi"],
    ["GD2_System_Design_EN.md", "GD2_System_Design_EN.docx", "Phase 2: System Design", "GD2", "en"],
    ["GD3_Bao_cao_tong_hop_va_cai_dat.md", "GD3_Bao_cao_tong_hop_va_cai_dat.docx", "Giai đoạn 3 cài đặt và báo cáo tổng hợp đồ án", "GD3", "vi"],
    ["GD3_Complete_Project_Report_EN.md", "GD3_Complete_Project_Report_EN.docx", "Phase 3: Implementation and Complete Project Report", "GD3", "en"],
  ];
  const outputs = [];
  for (const [source, output, title, series, language] of deliverables) {
    outputs.push(await makeDocx(path.join(reportDir, source), path.join(reportDir, output), title, { series, language }));
  }
  nodeRepl.write(JSON.stringify({ deliverables: outputs }));
})();
