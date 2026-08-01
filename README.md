# Hệ thống quản lý Trung tâm tổ chức thi chứng chỉ Anh ngữ và Tin học ACCI

Đồ án **Phân tích Thiết kế Hệ thống thông tin (PTTK HTTT)** — mô hình hóa và thiết kế hệ thống thông tin hỗ trợ vận hành Trung tâm tổ chức thi chứng chỉ Anh ngữ và Tin học **ACCI**.

---

## Mô tả dự án

Trung tâm ACCI cung cấp dịch vụ khảo sát, tổ chức thi và cấp chứng chỉ **Anh ngữ** / **Tin học** cho nhiều cấp độ (từ tiểu học đến đại học). Hệ thống phục vụ hai nhóm khách hàng:

- **Khách hàng tự do:** cá nhân đăng ký thi trực tiếp tại trung tâm.
- **Khách hàng đơn vị:** trung tâm luyện thi, trường học… đăng ký theo danh sách (thường qua email), có thể được xếp lịch/phòng riêng khi đủ điều kiện tổ chức.

Mục tiêu của project là phân tích nghiệp vụ hiện tại, xác định phần cần tin học hóa, rồi đề xuất thiết kế hệ thống (dữ liệu, giao diện, tương tác) để quản lý xuyên suốt chuỗi: đăng ký → thanh toán → phiếu dự thi → gia hạn (nếu có) → kết quả → chứng chỉ.

---

## Các quy trình nghiệp vụ chính

### 1. Đăng ký kiểm tra
- Tiếp nhận thông tin người đăng ký và người thi.
- Cho phép đăng ký nhiều lịch thi hoặc nhiều loại đánh giá (Anh ngữ, Tin học).
- Với khách hàng tự do: kiểm tra thông tin → hiển thị lịch còn chỗ → lập và in phiếu đăng ký → cập nhật sĩ số lịch thi.
- Với khách hàng đơn vị: nhận danh sách + thời gian mong muốn → kiểm tra đủ sĩ số, đủ giám thị và phòng trống → lên lịch, xếp phòng → phản hồi đơn vị → chuyển sang thanh toán.

### 2. Thanh toán và phát hành phiếu dự thi
- Khách hàng thanh toán theo phiếu đăng ký (tiền mặt; đơn vị có thêm chuyển khoản).
- Đơn vị có số thí sinh lớn được hỗ trợ trợ giá theo quy định trung tâm.
- Cho phép chậm thanh toán tối đa **3 ngày** kể từ ngày đăng ký; quá hạn thì phiếu bị hủy.
- Trước kỳ thi **2 tuần**, trung tâm phát hành phiếu dự thi (số báo danh, thời gian, địa điểm) và gửi email thông báo.

### 3. Gia hạn thời gian thi
- Mỗi phiếu dự thi được gia hạn tối đa **2 lần**.
- Phải yêu cầu trước giờ thi ít nhất **24 giờ**.
- Trường hợp đặc biệt (bệnh tật, tai nạn, tang sự…) có minh chứng: gia hạn miễn phí.
- Trường hợp khác: thu phí gia hạn, sau đó đưa vào danh sách chờ phát hành phiếu dự thi mới.

### 4. Cấp chứng chỉ
- Sau khi thi, bài được chuyển sang đơn vị chấm thi.
- Trung tâm ghi nhận kết quả và thông tin chứng chỉ, email thông báo khách hàng.
- Khách hàng tự do nhận chứng chỉ tại trung tâm và xác nhận đã nhận.
- Khách hàng đơn vị được gửi bưu điện theo địa chỉ trên phiếu đăng ký ban đầu.

---

## Phạm vi hệ thống cần xây dựng

Project hướng tới một hệ thống thông tin hỗ trợ các chức năng:

- Lập và quản lý phiếu đăng ký (cá nhân / theo lô đơn vị).
- Quản lý lịch thi, phòng thi và sĩ số đăng ký.
- Thanh toán, ghi nhận giao dịch, áp dụng trợ giá, hủy phiếu quá hạn.
- Phát hành và tra cứu phiếu dự thi.
- Tiếp nhận / duyệt gia hạn lịch thi.
- Nhập kết quả thi, quản lý và giao nhận chứng chỉ.
- Phân quyền theo vai trò vận hành (tiếp nhận, kế toán, nhập liệu, quản trị).

---

## Tài liệu trong repository

```text
PTTKHTTT_Project/
├── README.md
├── DOAN_PTTKHTTT.pdf              # Đề bài / đặc tả bài toán
├── BT-Thiet ke giao dien.pdf      # Bài tập thiết kế giao diện
└── Report/
    ├── GD1.pdf                    # Báo cáo giai đoạn 1: phân tích nghiệp vụ & hệ thống
    └── GĐ2.pdf                    # Báo cáo giai đoạn 2: thiết kế hệ thống
```

| Tài liệu | Nội dung liên quan project |
|---|---|
| `DOAN_PTTKHTTT.pdf` | Mô tả đầy đủ bài toán ACCI và yêu cầu đồ án |
| `Report/GD1.pdf` | Use case, đặc tả, activity diagram, object diagram, phân tích hệ thống |
| `Report/GĐ2.pdf` | Thiết kế CSDL quan hệ và sơ đồ lớp mức phân tích |
| `BT-Thiet ke giao dien.pdf` | Định hướng thiết kế màn hình giao diện |

---

## Kết quả hướng tới của project

1. **Phân tích:** nắm rõ quy trình nghiệp vụ và quy tắc ràng buộc (hạn thanh toán, gia hạn, trợ giá, phát hành PDT…).
2. **Thiết kế:** đề xuất mô hình dữ liệu và luồng tương tác phù hợp để tin học hóa các quy trình trên.
3. **Cài đặt minh họa:** hiện thực một số giao diện chính phản ánh đúng thiết kế (đăng ký, thanh toán, gia hạn, cấp chứng chỉ…).
