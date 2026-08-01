# BÁO CÁO ĐỒ ÁN – GIAI ĐOẠN 1
## HỆ THỐNG QUẢN LÝ TRUNG TÂM TỔ CHỨC THI CHỨNG CHỈ ANH NGỮ VÀ TIN HỌC ACCI

**Môn học:** Phân tích Thiết kế Hệ thống thông tin (TH2012)  
**Học kỳ:** HK2 – Năm học 2024–2025  
**Trường:** ĐH Khoa học Tự nhiên, ĐHQG-HCM – Khoa CNTT – Bộ môn Hệ thống thông tin  
**GVHD:** *[Điền họ tên GVHD theo lớp]*  
**Nhóm:** 05  

> Bản này **giữ toàn bộ nội dung nhóm đã làm lúc đầu** (5 UC nghiệp vụ gốc, activity 4 quy trình, object diagram kịch bản Nguyễn Văn A / GG English Center, đặc tả thanh toán–gia hạn–cấp CC) và **bổ sung chuẩn hóa** theo đề + mẫu môn: giới thiệu bài toán, business worker/entity, UC thiếu, đặc tả đủ khung, UC hệ thống đúng tầng tự động hóa.

---

## THÔNG TIN NHÓM

| Mã nhóm | MSSV | Họ và tên | Đóng góp | Ghi chú |
|---|---|---|---|---|
| NHÓM 05 | 22127107 | Nguyễn Thế Hiển | 20% | Nhóm trưởng |
| NHÓM 05 | 22127217 | Trần Xuân Kiên | 20% | |
| NHÓM 05 | 22127355 | Nguyễn Trần Đại Quốc | 20% | |
| NHÓM 05 | 22127356 | Trần Nguyễn Lộc Quý | 20% | |
| NHÓM 05 | 20127293 | Quí Nguyễn Phước Định Quân | 20% | |

**Lớp:** *[Điền mã lớp thực hành]*

### Bảng phân công Giai đoạn 1

| STT | Sinh viên | Công việc (bản gốc + phần bổ sung) | Mức độ |
|---|---|---|---|
| 1 | Nguyễn Thế Hiển | UC nghiệp vụ tổng thể; đặc tả Lập phiếu ĐK (cá nhân + đơn vị); tổng hợp báo cáo | 100% |
| 2 | Trần Xuân Kiên | Đặc tả Thanh toán (bản gốc); Activity thanh toán–phát hành; quy tắc trợ giá/hủy 3 ngày | 100% |
| 3 | Nguyễn Trần Đại Quốc | Đặc tả Gia hạn (bản gốc); Activity gia hạn; business worker/entity | 100% |
| 4 | Trần Nguyễn Lộc Quý | Đặc tả Cấp chứng chỉ (bản gốc); Activity cấp CC; Object diagram kịch bản | 100% |
| 5 | Quí Nguyễn Phước Định Quân | Use case hệ thống; đặc tả SUC; rà soát chức năng tự động hóa | 100% |

---

## MỤC LỤC

0. Giới thiệu bài toán và phạm vi  
1. Mô hình hóa nghiệp vụ  
 1.1 Use case nghiệp vụ  
 1.2 Đặc tả use case nghiệp vụ  
 1.3 Business worker & business entity  
 1.4 Activity diagram (kèm bảng swimlane)  
 1.5 Object diagram (kịch bản chi tiết)  
2. Phân tích hệ thống  
 2.1 Use case hệ thống  
 2.2 Đặc tả use case hệ thống (đầy đủ)  
3. Phụ lục quy tắc nghiệp vụ & đối chiếu đề bài

---

# 0. GIỚI THIỆU BÀI TOÁN VÀ PHẠM VI

## 0.1. Bối cảnh (theo đề đồ án)

Trung tâm tổ chức thi chứng chỉ anh ngữ và tin học **ACCI** cung cấp chương trình khảo sát tiếng Anh và tin học cho các cấp độ từ tiểu học đến đại học. Hiện quy trình vận hành dựa nhiều vào tiếp nhận thủ công, email và bảng tính — dễ sai sót khi quản lý sĩ số, hạn thanh toán, phát hành phiếu dự thi và giao chứng chỉ.

## 0.2. Các quy trình nghiệp vụ cốt lõi trong đề

1. **Đăng ký kiểm tra** — khách hàng tự do / đơn vị  
2. **Thanh toán và phát hành phiếu dự thi** — hạn 3 ngày; PDT trước thi 2 tuần  
3. **Gia hạn thời gian thi** — tối đa 2 lần/PDT; trước giờ thi ≥ 24h  
4. **Cấp chứng chỉ** — nhận tại trung tâm hoặc gửi bưu điện (đơn vị)

## 0.3. Yêu cầu đồ án & thang điểm liên quan GĐ1

| Nội dung | Artifact | Trọng số |
|---|---|---|
| Phân tích nghiệp vụ | Use case NV, đặc tả, Activity, Object | 35% |
| Phân tích hệ thống | Use case HT, đặc tả UC hệ thống | 20% |

## 0.4. Phạm vi Giai đoạn 1

