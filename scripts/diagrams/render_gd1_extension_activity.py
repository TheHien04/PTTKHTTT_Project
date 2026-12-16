"""Render the bilingual Phase 1 extension activity diagram and Word fallbacks."""
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[2] / "Report" / "diagrams"
WIDTH, HEIGHT = 1600, 1040
FONT_PATH = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_BOLD_PATH = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
NAVY = "#173B59"
BLUE = "#4F81BD"
TEAL = "#197C78"
INK = "#263746"
MUTED = "#62758A"
GRID = "#D8E1EB"
WHITE = "#FFFFFF"
PALE = "#F5F8FC"
RED = "#B95643"
RED_PALE = "#FFF3EF"
GREEN = "#16704D"
GREEN_PALE = "#EAF6F0"
AMBER = "#94631D"
AMBER_PALE = "#FFF6E7"


def font(size: int, bold: bool = False):
    file = FONT_BOLD_PATH if bold else FONT_PATH
    try:
        return ImageFont.truetype(file, size)
    except OSError:
        return ImageFont.truetype(FONT_PATH, size)


def rgb(hex_color: str):
    return tuple(int(hex_color[i:i + 2], 16) for i in (1, 3, 5))


def render(language: str):
    vi = language == "vi"
    title = "GIA HẠN LỊCH THI — TRÁCH NHIỆM THEO VAI TRÒ" if vi else "EXAM EXTENSION — ROLE-BASED RESPONSIBILITIES"
    lane_names = ["Khách hàng", "Tiếp nhận", "Lịch đã xác nhận", "Kế toán", "Hệ thống"] if vi else ["Customer", "Intake", "Confirmed sessions", "Accounting", "System"]
    lane_y = [88, 230, 420, 590, 770]
    lane_h = [142, 190, 170, 180, 220]
    nodes = [
        {"id": "customer_request", "x": 280, "y": 120, "w": 370, "h": 80, "lines": ["Gửi mã phiếu, lý do, lịch mới,", "minh chứng nếu thuộc trường hợp đặc biệt"] if vi else ["Submit ticket, reason and new session;", "include evidence for an exceptional case"], "fill": "#FFFFFF", "stroke": BLUE},
        {"id": "customer_alternate", "x": 1080, "y": 120, "w": 370, "h": 80, "lines": ["Chọn lịch khác hoặc", "kết thúc yêu cầu"] if vi else ["Choose another session", "or close the request"], "fill": "#FFFFFF", "stroke": BLUE},
        {"id": "intake_check", "x": 280, "y": 275, "w": 420, "h": 100, "lines": ["Kiểm tra phiếu, mốc 24 giờ,", "giới hạn hai lần và minh chứng"] if vi else ["Check ticket, 24-hour cutoff,", "two-extension limit and evidence"], "fill": "#FFFFFF", "stroke": TEAL},
        {"id": "intake_reject", "x": 850, "y": 275, "w": 330, "h": 100, "lines": ["Từ chối có lý do;", "phiếu hiện tại còn hiệu lực"] if vi else ["Reject with a reason;", "keep the current ticket active"], "fill": RED_PALE, "stroke": RED},
        {"id": "schedule_search", "x": 280, "y": 455, "w": 430, "h": 90, "lines": ["Tìm kỳ đã xác nhận cùng loại;", "kiểm tra chỗ và nguồn lực"] if vi else ["Find a confirmed session of the same type;", "check capacity and resources"], "fill": "#FFFFFF", "stroke": BLUE},
        {"id": "schedule_decision", "x": 785, "y": 445, "w": 230, "h": 110, "lines": ["Lịch mới", "phù hợp?"] if vi else ["Suitable", "session?"], "fill": "#FFFFFF", "stroke": BLUE, "shape": "diamond"},
        {"id": "accounting_record", "x": 280, "y": 635, "w": 430, "h": 90, "lines": ["Ghi nhận gia hạn; thu phí", "theo chính sách đã xác nhận"] if vi else ["Record the extension and collect", "the applicable approved fee"], "fill": "#FFFFFF", "stroke": TEAL},
        {"id": "fee_decision", "x": 785, "y": 625, "w": 230, "h": 110, "lines": ["Đã ghi nhận và", "đã thu đủ phí?"] if vi else ["Recorded and", "required fee settled?"], "fill": "#FFFFFF", "stroke": TEAL, "shape": "diamond"},
        {"id": "fee_pending", "x": 1080, "y": 635, "w": 370, "h": 90, "lines": ["Chờ xử lý phí;", "giữ nguyên phiếu cũ"] if vi else ["Keep the request pending;", "the old ticket stays active"], "fill": AMBER_PALE, "stroke": AMBER},
        {"id": "system_audit", "x": 280, "y": 820, "w": 450, "h": 95, "lines": ["Lưu người tiếp nhận, kế toán", "và dấu thời gian xử lý"] if vi else ["Store intake and accounting staff", "and processing timestamps"], "fill": "#FFFFFF", "stroke": NAVY},
        {"id": "system_replace", "x": 850, "y": 820, "w": 450, "h": 95, "lines": ["Đổi kỳ thi, vô hiệu phiếu cũ;", "xếp hàng cấp phiếu thay thế"] if vi else ["Move the entry, supersede the old ticket", "and queue its replacement"], "fill": GREEN_PALE, "stroke": GREEN},
    ]
    lane_fills = ["#F5F8FC", "#F1F8F7", "#F5F8FC", "#F1F8F7", "#F5F8FC"]
    palette = Image.new("RGB", (WIDTH, HEIGHT), WHITE)
    draw = ImageDraw.Draw(palette)
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="title desc">']
    svg.append(f'<title id="title">{escape(title)}</title><desc id="desc">{escape("Intake validates eligibility and selects a confirmed session; accounting records the extension and fee; the system replaces the ticket only after required payment is complete." if not vi else "Tiếp nhận kiểm tra điều kiện và chọn lịch đã xác nhận; kế toán ghi nhận gia hạn và phí; hệ thống chỉ thay phiếu sau khi hoàn tất khoản phí bắt buộc.")}</desc>')
    svg.append(f'<rect width="{WIDTH}" height="{HEIGHT}" fill="{WHITE}"/>')
    draw.text((30, 24), title, font=font(26, True), fill=rgb(NAVY))
    svg.append(f'<text x="30" y="51" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="{NAVY}">{escape(title)}</text>')
    draw.line((30, 68, WIDTH - 30, 68), fill=rgb(BLUE), width=3)
    svg.append(f'<line x1="30" y1="68" x2="{WIDTH - 30}" y2="68" stroke="{BLUE}" stroke-width="3"/>')
    for index, (y, height, label) in enumerate(zip(lane_y, lane_h, lane_names)):
        fill = lane_fills[index]
        draw.rounded_rectangle((20, y, WIDTH - 20, y + height - 8), radius=15, fill=rgb(fill), outline=rgb(GRID), width=2)
        draw.text((40, y + 20), label, font=font(19, True), fill=rgb(NAVY))
        svg.append(f'<rect x="20" y="{y}" width="{WIDTH - 40}" height="{height - 8}" rx="15" fill="{fill}" stroke="{GRID}" stroke-width="2"/>')
        svg.append(f'<text x="40" y="{y + 44}" font-family="Arial, sans-serif" font-size="19" font-weight="700" fill="{NAVY}">{escape(label)}</text>')

    # connectors are rendered before nodes so their lines sit behind the boxes
    edges = [
        ([(465, 200), (465, 275)], "", (0, 0), BLUE),
        ([(700, 325), (850, 325)], "Không đạt" if vi else "No", (775, 306), RED),
        ([(490, 375), (490, 455)], "Đạt" if vi else "Eligible", (530, 410), TEAL),
        ([(710, 500), (785, 500)], "", (0, 0), BLUE),
        ([(1015, 500), (1490, 500), (1490, 160), (1450, 160)], "Không" if vi else "No", (1170, 480), AMBER),
        ([(1265, 200), (1265, 425), (710, 425), (710, 500)], "Chọn lại" if vi else "Choose again", (1040, 412), AMBER),
        ([(900, 555), (900, 580), (495, 580), (495, 635)], "Có" if vi else "Yes", (920, 574), TEAL),
        ([(710, 680), (785, 680)], "", (0, 0), TEAL),
        ([(1015, 680), (1080, 680)], "Chưa" if vi else "No", (1045, 660), AMBER),
        ([(900, 735), (900, 765), (505, 765), (505, 820)], "Đã hoàn tất" if vi else "Settled", (920, 758), GREEN),
        ([(730, 867), (850, 867)], "", (0, 0), GREEN),
    ]
    for points, label, label_pos, color in edges:
        for a, b in zip(points, points[1:]):
            draw.line((a, b), fill=rgb(color), width=3)
        x0, y0 = points[-2]
        x1, y1 = points[-1]
        if x1 > x0:
            arrow = [(x1, y1), (x1 - 11, y1 - 6), (x1 - 11, y1 + 6)]
        elif x1 < x0:
            arrow = [(x1, y1), (x1 + 11, y1 - 6), (x1 + 11, y1 + 6)]
        elif y1 > y0:
            arrow = [(x1, y1), (x1 - 6, y1 - 11), (x1 + 6, y1 - 11)]
        else:
            arrow = [(x1, y1), (x1 - 6, y1 + 11), (x1 + 6, y1 + 11)]
        draw.polygon(arrow, fill=rgb(color))
        pts = " ".join(f"{x},{y}" for x, y in points)
        svg.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="3" stroke-linejoin="round" marker-end="url(#arrow-{color[1:]})"/>')
        if label:
            draw.text(label_pos, label, font=font(13, True), fill=rgb(color))
            svg.append(f'<text x="{label_pos[0]}" y="{label_pos[1]}" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="{color}">{escape(label)}</text>')

    for node in nodes:
        x, y, w, h = node["x"], node["y"], node["w"], node["h"]
        stroke, fill = node["stroke"], node["fill"]
        if node.get("shape") == "diamond":
            points = [(x + w // 2, y), (x + w, y + h // 2), (x + w // 2, y + h), (x, y + h // 2)]
            draw.polygon(points, fill=rgb(fill), outline=rgb(stroke), width=3)
            svg.append(f'<polygon points="{" ".join(f"{px},{py}" for px, py in points)}" fill="{fill}" stroke="{stroke}" stroke-width="3"/>')
            text_center_x = x + w // 2
        else:
            draw.rounded_rectangle((x, y, x + w, y + h), radius=14, fill=rgb(fill), outline=rgb(stroke), width=3)
            svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{fill}" stroke="{stroke}" stroke-width="3"/>')
            text_center_x = x + w // 2
        line_height = 23
        first_y = y + (h - line_height * len(node["lines"])) // 2 - 1
        svg_lines = []
        for index, line in enumerate(node["lines"]):
            box = draw.textbbox((0, 0), line, font=font(16, True))
            width = box[2] - box[0]
            draw.text((text_center_x - width / 2, first_y + index * line_height), line, font=font(16, True), fill=rgb(INK))
            svg_lines.append(f'<tspan x="{text_center_x}" dy="{0 if index == 0 else line_height}">{escape(line)}</tspan>')
        baseline = first_y + 17
        svg.append(f'<text x="{text_center_x}" y="{baseline}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="{INK}">{"".join(svg_lines)}</text>')

    svg.append('<defs>')
    for color in {color for _, _, _, color in edges}:
        svg.append(f'<marker id="arrow-{color[1:]}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="{color}"/></marker>')
    svg.append('</defs></svg>')
    out = ROOT / language
    (out / "fallback").mkdir(parents=True, exist_ok=True)
    (out / "GD1-05.svg").write_text("".join(svg), encoding="utf-8")
    palette.save(out / "fallback" / "GD1-05.png", optimize=True)


for lang in ("vi", "en"):
    render(lang)
