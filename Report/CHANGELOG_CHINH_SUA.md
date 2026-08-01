# Nhật ký chỉnh sửa báo cáo ACCI

## V1 – Chuẩn hóa lần 1
Sửa lỗi mô hình, bổ sung artifact thiếu (Sequence/UI/worker-entity), xuất PDF chuẩn hóa.

## V2 – Bản đầy đủ (gốc ⊕ bổ sung) — hiện tại
Gộp lại nội dung nhóm làm lúc đầu với phần bổ sung:

### GĐ1
- Thêm mục 0 giới thiệu bài toán / giả định / phạm vi theo đề
- Giữ nguyên ý và nhiều bước đặc tả gốc; đánh dấu rõ “gốc” vs “bổ sung”
- Object diagram viết lại thành bảng đối tượng khớp kịch bản gốc
- Activity kèm bảng swimlane worker–entity
- Đặc tả đủ SUC-01…SUC-13
- Phụ lục đối chiếu đề bài ↔ artifact

### GĐ2
- Mục 0 liên kết GĐ1 → thiết kế
- So sánh ERD/class gốc vs bản chỉnh
- Từ điển đủ 12 bảng + ràng buộc C-01…C-08
- Sequence kèm bảng bước
- UI đủ MH-01…MH-09 (wireframe HTML)
- SQL CREATE TABLE đầy đủ
- Dữ liệu mẫu khớp object diagram GĐ1

## File nộp
- `Report/GD1_BaoCao_Chuan.pdf`
- `Report/GD2_BaoCao_Chuan.pdf`
- `Report/ui/index.html`

## Việc nhóm còn điền tay
- GVHD, mã lớp
- % đóng góp thực tế nếu khác 20%
- Copy sang Word nếu Moodle bắt `.docx`