- Trong phạm vi: mô hình hóa 4 quy trình đề bài + các nghiệp vụ hỗ trợ (nhập kết quả, hủy quá hạn).  
- Ngoài phạm vi GĐ1: thiết kế CSDL/UI/Sequence/cài đặt (trình bày ở GĐ2).

## 0.5. Giả định làm rõ từ đề (để mô hình nhất quán)

| Mã | Giả định |
|---|---|
| A-01 | Đơn vị có số thí sinh **> 20** được trợ giá **10%**, mức giảm **tối đa 15%** tổng phí (đề viết trùng điều kiện; nhóm thống nhất cách hiểu này). |
| A-02 | “Đủ số lượng theo quy định” với đơn vị: tối thiểu bằng sức chứa tối thiểu do trung tâm cấu hình cho từng loại kỳ thi. |
| A-03 | Trường hợp đặc biệt gia hạn miễn phí gồm: bệnh tật, tai nạn, tang sự (có minh chứng). |

---

# 1. MÔ HÌNH HÓA NGHIỆP VỤ

## 1.1. Use case nghiệp vụ

### 1.1.1. Mục tiêu

Mô tả nghiệp vụ ACCI **trước khi tin học hóa**: ai yêu cầu dịch vụ gì, worker nào thực hiện, entity nào được tạo/cập nhật.

### 1.1.2. Tác nhân nghiệp vụ (business actor)

| Tác nhân | Loại | Mô tả |
|---|---|---|
| Khách hàng | Primary | Cá nhân tự do hoặc đơn vị (trung tâm luyện thi, trường học…) |
| Đơn vị chấm thi | Primary | Nhận bài thi, trả kết quả và chứng chỉ |
| Time | Primary (temporal) | Sự kiện thời gian: trước thi 2 tuần; quá hạn thanh toán 3 ngày |

> **Lưu ý chuẩn môn:** Nhân viên tiếp nhận / kế toán / nhập liệu là **business worker** bên trong tổ chức, không đặt làm actor ngoài trên lược đồ BUC.

### 1.1.3. Lược đồ Use case nghiệp vụ

![Use case nghiệp vụ](diagrams/buc_nghiep_vu.png)

### 1.1.4. Danh sách Use case nghiệp vụ

| Mã | Use case | Có trong bản gốc? | Ghi chú |
|---|---|---|---|
| BUC-01 | Lập phiếu đăng ký | Có | Bổ sung luồng đơn vị |
| BUC-02 | Thanh toán phiếu đăng ký | Có | Giữ logic gốc + trợ giá/CK |
| BUC-03 | Phát hành phiếu dự thi | Có | Sửa actor: Time/trung tâm (không phải KH) |
| BUC-04 | Gia hạn thời gian thi | Có | Làm rõ đặc biệt vs có phí |
| BUC-05 | Nhập kết quả và chứng chỉ | **Bổ sung** | Tách từ quy trình cấp CC trong đề |
| BUC-06 | Cấp / giao chứng chỉ | Có (gốc: Cấp chứng chỉ) | Chi tiết tự do/đơn vị |
| BUC-07 | Hủy phiếu đăng ký quá hạn | **Bổ sung** | Theo quy tắc 3 ngày của đề |

**Quan hệ include/extend (đã chỉnh cho đúng UML):**
- `Lập phiếu đăng ký` **«include»** `Cung cấp thông tin đăng ký`
- `Phát hành phiếu dự thi` **«include»** `Ghi nhận thông tin dự thi`
- `Thanh toán phí gia hạn` **«extend»** `Gia hạn thời gian thi` (khi không thuộc TH đặc biệt)

> So với bản gốc: bỏ quan hệ `Gia hạn «extend» Lập phiếu đăng ký` vì gia hạn gắn **phiếu dự thi**, không phải bước mở rộng của lập phiếu.

---

## 1.2. Đặc tả use case nghiệp vụ

### BUC-01 – Lập phiếu đăng ký

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Lập phiếu đăng ký |
| Mô tả | *(giữ ý bản gốc)* UC bắt đầu khi khách hàng muốn đăng ký thi; mô tả tiếp nhận thông tin, kiểm tra điều kiện và lập phiếu đăng ký. Bổ sung luồng đơn vị theo đề. |
| Tác nhân chính | Khách hàng |
| Worker liên quan | Nhân viên tiếp nhận |
| Sự kiện kích hoạt | KH yêu cầu đăng ký trực tiếp, hoặc đơn vị gửi email danh sách |
| Tiền điều kiện | Trung tâm còn lịch / khả năng tổ chức tương ứng |
| Hậu điều kiện | Có phiếu đăng ký trạng thái **Chờ thanh toán**; sĩ số lịch thi được cập nhật |
| UC liên quan | «include» Cung cấp thông tin đăng ký |

**Dữ liệu đầu vào:** thông tin người đăng ký, thông tin người thi (họ tên, ngày sinh, CMND, liên hệ), loại chứng chỉ (Anh ngữ/Tin học), lịch mong muốn / danh sách thí sinh đơn vị.  
**Dữ liệu đầu ra:** Phiếu đăng ký (in/PDF), phản hồi email cho đơn vị.

