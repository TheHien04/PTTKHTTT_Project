// Generate the updated payment/ticket ERD assets from the canonical schema design.
// Execute from the workspace Node runtime; the PNG fallbacks are rendered by macOS Preview.
const fs = await import("node:fs/promises");
const root = nodeRepl.cwd;
const navy = "#2F5597";
const blue = "#4F81BD";
const ink = "#263746";
const muted = "#587080";
const line = "#CBD7E5";
const pale = "#F2F6FB";

const cards = [
  { id: "DOT_DANG_KY", x: 40, y: 110, rows: ["MaDot · PK", "MaKH · FK", "TongTruocGiam", "SoTienGiam", "TyLeGiam (applied)", "TongPhaiTra"] },
  { id: "PHE_DUYET_GIAM_GIA", x: 370, y: 110, rows: ["MaPDGG · PK", "MaDot · FK", "TyLeDeNghi / TyLeDuocDuyet", "MaNVDeNghi / MaNVPheDuyet", "TrangThai", "LyDoDeNghi / LyDoQuyetDinh"] },
  { id: "NHAN_VIEN", x: 700, y: 110, rows: ["MaNV · PK", "VaiTro", "TrangThai"] },
  { id: "THANH_TOAN", x: 40, y: 360, rows: ["MaTT · PK", "MaDot XOR MaGH", "SoTien", "PhuongThuc", "MaGiaoDich", "TrangThai / ThoiDiem"] },
  { id: "BIEN_NHAN_THU", x: 370, y: 360, rows: ["MaBNT · PK", "MaTT · FK UNIQUE", "SoBienNhan · UNIQUE", "SoTien / NgayLap", "TrangThai / LyDoHuy"] },
  { id: "KY_THI", x: 700, y: 360, rows: ["MaKy · PK", "MaChungChi", "GioBatDau / GioKetThuc", "SoLuongToiDa", "TrangThai"] },
  { id: "CHI_TIET_DANG_KY", x: 40, y: 630, rows: ["MaCTDK · PK", "MaDK · FK", "MaKy · FK", "LePhi", "TrangThai"] },
  { id: "PHIEU_DU_THI", x: 370, y: 630, rows: ["MaPDT · PK", "MaCTDK · FK", "MaPDTTruoc · FK", "LanPhatHanh", "SoBaoDanh · UNIQUE", "TrangThaiHieuLuc"] },
  { id: "GIA_HAN_THI", x: 700, y: 630, rows: ["MaGH · PK", "MaCTDK · FK", "MaPDTGoc / MaPDTMoi", "MaKyMoi · FK", "LanSo (approved)", "LyDo / MinhChungURI", "Phi / MaNV / TrangThai"] },
];

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function card({ id, x, y, rows }) {
  const width = 300;
  const header = 38;
  const rowHeight = 27;
  const height = header + rows.length * rowHeight;
  const body = rows.map((row, i) => {
    const rowY = y + header + i * rowHeight;
    return `<rect x="${x}" y="${rowY}" width="${width}" height="${rowHeight}" fill="${i % 2 ? "#FFFFFF" : pale}"/><line x1="${x}" y1="${rowY + rowHeight}" x2="${x + width}" y2="${rowY + rowHeight}" stroke="${line}"/><text x="${x + 14}" y="${rowY + 18}" font-size="15" fill="${ink}">${esc(row)}</text>`;
  }).join("");
  return `<g class="entity"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="9" fill="#FFFFFF" stroke="${line}" stroke-width="1.4"/><path d="M${x + 9},${y} h${width - 18} a9,9 0 0 1 9,9 v29 h-${width} v-29 a9,9 0 0 1 9,-9" fill="${navy}"/><text x="${x + width / 2}" y="${y + 25}" text-anchor="middle" font-size="17" font-weight="700" fill="#FFFFFF">${esc(id)}</text>${body}</g>`;
}

function path(d, label, x, y, anchor = "middle") {
  return `<path d="${d}" fill="none" stroke="${blue}" stroke-width="2" marker-end="url(#arrow)"/><text x="${x}" y="${y}" text-anchor="${anchor}" font-size="13" font-weight="600" fill="${navy}" paint-order="stroke" stroke="#FFFFFF" stroke-width="5">${esc(label)}</text>`;
}

for (const language of ["vi", "en"]) {
  const title = language === "vi" ? "MÔ HÌNH THU PHÍ, ƯU ĐÃI VÀ GIA HẠN" : "PAYMENTS, DISCOUNT APPROVALS AND EXTENSIONS";
  const note = language === "vi"
    ? "ThanhToan trỏ đến một đợt hoặc gia hạn; mỗi khoản thu thành công có biên nhận nội bộ; ưu đãi lưu lịch sử duyệt."
    : "Each payment targets one batch or extension; successful collections have internal receipts; discount decisions are retained.";
  const relations = [
    path("M340 210 H370", language === "vi" ? "đề nghị" : "requests", 355, 199),
    path("M700 190 H670", language === "vi" ? "duyệt" : "approves", 685, 179),
    path("M190 310 V360", "1 : N", 204, 342, "start"),
    path("M340 450 H370", "1 : 0..1", 355, 440),
    path("M190 560 V630", "1 : N", 204, 602, "start"),
    path("M340 710 H370", "1 : N", 355, 699),
    path("M670 710 H700", language === "vi" ? "phiếu gốc" : "old ticket", 685, 699),
    path("M850 533 V630", language === "vi" ? "lịch mới" : "new session", 864, 585, "start"),
  ].join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="890" viewBox="0 0 1040 890" role="img" aria-labelledby="title desc">
<title id="title">${esc(title)}</title><desc id="desc">${esc(note)}</desc>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${blue}"/></marker></defs>
<rect width="1040" height="1160" fill="#FFFFFF"/><text x="40" y="50" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="${navy}">${esc(title)}</text><line x1="40" y1="68" x2="1000" y2="68" stroke="${blue}" stroke-width="3"/><text x="40" y="96" font-family="Arial, sans-serif" font-size="14" fill="${muted}">${esc(note)}</text>
<g font-family="Arial, sans-serif">${relations}${cards.map(card).join("")}</g>
</svg>`;
  await fs.writeFile(`${root}/Report/diagrams/${language}/GD2-02.svg`, svg, "utf8");
}
nodeRepl.write("Updated GD2-02 bilingual ERD SVGs.");
