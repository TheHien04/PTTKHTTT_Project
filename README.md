# Hệ thống quản lý Trung tâm tổ chức thi chứng chỉ Anh ngữ và Tin học ACCI

Đồ án môn **Phân tích Thiết kế Hệ thống thông tin (PTTK HTTT – TH2012)**  
Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM — Khoa Công nghệ Thông tin — Bộ môn Hệ thống thông tin

---

## 1. Tóm tắt đề tài

Đề tài khảo sát và mô hình hóa nghiệp vụ của **Trung tâm ACCI**, đơn vị tổ chức thi và cấp chứng chỉ Anh ngữ / Tin học cho nhiều đối tượng (học sinh, sinh viên; khách hàng cá nhân và đơn vị).

Mục tiêu đồ án:

1. Phân tích nghiệp vụ theo các quy trình đăng ký, thanh toán, phát hành phiếu dự thi, gia hạn và cấp chứng chỉ.
2. Xác định chức năng cần tin học hóa.
3. Đề xuất giải pháp thiết kế (CSDL quan hệ, giao diện, mô hình lớp, sequence).
4. Cài đặt minh họa các màn hình chính sau thiết kế.

---

## 2. Thông tin nhóm

| Vai trò | MSSV | Họ và tên |
|---|---|---|
| Nhóm trưởng | 22127107 | Nguyễn Thế Hiển |
| Thành viên | 22127217 | Trần Xuân Kiên |
| Thành viên | 22127355 | Nguyễn Trần Đại Quốc |
| Thành viên | 22127356 | Trần Nguyễn Lộc Quý |
| Thành viên | 20127293 | Quí Nguyễn Phước Định Quân |

**Mã nhóm:** 05

---

## 3. Phạm vi nghiệp vụ

Theo đề đồ án, hệ thống bao phủ bốn quy trình chính:

| Quy trình | Nội dung trọng tâm |
|---|---|
| Đăng ký kiểm tra | Tiếp nhận khách hàng tự do / đơn vị; lập phiếu đăng ký; xếp lịch và phòng thi khi đủ điều kiện |
| Thanh toán & phát hành phiếu dự thi | Thu phí, hỗ trợ chuyển khoản và trợ giá đơn vị; phát hành phiếu dự thi trước kỳ thi 2 tuần; hủy phiếu quá hạn 3 ngày |
| Gia hạn thời gian thi | Tối đa 2 lần / phiếu dự thi; yêu cầu trước giờ thi ít nhất 24 giờ; phân biệt trường hợp đặc biệt và có phí |
| Cấp chứng chỉ | Nhập kết quả từ đơn vị chấm thi; giao chứng chỉ tại quầy hoặc gửi bưu điện cho đơn vị |

---

## 4. Cấu trúc kho tài liệu

```text
PTTKHTTT_Project/
├── README.md                      # Tài liệu giới thiệu đồ án
├── DOAN_PTTKHTTT.pdf              # Đề bài đồ án thực hành
├── BT-Thiet ke giao dien.pdf      # Bài tập thiết kế giao diện
└── Report/
    ├── GD1.pdf                    # Báo cáo giai đoạn 1 – phân tích nghiệp vụ & hệ thống
    └── GĐ2.pdf                    # Báo cáo giai đoạn 2 – thiết kế hệ thống
```

| Tài liệu | Mô tả |
|---|---|
| `DOAN_PTTKHTTT.pdf` | Đặc tả bài toán và thang điểm đánh giá |
| `Report/GD1.pdf` | Use case nghiệp vụ, đặc tả UC, activity diagram, object diagram; use case hệ thống và đặc tả |
| `Report/GĐ2.pdf` | Cơ sở dữ liệu quan hệ và sơ đồ lớp mức phân tích |
| `BT-Thiet ke giao dien.pdf` | Yêu cầu / bài tập thiết kế giao diện bổ trợ |

---

## 5. Tiến độ theo thang điểm đề bài

| Giai đoạn | Nội dung | Trọng số |
|---|---|---|
| Phân tích nghiệp vụ | Use case nghiệp vụ, đặc tả, activity diagram, object diagram | 35% |
| Phân tích hệ thống | Use case hệ thống, đặc tả use case hệ thống | 20% |
| Thiết kế hệ thống | CSDL quan hệ, màn hình giao diện, sơ đồ lớp, sequence | 30% |
| Cài đặt hệ thống | Mỗi sinh viên triển khai một giao diện minh họa | 15% |

---

## 6. Phương pháp thực hiện

Đồ án được thực hiện theo hướng tiếp cận mô hình hóa hướng đối tượng / UML trong phân tích thiết kế hệ thống thông tin:

- Mô hình hóa nghiệp vụ trước, sau đó xác định phạm vi tự động hóa.
- Phân tách rõ tác nhân bên ngoài, business worker và thực thể nghiệp vụ.
- Chuyển từ mô hình phân tích sang thiết kế dữ liệu và tương tác hệ thống.
- Các quyết định thiết kế bám quy tắc nghiệp vụ trong đề (hạn thanh toán, gia hạn, trợ giá đơn vị, phát hành phiếu dự thi…).

---

## 7. Hướng dẫn đọc tài liệu

1. Đọc `DOAN_PTTKHTTT.pdf` để nắm bài toán và tiêu chí chấm.  
2. Đọc `Report/GD1.pdf` cho phần phân tích.  
3. Đọc `Report/GĐ2.pdf` cho phần thiết kế.  
4. Tham chiếu `BT-Thiet ke giao dien.pdf` khi triển khai giao diện.

---

## 8. Ghi chú khoa học

- Nội dung báo cáo trình bày theo mẫu được cung cấp trên hệ thống môn học.
- Các giả định bổ sung (nếu có) cần được nêu rõ trong báo cáo và giữ nhất quán giữa sơ đồ, đặc tả và thiết kế.
- Tài liệu trong kho này phục vụ mục đích học thuật của đồ án nhóm; không thay thế quy trình vận hành thực tế của đơn vị ACCI ngoài đời.

---

© Nhóm 05 — Đồ án PTTK HTTT, ĐH KHTN, ĐHQG-HCM