**Dòng sự kiện chính – khách hàng tự do** *(kết hợp bản gốc)*
1. Nhân viên tiếp nhận tiếp nhận yêu cầu lập phiếu đăng ký.
2. Nhân viên yêu cầu khách hàng cung cấp thông tin đăng ký (người ĐK + người thi + loại bài thi).
3. Nhân viên kiểm tra thông tin cá nhân và loại bài thi.
4. Nhân viên/hệ thống nghiệp vụ hiển thị danh sách lịch thi có sẵn còn chỗ.
5. Nhân viên ghi nhận lịch thi khách hàng đã chọn (có thể nhiều lịch / nhiều loại).
6. Nhân viên lập phiếu đăng ký và xác nhận thông tin.
7. Nhân viên lưu/in phiếu đăng ký; cập nhật số lượng thí sinh của lịch tương ứng.

**Dòng sự kiện chính – khách hàng đơn vị** *(bổ sung theo đề)*
1. Đơn vị gửi email gồm danh sách thí sinh và thời gian mong muốn dự thi.
2. Nhân viên kiểm tra thông tin đăng ký của đơn vị.
3. Kiểm tra điều kiện tổ chức: đủ số lượng theo quy định **và** đủ nhân viên coi thi + phòng thi trống.
4. Nếu đạt: lên lịch, xếp phòng, gửi phản hồi cho đơn vị.
5. Chuyển yêu cầu thanh toán sang nhân viên kế toán.

**Dòng thay thế / ngoại lệ**
- A1 *(gốc)*: Thông tin đăng ký không hợp lệ → yêu cầu nhập lại.
- A2 *(gốc)*: Không có lịch thi phù hợp → khách có thể đăng ký sau.
- A3 *(bổ sung)*: Đơn vị không đủ điều kiện tổ chức → từ chối hoặc đề xuất lịch khác.

---

### BUC-02 – Thanh toán phiếu đăng ký

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Thanh toán phiếu đăng ký |
| Mô tả | *(gốc)* UC bắt đầu khi khách hàng muốn thanh toán phí đăng ký; mô tả kiểm tra thông tin và ghi nhận thanh toán. |
| Tác nhân chính | Khách hàng |
| Worker liên quan | Nhân viên kế toán |
| Sự kiện kích hoạt | Khách hàng chuyển/nộp phiếu đăng ký cho kế toán |
| Tiền điều kiện | Phiếu ở Chờ thanh toán; còn trong hạn 3 ngày kể từ ngày ĐK |
| Hậu điều kiện | Phiếu = **Đã thanh toán**; có hóa đơn/phiếu thanh toán |

**Dòng sự kiện chính** *(gốc + bổ sung trợ giá/CK)*
1. Nhân viên kế toán tiếp nhận yêu cầu thanh toán.
2. Nhân viên kế toán kiểm tra trạng thái phiếu đăng ký / tính hợp lệ theo quy định thanh toán.
3. Nếu khách hàng đơn vị và số thí sinh > 20: tính trợ giá 10%, trần giảm 15%.
4. Nhân viên yêu cầu khách hàng chọn phương thức thanh toán (tiền mặt; đơn vị thêm chuyển khoản).
5. Nhân viên ghi nhận giao dịch thanh toán / lập hóa đơn.
6. Nhân viên cập nhật trạng thái phiếu đăng ký = Đã thanh toán.

**Dòng thay thế**
- A1 *(gốc)*: Bước 2 phiếu không hợp lệ → thông báo lỗi, kết thúc.
- A2 *(gốc)*: Bước 5 thanh toán thất bại → yêu cầu thực hiện lại.
- A3 *(bổ sung)*: Chuyển khoản — gửi phiếu qua email → đơn vị gửi mã TT → kế toán duyệt.

**Quy tắc liên quan:** quá 3 ngày chưa TT → BUC-07.

---

### BUC-03 – Phát hành phiếu dự thi

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Phát hành phiếu dự thi |
| Mô tả | *(gốc)* UC nhằm xác nhận thông tin và gửi phiếu dự thi trước ngày thi. |
| Tác nhân chính | **Time** (trung tâm chủ động theo lịch) — *đã sửa so với bản gốc gắn nhầm KH* |
| Worker liên quan | Nhân viên tiếp nhận (xử lý ngoại lệ) |
| Sự kiện kích hoạt | Còn **2 tuần** trước ngày thi |
| Tiền điều kiện | Đăng ký đã thanh toán, chưa phát hành PDT |
| Hậu điều kiện | Có PDT (SBD, thời gian, địa điểm); email đã gửi; dữ liệu lưu để điểm danh/nhập điểm |

**Dòng sự kiện chính** *(giữ 4 bước gốc, chỉnh chủ thể)*
1. Kiểm tra danh sách phiếu/chi tiết đăng ký đã thanh toán đến hạn phát hành.
2. Tạo phiếu dự thi với số báo danh, lịch thi, phòng/địa điểm.
3. Gửi email thông báo phiếu dự thi cho khách hàng.
4. Ghi nhận thông tin phát hành phiếu dự thi.

