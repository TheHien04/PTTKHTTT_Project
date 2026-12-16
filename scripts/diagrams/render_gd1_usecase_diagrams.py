"""Render formal, bilingual UML use-case diagrams for the Phase 1 report."""
from html import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[2] / "Report" / "diagrams"
FONT_PATH = Path("/System/Library/Fonts/Supplemental/Arial Unicode.ttf")
SCALE = 2
WIDTH, HEIGHT = 1180, 700
NAVY = "#173B63"
BLUE = "#2B78B8"
TEAL = "#28A6A3"
INK = "#193247"
MUTED = "#667B8E"
LINE = "#8CA2B5"
PALE = "#EAF4FB"
PALE_TEAL = "#EAF7F5"
WHITE = "#FFFFFF"


def font(size):
    return ImageFont.truetype(str(FONT_PATH), size * SCALE)


def svg_text(x, y, value, size=18, color=INK, weight=400, anchor="middle"):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" '
            f'font-family="Arial, sans-serif" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}">{escape(value)}</text>')


def draw_actor(draw, x, y, label, subtitle="", internal=False):
    color = BLUE if internal else NAVY
    draw.ellipse(((x - 13) * SCALE, (y - 45) * SCALE,
                  (x + 13) * SCALE, (y - 19) * SCALE), outline=color, width=3 * SCALE)
    draw.line((x * SCALE, (y - 19) * SCALE, x * SCALE, (y + 16) * SCALE), fill=color, width=3 * SCALE)
    draw.line(((x - 21) * SCALE, (y - 7) * SCALE, (x + 21) * SCALE, (y - 7) * SCALE), fill=color, width=3 * SCALE)
    draw.line((x * SCALE, (y + 16) * SCALE, (x - 19) * SCALE, (y + 42) * SCALE), fill=color, width=3 * SCALE)
    draw.line((x * SCALE, (y + 16) * SCALE, (x + 19) * SCALE, (y + 42) * SCALE), fill=color, width=3 * SCALE)
    label_box = draw.textbbox((0, 0), label, font=font(17))
    label_w = (label_box[2] - label_box[0]) / SCALE
    label_lines = wrap_label(label, 22)
    for index, line in enumerate(label_lines):
        draw.text((x * SCALE, (y + 48 + index * 20) * SCALE), line, font=font(16), fill=color, anchor="mt")
    if subtitle:
        draw.text((x * SCALE, (y + 48 + len(label_lines) * 20) * SCALE), subtitle,
                  font=font(12), fill=MUTED, anchor="mt")
    return label_w


def wrap_label(value, limit):
    if len(value) <= limit:
        return [value]
    words = value.split()
    lines, current = [], ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if current and len(candidate) > limit:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines


def build_diagram(language, kind):
    en = language == "en"
    canvas_height = 940 if kind == "business" else 1040
    if kind == "business":
        filename = "GD1-01"
        title = "Business use-case model — ACCI" if en else "Mô hình use case nghiệp vụ — ACCI"
        boundary = "Business process scope — ACCI" if en else "Phạm vi nghiệp vụ — ACCI"
        actor_labels = {
            "customer": ("Customer", "external business actor") if en else ("Khách hàng", "tác nhân nghiệp vụ ngoài"),
            "board": ("Examination board", "external business actor") if en else ("Đơn vị chấm thi", "tác nhân nghiệp vụ ngoài"),
            "intake": ("Intake officer", "business worker") if en else ("Nhân viên tiếp nhận", "nhân viên nghiệp vụ"),
            "accounting": ("Accountant", "business worker") if en else ("Nhân viên kế toán", "nhân viên nghiệp vụ"),
            "scheduler": ("Scheduling officer", "business worker") if en else ("Nhân viên điều phối", "nhân viên nghiệp vụ"),
            "data": ("Data-entry officer", "business worker") if en else ("Nhân viên nhập liệu", "nhân viên nghiệp vụ"),
            "courier": ("Courier service", "external business actor") if en else ("Đơn vị vận chuyển", "tác nhân nghiệp vụ ngoài"),
        }
        cases = [
            ("BUC-01", "Create registration batch" if en else "Lập đợt đăng ký"),
            ("BUC-02", "Collect batch payment" if en else "Thu tiền theo đợt"),
            ("BUC-03", "Schedule exams and issue tickets" if en else "Xếp lịch và phát hành phiếu"),
            ("BUC-04", "Extend an exam entry" if en else "Gia hạn lượt thi"),
            ("BUC-05", "Receive results and create certificates" if en else "Nhận kết quả và tạo chứng chỉ"),
            ("BUC-06", "Hand over certificates" if en else "Giao chứng chỉ"),
        ]
        bounds = (300, 70, 580, 760)
        centers = [(590, y) for y in (145, 260, 375, 490, 605, 720)]
        actor_pos = {"customer": (95, 390), "intake": (95, 560), "scheduler": (95, 255),
                     "accounting": (1080, 375), "data": (1080, 660), "board": (1080, 530), "courier": (1080, 805)}
        links = [
            ("customer", 0), ("customer", 1), ("customer", 2), ("customer", 3), ("customer", 5),
            ("board", 4), ("courier", 5), ("intake", 0), ("intake", 3), ("intake", 5),
            ("accounting", 1), ("accounting", 3), ("scheduler", 0), ("scheduler", 2), ("data", 4),
        ]
        note = "Staff are business workers; customer, examination board and courier are external business actors." if en else "Nhân viên nội bộ là business worker; khách hàng, đơn vị chấm thi và vận chuyển là tác nhân nghiệp vụ bên ngoài."
    else:
        filename = "GD1-10"
        title = "System use-case model — ACCI" if en else "Mô hình use case hệ thống — ACCI"
        boundary = "ACCI examination management system" if en else "Hệ thống quản lý tổ chức thi ACCI"
        actor_labels = {
            "intake": ("Intake officer", "staff actor") if en else ("Nhân viên tiếp nhận", "tác nhân nhân viên"),
            "accounting": ("Accountant", "staff actor") if en else ("Nhân viên kế toán", "tác nhân nhân viên"),
            "scheduler": ("Scheduling officer", "staff actor") if en else ("Nhân viên điều phối", "tác nhân nhân viên"),
            "data": ("Data-entry officer", "staff actor") if en else ("Nhân viên nhập liệu", "tác nhân nhân viên"),
            "timer": ("Scheduled job", "external system actor") if en else ("Tác vụ định kỳ", "tác nhân hệ thống ngoài"),
            "email": ("Email service", "external system actor") if en else ("Dịch vụ email", "tác nhân hệ thống ngoài"),
        }
        cases = [
            ("SUC-01", "Create registration batch" if en else "Lập đợt đăng ký"),
            ("SUC-02", "Record payment" if en else "Ghi nhận thanh toán"),
            ("SUC-03", "Cancel overdue batch" if en else "Hủy đợt quá hạn"),
            ("SUC-04", "Schedule and assign resources" if en else "Xếp lịch và phân công"),
            ("SUC-05", "Issue admission tickets" if en else "Phát hành phiếu dự thi"),
            ("SUC-06", "Process extension" if en else "Xử lý gia hạn"),
            ("SUC-07", "Enter result and create certificate" if en else "Nhập kết quả và tạo chứng chỉ"),
            ("SUC-08", "Deliver certificate" if en else "Giao chứng chỉ"),
        ]
        bounds = (300, 70, 580, 830)
        centers = [(590, y) for y in (145, 245, 345, 445, 545, 645, 745, 845)]
        actor_pos = {"intake": (95, 645), "accounting": (95, 295), "scheduler": (95, 445), "data": (95, 850),
                     "email": (1080, 645), "timer": (1080, 395)}
        links = [("intake", 0), ("intake", 5), ("intake", 7), ("accounting", 1), ("accounting", 5),
                 ("scheduler", 3), ("scheduler", 4), ("timer", 2), ("timer", 4),
                 ("data", 6), ("email", 1), ("email", 4), ("email", 6), ("email", 7)]
        note = "Customers are business actors, not direct system actors in the current internal-system scope." if en else "Khách hàng là tác nhân nghiệp vụ, không tương tác trực tiếp với hệ thống nội bộ trong phạm vi hiện tại."

    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{canvas_height}" viewBox="0 0 {WIDTH} {canvas_height}">',
           '<rect width="100%" height="100%" fill="#ffffff"/>',
           f'<text x="{WIDTH/2}" y="34" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" font-weight="700" fill="{NAVY}">{escape(title)}</text>',
           f'<rect x="{bounds[0]}" y="{bounds[1]}" width="{bounds[2]}" height="{bounds[3]}" rx="18" fill="#FCFDFE" stroke="{NAVY}" stroke-width="2.4"/>',
           f'<rect x="{bounds[0]+20}" y="{bounds[1]-13}" width="430" height="28" fill="#ffffff"/>',
           f'<text x="{bounds[0]+32}" y="{bounds[1]+7}" font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="{NAVY}">{escape(boundary)}</text>']
    image = Image.new("RGB", (WIDTH * SCALE, canvas_height * SCALE), WHITE)
    draw = ImageDraw.Draw(image)
    draw.text((WIDTH*SCALE/2, 24*SCALE), title, font=font(25), fill=NAVY, anchor="mt")
    draw.rounded_rectangle(((bounds[0])*SCALE, bounds[1]*SCALE, (bounds[0]+bounds[2])*SCALE, (bounds[1]+bounds[3])*SCALE), radius=18*SCALE, fill="#FCFDFE", outline=NAVY, width=2*SCALE)
    draw.rectangle(((bounds[0]+16)*SCALE, (bounds[1]-15)*SCALE, (bounds[0]+475)*SCALE, (bounds[1]+17)*SCALE), fill=WHITE)
    draw.text(((bounds[0]+32)*SCALE, (bounds[1]-2)*SCALE), boundary, font=font(17), fill=NAVY, anchor="lm")

    # UML association lines have no arrowheads. Draw them before actors and use cases.
    for actor, case_index in links:
        ax, ay = actor_pos[actor]
        cx, cy = centers[case_index]
        if ax < cx:
            start = (ax + 24, ay - 4)
        else:
            start = (ax - 24, ay - 4)
        case_half_width = 225 if kind == "business" else 130
        end_x = cx - case_half_width if ax < cx else cx + case_half_width
        points = [start, (end_x, cy)]
        svg.append(f'<polyline points="{points[0][0]},{points[0][1]} {points[1][0]},{points[1][1]}" fill="none" stroke="{LINE}" stroke-width="1.7"/>')
        draw.line(((start[0]*SCALE, start[1]*SCALE), (points[1][0]*SCALE, points[1][1]*SCALE)), fill=LINE, width=2*SCALE)

    for index, (code, label) in enumerate(cases):
        cx, cy = centers[index]
        width, height = (450, 66) if kind == "business" else (260, 72)
        fill = PALE if kind == "business" else PALE_TEAL
        svg.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{width/2}" ry="{height/2}" fill="{fill}" stroke="{BLUE if kind == "business" else TEAL}" stroke-width="2.2"/>')
        svg.append(f'<text x="{cx}" y="{cy-2}" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="{NAVY}">{escape(code)}</text>')
        svg.append(f'<text x="{cx}" y="{cy+20}" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="{INK}">{escape(label)}</text>')
        draw.ellipse(((cx-width/2)*SCALE, (cy-height/2)*SCALE, (cx+width/2)*SCALE, (cy+height/2)*SCALE), fill=fill, outline=BLUE if kind == "business" else TEAL, width=3*SCALE)
        draw.text((cx*SCALE, (cy-11)*SCALE), code, font=font(16), fill=NAVY, anchor="mm")
        draw.text((cx*SCALE, (cy+12)*SCALE), label, font=font(13), fill=INK, anchor="mm")

    for actor, (x, y) in actor_pos.items():
        label, subtitle = actor_labels[actor]
        internal = kind == "business" and actor not in {"customer", "board", "courier"}
        color = BLUE if internal else NAVY
        svg.extend([
            f'<circle cx="{x}" cy="{y-32}" r="12" fill="none" stroke="{color}" stroke-width="2.5"/>',
            f'<path d="M{x},{y-20} V{y+15} M{x-20},{y-6} H{x+20} M{x},{y+15} L{x-18},{y+39} M{x},{y+15} L{x+18},{y+39}" fill="none" stroke="{color}" stroke-width="2.5" stroke-linecap="round"/>',
        ])
        for line_index, line in enumerate(wrap_label(label, 22)):
            svg.append(svg_text(x, y+60+line_index*19, line, 15, color, 650))
        svg.append(svg_text(x, y+78+len(wrap_label(label, 22))*17, subtitle, 11, MUTED))
        draw_actor(draw, x, y, label, subtitle, internal)

    svg.extend([
        f'<text x="{WIDTH/2}" y="{canvas_height-16}" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="{MUTED}">{escape(note)}</text>',
        '</svg>',
    ])
    draw.text((WIDTH*SCALE/2, (canvas_height-18)*SCALE), note, font=font(12), fill=MUTED, anchor="mt")
    output = ROOT / language
    fallback = output / "fallback"
    output.mkdir(parents=True, exist_ok=True)
    fallback.mkdir(parents=True, exist_ok=True)
    (output / f"{filename}.svg").write_text("\n".join(svg), encoding="utf-8")
    image.save(fallback / f"{filename}.png", optimize=True)


for lang in ("vi", "en"):
    build_diagram(lang, "business")
    build_diagram(lang, "system")