**Ngoại lệ A1 *(gốc)*:** Lỗi dữ liệu ở bước 2 → thông báo nhân viên xử lý, kết thúc/nhánh thủ công.

---

### BUC-04 – Gia hạn thời gian thi

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Gia hạn thời gian thi |
| Mô tả | *(gốc)* UC bắt đầu khi khách hàng yêu cầu gia hạn lịch thi; kiểm tra điều kiện và cập nhật lịch mới. |
| Tác nhân chính | Khách hàng |
| Worker liên quan | NV tiếp nhận, NV kế toán |
| Sự kiện kích hoạt | Khách hàng yêu cầu gia hạn |
| Tiền điều kiện | Có PDT; số lần gia hạn < 2; trước giờ thi ≥ 24h |
| Hậu điều kiện | Lịch mới được ghi nhận; vào danh sách chờ phát hành PDT mới |
| UC liên quan | «extend» Thanh toán phí gia hạn |

**Dòng sự kiện chính** *(gốc 7 bước, chỉnh đúng logic đề)*
1. Nhân viên tiếp nhận kiểm tra yêu cầu gia hạn (PDT + minh chứng nếu có).
2. Nhân viên kiểm tra điều kiện gia hạn (số lần, 24h).
3. Nhân viên hiển thị danh sách lịch thi thay thế còn chỗ.
4. Nhân viên ghi nhận lịch thi khách hàng đã chọn.
5. Nhân viên cập nhật phiếu đăng ký / chi tiết đăng ký.
6. Nhân viên kế toán kiểm tra và thu phí gia hạn **nếu không thuộc TH đặc biệt**.
7. Cập nhật trạng thái sau gia hạn; đưa vào chờ phát hành PDT mới.

**Dòng thay thế**
- A1 *(gốc)*: Yêu cầu không hợp lệ → từ chối.
- A2 *(gốc)*: Không có lịch phù hợp → khách hủy yêu cầu.

---

### BUC-05 – Nhập kết quả và chứng chỉ *(bổ sung)*

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Nhập kết quả và chứng chỉ |
| Mô tả | Ghi nhận kết quả từ đơn vị chấm thi vào sổ/hệ thống (thay cho “bảng tính” trong đề) |
| Tác nhân chính | Đơn vị chấm thi |
| Worker liên quan | Nhân viên nhập liệu |
| Sự kiện kích hoạt | Nhận kết quả và chứng chỉ từ đơn vị chấm |
| Tiền điều kiện | Thí sinh đã thi; tồn tại PDT |
| Hậu điều kiện | Có kết quả + thông tin CC; đã email thông báo khách hàng |

**Dòng sự kiện chính**
1. Trung tâm chuyển bài thi sang đơn vị chấm thi.
2. Đơn vị chấm gửi kết quả và chứng chỉ về trung tâm.
3. Nhân viên nhập liệu ghi nhận điểm, xếp loại, số chứng chỉ, ngày cấp.
4. Email thông báo kết quả và thời gian nhận chứng chỉ.

---

### BUC-06 – Cấp / giao chứng chỉ

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Cấp / giao chứng chỉ |
| Mô tả | *(gốc)* UC bắt đầu khi khách hàng muốn nhận chứng chỉ; kiểm tra thông tin và cấp phát. |
| Tác nhân chính | Khách hàng |
| Worker liên quan | Nhân viên tiếp nhận |
| Sự kiện kích hoạt | KH yêu cầu nhận CC, hoặc đợt gửi bưu điện đơn vị |
| Tiền điều kiện | Đã có chứng chỉ chờ giao |
| Hậu điều kiện | Trạng thái = Đã nhận / Đã gửi bưu điện |

**Dòng sự kiện chính – tự do** *(gốc)*
1. Nhân viên kiểm tra danh sách chứng chỉ có sẵn.
2. Nhân viên xác nhận thông tin khách hàng.
3. Nhân viên tìm kiếm thông tin chứng chỉ.
4. Nhân viên cấp chứng chỉ cho khách hàng.
5. Nhân viên cập nhật trạng thái chứng chỉ đã cấp/đã nhận.

**Dòng sự kiện chính – đơn vị** *(theo đề)*
1. Lấy địa chỉ từ phiếu đăng ký ban đầu.
2. Chuyển bưu điện.
3. Cập nhật trạng thái đã gửi bưu điện.

**Dòng thay thế *(gốc)***
- A1: Thông tin KH không hợp lệ → nhập lại.
- A2: Chứng chỉ chưa có → thông báo chờ.

---

### BUC-07 – Hủy phiếu đăng ký quá hạn *(bổ sung)*

| Hạng mục | Nội dung |
|---|---|
| Tên Use Case | Hủy phiếu đăng ký quá hạn |
| Mô tả | Hủy phiếu chưa thanh toán sau 3 ngày kể từ ngày đăng ký |
| Tác nhân chính | Time |
| Worker liên quan | Nhân viên kế toán (giám sát) |
| Sự kiện kích hoạt | Quá 3 ngày & trạng thái vẫn Chờ thanh toán |
| Tiền điều kiện | Tồn tại phiếu quá hạn |
| Hậu điều kiện | Phiếu = Đã hủy; hoàn sĩ số lịch thi |

**Dòng sự kiện chính**
1. Xác định các phiếu Chờ thanh toán có NgayDangKy + 3 < hôm nay.
2. Đổi trạng thái Đã hủy.
3. Giảm SoLuongDaDK của các kỳ thi tương ứng.
4. (Tuỳ chính sách) thông báo khách hàng.

---

## 1.3. Xác định business worker và business entity

### 1.3.1. Quy trình đăng ký kiểm tra

| Vai trò | Thành phần |
|---|---|
| Business worker | Nhân viên tiếp nhận |
| Business entity | Thông tin KH, Thông tin người thi, Lịch đánh giá, Quy định tổ chức đơn vị, Phiếu đăng ký, Phòng thi, Phân công coi thi |

### 1.3.2. Thanh toán & phát hành PDT

| Vai trò | Thành phần |
|---|---|
| Business worker | Nhân viên kế toán; Nhân viên tiếp nhận (giám sát PDT) |
| Business entity | Phiếu ĐK, Quy định thanh toán, Hóa đơn/Phiếu TT, Mã giao dịch, Phiếu dự thi, Email thông báo |

### 1.3.3. Gia hạn thời gian thi

| Vai trò | Thành phần |
|---|---|
| Business worker | NV tiếp nhận; NV kế toán |
| Business entity | PDT, Minh chứng, Quy định gia hạn, Lịch thay thế, Phiếu gia hạn, Phí gia hạn |

### 1.3.4. Nhập kết quả & cấp chứng chỉ

| Vai trò | Thành phần |
|---|---|
| Business worker | NV nhập liệu; NV tiếp nhận |
| Business entity | Bài thi, Kết quả thi, Chứng chỉ, Xác nhận đã nhận, Địa chỉ bưu điện |

---

## 1.4. Activity diagram

### 1.4.1. Quy trình đăng ký kiểm tra

![Activity đăng ký](diagrams/act_dang_ky.png)

**Bảng swimlane / trách nhiệm**

| Bước | Worker / Actor | Entity đụng đến |
|---|---|---|
| Cung cấp thông tin | Khách hàng | Thông tin ĐK |
| Kiểm tra hợp lệ / lịch | NV tiếp nhận | Lịch thi, Quy định |
| Lập & in phiếu | NV tiếp nhận | Phiếu đăng ký |
| Email + xếp phòng (đơn vị) | NV tiếp nhận | Phòng thi, Phân công coi thi |
| Chuyển thanh toán | NV tiếp nhận → NV kế toán | Phiếu đăng ký |

### 1.4.2. Quy trình thanh toán và phát hành phiếu dự thi

![Activity thanh toán](diagrams/act_thanh_toan.png)

| Bước | Worker / Actor | Entity |
|---|---|---|
| Kiểm tra phiếu / lập HĐ | NV kế toán | Phiếu ĐK, Hóa đơn |
| Trợ giá / chuyển khoản | NV kế toán, Đơn vị | Phiếu TT, Mã GD |
| Phát hành PDT + email | Time / Trung tâm | PDT |
| Hủy quá 3 ngày | Time / NV kế toán | Phiếu ĐK |

### 1.4.3. Quy trình gia hạn thời gian thi

![Activity gia hạn](diagrams/act_gia_han.png)

| Bước | Worker | Entity |
|---|---|---|
| Kiểm tra điều kiện | NV tiếp nhận | PDT, Quy định GH |
| Chọn lịch mới | KH + NV tiếp nhận | Lịch thay thế |
| Thu phí (nếu có) | NV kế toán | Phiếu gia hạn |
| Chờ phát hành PDT mới | NV tiếp nhận / Time | PDT mới |

### 1.4.4. Quy trình cấp chứng chỉ

![Activity chứng chỉ](diagrams/act_chung_chi.png)

| Bước | Worker / Actor | Entity |
|---|---|---|
| Chấm thi | Đơn vị chấm thi | Bài thi, Kết quả |
| Nhập liệu + email | NV nhập liệu | Kết quả, CC |
| Trả quầy / gửi bưu điện | NV tiếp nhận | CC, Xác nhận nhận |

---

## 1.5. Object diagram (kịch bản chi tiết – giữ bản gốc, chuẩn hóa tên)

### 1.5.1. Mô tả kịch bản *(từ object diagram gốc)*

Tại thời điểm khảo sát:

**Khách hàng tự do**
- `kh1: KhachHang` — Nguyễn Văn A, loại TuDo  
- `pdk1` — phiếu Anh ngữ **đã thanh toán** → đã có `pdt1` (01/04/2025, P001)  
- `gh1` — yêu cầu gia hạn vì **gãy tay** (đặc biệt, đã duyệt) → PDT mới `pdt1b` (28/04/2025, P103)  
- `pdk2` — phiếu Tin học **chờ thanh toán** (chưa có PDT)

**Khách hàng đơn vị**
- `kh2: KhachHang` — GG English Center, loại DonVi  
- Người thi: Trần Văn D, Đỗ Văn B  
- Các phiếu/chi tiết tương ứng; `pdt2` của Trần Văn D đã có `kq1` điểm 7.5 và `cc1` (cấp 18/04/2025, hạn 18/04/2027)

**Worker**
- `nv1` Tiếp nhận — lập/tiếp nhận phiếu  
- `nv2` Kế toán — kiểm tra thanh toán / phát hành liên quan thu phí  

![Object diagram](diagrams/object_diagram.png)

### 1.5.2. Bảng đối tượng & liên kết

| Đối tượng | Thuộc tính chính | Liên kết |
|---|---|---|
| kh1 | TuDo, Nguyen Van A | pdk1, pdk2, nt1 |
| kh2 | DonVi, GG English Center | pdk3…, nt2, nt3 |
| pdk1 | DaThanhToan, AnhNgu | ct1 → pdt1 |
| pdk2 | ChoThanhToan, TinHoc | ct2 (chưa PDT) |
| pdt1 | SBD100, 01/04/2025, P001 | gh1 → pdt1b |
| pdt1b | SBD100, 28/04/2025, P103 | sau gia hạn |
| pdt2 | SBD201, 04/04/2025 | kq1 → cc1 |
| gh1 | DacBiet, Gay tay, DaDuyet | pdt1 |
| cc1 | CC201, 7.5, 18/04/2025–18/04/2027 | gửi/trả cho kh2 |

---

# 2. PHÂN TÍCH HỆ THỐNG

## 2.1. Use case hệ thống

Mục tiêu: xác định chức năng **tin học hóa** — hệ thống làm gì, actor nào tương tác với phần mềm.

### 2.1.1. Tác nhân hệ thống

| Tác nhân | Vai trò trên phần mềm |
|---|---|
| Quản trị hệ thống | Login, QL nhân viên, QL lịch/phòng |
| Nhân viên tiếp nhận | Lập ĐK, gia hạn, giao CC, tra cứu |
| Nhân viên kế toán | Thanh toán, phí gia hạn |
| Nhân viên nhập liệu | Nhập kết quả & CC |
| Khách hàng | Cung cấp thông tin / tra cứu (nếu có cổng) |
| Time | Job phát hành PDT & hủy quá hạn |

![Use case hệ thống](diagrams/suc_he_thong.png)

### 2.1.2. Danh sách Use case hệ thống

| Mã | Use case | Actor chính | Nguồn |
|---|---|---|---|
| SUC-01 | Đăng nhập / Đăng xuất | NV, QT | Bổ sung |
| SUC-02 | Quản lý nhân viên | Quản trị | Bổ sung |
| SUC-03 | Quản lý lịch thi & phòng thi | Quản trị | Bổ sung |
| SUC-04 | Lập phiếu đăng ký | NV tiếp nhận | Gốc (đã sửa đặc tả) |
| SUC-05 | Đăng ký theo lô đơn vị | NV tiếp nhận | Bổ sung |
| SUC-06 | Thanh toán phiếu đăng ký | NV kế toán | Gốc |
| SUC-07 | Hủy phiếu đăng ký quá hạn | Time | Bổ sung |
| SUC-08 | Phát hành phiếu dự thi | Time | Gốc |
| SUC-09 | Gia hạn thời gian thi | NV tiếp nhận | Gốc |
| SUC-10 | Thanh toán phí gia hạn | NV kế toán | Bổ sung (extend) |
| SUC-11 | Nhập kết quả & chứng chỉ | NV nhập liệu | Bổ sung |
| SUC-12 | Cấp / giao chứng chỉ | NV tiếp nhận | Gốc |
| SUC-13 | Tra cứu chứng chỉ | NV / KH | Bổ sung |

**Quan hệ hệ thống**
- SUC-04/05 «include» Cung cấp/nhập thông tin đăng ký  
- SUC-08 «include» Ghi nhận thông tin dự thi  
- SUC-06 «extend» Tính trợ giá đơn vị (khi >20 TS)  
- SUC-09 «extend» SUC-10 (không phải TH đặc biệt)

---

## 2.2. Đặc tả use case hệ thống (đầy đủ)

### SUC-01 – Đăng nhập / Đăng xuất

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Xác thực nhân viên và thiết lập phiên làm việc theo vai trò |
| Kích hoạt | Người dùng mở hệ thống và chọn Đăng nhập |
| Actor | Quản trị, NV tiếp nhận, NV kế toán, NV nhập liệu |
| Tiền điều kiện | Tài khoản Active |
| Hậu điều kiện | Có phiên đăng nhập; phân quyền theo VaiTro |

**Main:** nhập username/password → hệ thống xác thực → điều hướng menu theo vai trò.  
**Alt:** sai mật khẩu / bị khóa → từ chối.

---

### SUC-02 – Quản lý nhân viên

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Thêm/sửa/khóa tài khoản nhân viên và gán vai trò |
| Actor | Quản trị |
| Tiền điều kiện | Đã đăng nhập quyền Quản trị |
| Hậu điều kiện | Danh mục nhân viên được cập nhật |

**Main:** mở QL NV → tạo/cập nhật (họ tên, vai trò, username) → lưu.  
**Alt:** trùng TenDangNhap → lỗi.

---

### SUC-03 – Quản lý lịch thi & phòng thi

| Hạng mục | Nội dung |
|---|---|
| Mô tả | CRUD phòng thi và kỳ thi (ngày giờ, loại, sức chứa, phòng) |
| Actor | Quản trị |
| Tiền điều kiện | Đã đăng nhập Quản trị |
| Hậu điều kiện | Lịch thi sẵn sàng cho đăng ký |

**Main:** nhập phòng (tên, địa điểm, sức chứa) → tạo kỳ thi gắn phòng → lưu.  
**Alt:** trùng lịch phòng / sức chứa ≤ 0 → từ chối.

---

### SUC-04 – Lập phiếu đăng ký *(đã sửa lỗi copy-paste bản gốc)*

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Hệ thống tạo phiếu đăng ký + chi tiết từ dữ liệu nhập |
| Kích hoạt | NV tiếp nhận chọn “Lập phiếu đăng ký” |
| Actor | NV tiếp nhận; Khách hàng cung cấp TT |
| UC liên quan | «include» Nhập thông tin đăng ký |
| Tiền điều kiện | NV đã login; có lịch còn chỗ |
| Hậu điều kiện | Lưu `PhieuDangKy` + `ChiTietDangKy`; tăng `SoLuongDaDK` |

**Dòng sự kiện chính** *(đúng nghiệp vụ lập phiếu — không còn nhầm sang phát hành PDT)*
1. Hệ thống hiển thị form lập phiếu.
2. NV nhập thông tin KH / người thi / loại chứng chỉ.
3. Hệ thống kiểm tra hợp lệ (bắt buộc, CMND, email…).
4. Hệ thống hiển thị lịch thi còn chỗ.
5. NV ghi nhận các lịch KH chọn.
6. Hệ thống tạo phiếu (ChoThanhToan) + chi tiết.
7. Hệ thống cập nhật sĩ số và xuất/in phiếu.

**Ngoại lệ:** E1 dữ liệu sai; E2 lịch hết chỗ.

---

### SUC-05 – Đăng ký theo lô đơn vị

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Nhập/import danh sách thí sinh đơn vị, kiểm tra điều kiện tổ chức, xếp lịch/phòng |
| Actor | NV tiếp nhận |
| Tiền điều kiện | Có file/danh sách hợp lệ; còn phòng + giám thị |
| Hậu điều kiện | Một phiếu ĐK đơn vị + nhiều chi tiết; trạng thái chờ TT |

**Main:** import danh sách → validate → kiểm tra đủ điều kiện → xếp lịch/phòng → tạo phiếu → gửi phản hồi email.  
**Alt:** không đủ điều kiện tổ chức → dừng và thông báo.

---

### SUC-06 – Thanh toán phiếu đăng ký

| Hạng mục | Nội dung |
|---|---|
| Mô tả | *(gốc)* Thanh toán phiếu đăng ký cho khách hàng trên hệ thống |
| Kích hoạt | KH gửi phiếu cho NV kế toán / NV mở chức năng TT |
| Actor | NV kế toán |
| Tiền điều kiện | Phiếu ChoThanhToan, chưa quá 3 ngày |
| Hậu điều kiện | Có `ThanhToan`; phiếu DaThanhToan |

**Main**
1. Hệ thống tra cứu phiếu theo mã.
2. Kiểm tra trạng thái & hạn TT.
3. (Extend) tính trợ giá nếu đơn vị >20 TS.
4. NV chọn hình thức TT và xác nhận.
5. Hệ thống lưu giao dịch + cập nhật trạng thái + xuất biên nhận/email.

**Alt:** A1 phiếu không hợp lệ; A2 TT thất bại → thử lại.

---

### SUC-07 – Hủy phiếu đăng ký quá hạn

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Job tự động hủy phiếu quá 3 ngày chưa thanh toán |
| Actor | Time |
| Tiền điều kiện | Có phiếu quá hạn |
| Hậu điều kiện | TrangThai=DaHuy; hoàn sĩ số |

**Main:** scheduler quét phiếu → cập nhật DaHuy → giảm SoLuongDaDK → ghi log/thông báo.

---

### SUC-08 – Phát hành phiếu dự thi

| Hạng mục | Nội dung |
|---|---|
| Mô tả | *(gốc)* Phát hành PDT trước thi 2 tuần |
| Kích hoạt | Thời điểm còn 14 ngày đến NgayGioThi |
| Actor | Time |
| UC liên quan | «include» Ghi nhận thông tin dự thi |
| Tiền điều kiện | Chi tiết ĐK đã thanh toán, chưa có PDT |
| Hậu điều kiện | Có PDT; email đã gửi |

**Main:** truy vấn đến hạn → sinh SBD/tạo PDT → gửi email → cập nhật Đã phát hành.  
**Alt A1 *(gốc)*:** lỗi dữ liệu → báo nhân viên.

---

### SUC-09 – Gia hạn thời gian thi

| Hạng mục | Nội dung |
|---|---|
| Mô tả | *(gốc)* Kiểm tra điều kiện và cập nhật thời gian thi mới trên hệ thống |
| Kích hoạt | KH yêu cầu gia hạn; NV mở chức năng |
| Actor | NV tiếp nhận |
| UC liên quan | «extend» SUC-10 |
| Tiền điều kiện | PDT hợp lệ; <2 lần; ≥24h |
| Hậu điều kiện | Có `GiaHanThi`; lịch mới; chờ PDT mới |

**Main:** *(giữ 7 bước gốc ở tầng hệ thống)* nhận PDT+minh chứng → check điều kiện → đề xuất lịch → chọn lịch → cập nhật → (nếu cần) thu phí → đưa vào hàng đợi phát hành.  
**Alt:** A1 từ chối; A2 không có lịch.

---

### SUC-10 – Thanh toán phí gia hạn

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Thu phí gia hạn khi không thuộc TH đặc biệt |
| Actor | NV kế toán |
| Tiền điều kiện | Yêu cầu gia hạn loại CoPhi đang chờ thu |
| Hậu điều kiện | Đã thu phí; yêu cầu GH = DaDuyet |

---

### SUC-11 – Nhập kết quả & chứng chỉ

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Lưu điểm/xếp loại/thông tin CC và email khách hàng |
| Actor | NV nhập liệu |
| Tiền điều kiện | PDT đã dự thi |
| Hậu điều kiện | Có `KetQuaThi`, `ChungChi`; đã gửi email |

**Main:** nhập SBD → nhập điểm & CC → lưu → gửi email.

---

### SUC-12 – Cấp / giao chứng chỉ

| Hạng mục | Nội dung |
|---|---|
| Mô tả | *(gốc)* Hệ thống hỗ trợ cấp/giao CC sau khi có kết quả |
| Kích hoạt | Có yêu cầu nhận CC / đợt gửi bưu điện |
| Actor | NV tiếp nhận |
| Tiền điều kiện | CC ở ChoNhan |
| Hậu điều kiện | DaNhan hoặc DaGuiBuuDien |

**Main:** tra cứu → xác nhận bàn giao hoặc gửi bưu điện → cập nhật trạng thái.  
**Alt *(gốc)*:** sai thông tin / chưa có CC.

---

### SUC-13 – Tra cứu chứng chỉ

| Hạng mục | Nội dung |
|---|---|
| Mô tả | Tra cứu nhanh kết quả/CC theo SBD, CMND, mã phiếu |
| Actor | NV tiếp nhận (hoặc KH nếu có cổng) |
| Tiền điều kiện | Đã login (với NV) |
| Hậu điều kiện | Hiển thị thông tin; không đổi dữ liệu |

---

# 3. PHỤ LỤC

## 3.1. Quy tắc nghiệp vụ tổng hợp

| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-01 | KH gồm TuDo và DonVi | Đề |
| BR-02 | Một phiếu có thể nhiều người thi / nhiều loại / nhiều lịch | Đề |
| BR-03 | Đơn vị chỉ xếp lịch khi đủ sĩ số + phòng + giám thị | Đề |
| BR-04 | Thanh toán ≤ 3 ngày; quá hạn hủy | Đề |
| BR-05 | Đơn vị >20 TS: trợ giá 10%, trần 15% | Đề + giả định A-01 |
| BR-06 | Đơn vị được CK; cá nhân TT tại quầy | Đề |
| BR-07 | Phát hành PDT trước thi 2 tuần | Đề |
| BR-08 | Gia hạn ≤ 2 lần/PDT; trước giờ thi ≥ 24h | Đề |
| BR-09 | TH đặc biệt có minh chứng: miễn phí; ngược lại thu phí | Đề |
| BR-10 | Cá nhân nhận tại TT; đơn vị gửi bưu điện theo địa chỉ phiếu ĐK | Đề |

## 3.2. Đối chiếu đề bài ↔ artifact GĐ1

| Yêu cầu đề | Artifact trong báo cáo |
|---|---|
| Qui trình đăng ký | BUC-01, Activity 1.4.1, SUC-04/05 |
| Thanh toán + phát hành PDT | BUC-02/03/07, Activity 1.4.2, SUC-06/07/08 |
| Gia hạn | BUC-04, Activity 1.4.3, SUC-09/10 |
| Cấp chứng chỉ | BUC-05/06, Activity 1.4.4, SUC-11/12/13 |
| Use case + đặc tả + Activity + Object | Mục 1.1–1.5 |
| Use case hệ thống + đặc tả | Mục 2.1–2.2 |

## 3.3. Nhật ký kết hợp bản gốc → bản chuẩn hóa

1. Giữ 5 UC gốc + đặc tả thanh toán/gia hạn/cấp CC.  
2. Sửa actor phát hành PDT; sửa đặc tả SUC lập phiếu (copy-paste).  
3. Bổ sung nhập kết quả, hủy quá hạn, QL lịch/phòng, đăng ký lô, tra cứu.  
4. Thêm worker/entity, swimlane, object chi tiết, BR và đối chiếu đề.

---

*Hết báo cáo Giai đoạn 1 – bản đầy đủ (gốc ⊕ bổ sung).*
