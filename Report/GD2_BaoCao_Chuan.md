# BÁO CÁO ĐỒ ÁN – GIAI ĐOẠN 2 / THIẾT KẾ HỆ THỐNG
## HỆ THỐNG QUẢN LÝ TRUNG TÂM TỔ CHỨC THI CHỨNG CHỈ ANH NGỮ VÀ TIN HỌC ACCI

**Môn học:** Phân tích Thiết kế Hệ thống thông tin (TH2012)  
**Học kỳ:** HK2 – Năm học 2024–2025  
**Nhóm:** 05  

| MSSV | Họ và tên | Vai trò | Đóng góp |
|---|---|---|---|
| 22127107 | Nguyễn Thế Hiển | Nhóm trưởng | 20% |
| 22127217 | Trần Xuân Kiên | Thành viên | 20% |
| 22127355 | Nguyễn Trần Đại Quốc | Thành viên | 20% |
| 22127356 | Trần Nguyễn Lộc Quý | Thành viên | 20% |
| 20127293 | Quí Nguyễn Phước Định Quân | Thành viên | 20% |

> Bản này **giữ ERD/class gốc** (KhachHang, NguoiThi, DangKyThi/PhieuDangKy, ThanhToan, KyThi, ChiTietDangKy, PhieuDuThi, GiaHanThi, KetQua, ChungChi) và **bổ sung** phòng thi, nhân viên, từ điển dữ liệu, ràng buộc, Sequence, UI — đủ artifact thiết kế 30% theo đề.

### Phân công Giai đoạn 2

| STT | Sinh viên | Công việc | Mức độ |
|---|---|---|---|
| 1 | Nguyễn Thế Hiển | CSDL QH tổng thể + chuẩn hóa 3NF + ràng buộc | 100% |
| 2 | Trần Xuân Kiên | Từ điển dữ liệu đầy đủ; máy trạng thái | 100% |
| 3 | Nguyễn Trần Đại Quốc | Sơ đồ lớp mức phân tích (nâng từ bản gốc) | 100% |
| 4 | Trần Nguyễn Lộc Quý | Sequence diagram 5 UC lõi | 100% |
| 5 | Quí Nguyễn Phước Định Quân | Thiết kế màn hình giao diện (wireframe) | 100% |

**GVHD / Lớp:** *[Điền]*

---

## MỤC LỤC

0. Liên kết từ Giai đoạn 1  
1. Thiết kế CSDL quan hệ  
2. Từ điển dữ liệu & ràng buộc (đầy đủ)  
3. Sơ đồ lớp mức phân tích  
4. Sequence diagram (kèm bảng bước)  
5. Thiết kế màn hình giao diện  
6. Ánh xạ thiết kế → cài đặt  
Phụ lục SQL đầy đủ

---

# 0. LIÊN KẾT TỪ GIAI ĐOẠN 1

| Artifact GĐ1 | Được hiện thực ở GĐ2 |
|---|---|
| BUC/SUC Lập phiếu ĐK | ERD PhieuDangKy/ChiTietDangKy; Seq lập phiếu; MH-02/03 |
| Thanh toán / trợ giá / hủy 3 ngày | ThanhToan; Seq thanh toán; MH-04; ràng buộc C-04/C-05 |
| Phát hành PDT | PhieuDuThi; Seq phát hành |
| Gia hạn ≤2, 24h | GiaHanThi; Seq gia hạn; MH-05 |
| Nhập KQ / cấp CC | KetQuaThi, ChungChi; Seq cấp CC; MH-06/07 |
| Object diagram kịch bản | Dữ liệu mẫu minh họa ở mục 1.5 |

Theo đề, phần thiết kế gồm: **CSDL QH · Màn hình giao diện · Sơ đồ lớp mức phân tích · Sequence** (30%).

---

# 1. THIẾT KẾ CƠ SỞ DỮ LIỆU QUAN HỆ

## 1.1. Mục tiêu thiết kế

Chuyển mô hình nghiệp vụ/object GĐ1 thành CSDL quan hệ phục vụ vận hành ACCI, thỏa các quy tắc BR-01…BR-10.

## 1.2. Nguyên tắc

1. Đạt **3NF** (loại phụ thuộc bộ phận/bắc cầu).  
2. Tách `KHACH_HANG` và `NGUOI_THI` (bản gốc đã đúng hướng).  
3. Giữ cầu nối `CHI_TIET_DANG_KY` giữa phiếu – người thi – kỳ thi (bản gốc có).  
4. **Bổ sung** `PHONG_THI`, `NHAN_VIEN` (bản gốc thiếu — cần cho xếp phòng & phân quyền).  
5. PDT phát sinh từ **chi tiết đăng ký** (sửa mâu thuẫn bản gốc class: 1 phiếu ≠ 1 PDT).  
6. `GIA_HAN_THI` gắn PDT, tối đa 2.

## 1.3. Lược đồ ERD

![ERD](diagrams/erd.png)

## 1.4. Danh sách thực thể (gốc ⊕ bổ sung)

| Thực thể | Trong bản gốc? | Mô tả |
|---|---|---|
| KHACH_HANG | Có | KH tự do / đơn vị |
| NGUOI_THI | Có | Thí sinh |
| PHIEU_DANG_KY | Có (tên DangKyThi) | Phiếu đăng ký tổng |
| CHI_TIET_DANG_KY | Có | 1 người thi – 1 kỳ thi |
| THANH_TOAN | Có | Giao dịch theo phiếu |
| KY_THI | Có | Lịch thi |
| PHIEU_DU_THI | Có | SBD / PDT |
| GIA_HAN_THI | Có | Yêu cầu gia hạn |
| KET_QUA_THI | Có (KetQua) | Điểm, xếp loại |
| CHUNG_CHI | Có | Chứng chỉ |
| PHONG_THI | **Bổ sung** | Phòng & địa điểm |
| NHAN_VIEN | **Bổ sung** | User nội bộ |

## 1.5. Quan hệ & bản số (đã chỉnh)

| Quan hệ | Bản số | So với gốc |
|---|---|---|
| KHACH_HANG – NGUOI_THI | 1 – 0..* | Giữ |
| KHACH_HANG – PHIEU_DANG_KY | 1 – 0..* | Giữ |
| PHIEU_DANG_KY – CHI_TIET_DANG_KY | 1 – 1..* | Giữ / siết ≥1 |
| NGUOI_THI – CHI_TIET_DANG_KY | 1 – 0..* | Giữ |
| KY_THI – CHI_TIET_DANG_KY | 1 – 0..* | Giữ |
| PHONG_THI – KY_THI | 1 – 0..* | Bổ sung |
| PHIEU_DANG_KY – THANH_TOAN | 1 – 0..* | Giữ ERD; bỏ nối thẳng KH–ThanhToan ở class gốc |
| CHI_TIET_DANG_KY – PHIEU_DU_THI | 1 – 0..1 | **Sửa** (gốc class để 1 phiếu → 1 PDT) |
| PHIEU_DU_THI – GIA_HAN_THI | 1 – 0..2 | Giữ ý max 2 |
| PHIEU_DU_THI – KET_QUA_THI | 1 – 0..1 | Giữ |
| KET_QUA_THI – CHUNG_CHI | 1 – 0..1 | Giữ |
| NHAN_VIEN – PHIEU_DANG_KY | 1 – 0..* | Bổ sung (người lập) |

## 1.6. Dữ liệu mẫu khớp object diagram GĐ1

| MaKH | TenKH | LoaiKH |
|---|---|---|
| KH001 | Nguyen Van A | TuDo |
| KH002 | GG English Center | DonVi |

| MaPDK | MaKH | TrangThai | Ghi chú |
|---|---|---|---|
| PDK100 | KH001 | DaThanhToan | Anh ngữ → PDT SBD100 |
| PDK101 | KH001 | ChoThanhToan | Tin học |
| PDK201 | KH002 | DaThanhToan | có thí sinh Tran Van D |

| MaPDT | SBD | Ngay | Phong | Ghi chú |
|---|---|---|---|---|
| PDT100 | SBD100 | 01/04/2025 | P001 | trước gia hạn |
| PDT100B | SBD100 | 28/04/2025 | P103 | sau gia hạn gãy tay |
| PDT201 | SBD201 | 04/04/2025 | P001 | có KQ 7.5 & CC201 |

---

# 2. TỪ ĐIỂN DỮ LIỆU VÀ RÀNG BUỘC

## 2.1. KHACH_HANG

| Thuộc tính | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| MaKH | CHAR(10) | PK | |
| TenKH | NVARCHAR(100) | NOT NULL | |
| LoaiKH | VARCHAR(10) | CHECK (TuDo, DonVi) | |
| Email | VARCHAR(100) | NOT NULL | |
| SDT | VARCHAR(15) | | |
| DiaChi | NVARCHAR(255) | | dùng gửi bưu điện |

## 2.2. NGUOI_THI

| Thuộc tính | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| MaNT | CHAR(10) | PK | |
| MaKH | CHAR(10) | FK KHACH_HANG | |
| HoTen | NVARCHAR(100) | NOT NULL | |
| NgaySinh | DATE | | |
| Email | VARCHAR(100) | | |
| SDT | VARCHAR(15) | | |
| CMND | VARCHAR(20) | UNIQUE | |

## 2.3. NHAN_VIEN *(bổ sung)*

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaNV | CHAR(10) | PK |
| HoTen | NVARCHAR(100) | NOT NULL |
| VaiTro | VARCHAR(20) | TiepNhan/KeToan/NhapLieu/QuanTri |
| Email | VARCHAR(100) | |
| TenDangNhap | VARCHAR(50) | UNIQUE |
| MatKhauHash | VARCHAR(255) | |
| TrangThai | VARCHAR(10) | Active/Locked |

## 2.4. PHIEU_DANG_KY

| Thuộc tính | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| MaPDK | CHAR(12) | PK | |
| MaKH | CHAR(10) | FK | |
| MaNV_Lap | CHAR(10) | FK NHAN_VIEN | |
| NgayDangKy | DATE | NOT NULL | |
| TongPhi | DECIMAL(12,2) | >=0 | |
| TyLeTroGia | DECIMAL(5,2) | 0..15 | % giảm |
| TrangThai | VARCHAR(20) | ChoThanhToan/DaThanhToan/DaHuy | |

## 2.5. CHI_TIET_DANG_KY

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaCTDK | CHAR(12) | PK |
| MaPDK | CHAR(12) | FK |
| MaNT | CHAR(10) | FK |
| MaKyThi | CHAR(10) | FK |
| TrangThaiThi | VARCHAR(20) | ChoThi/DaPhatHanh/DaThi/DaGiaHan |

## 2.6. THANH_TOAN

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaTT | CHAR(12) | PK |
| MaPDK | CHAR(12) | FK |
| NgayThanhToan | DATETIME | |
| HinhThucTT | VARCHAR(20) | TienMat/ChuyenKhoan |
| MaGiaoDich | VARCHAR(50) | mã CK |
| SoTien | DECIMAL(12,2) | >0 |
| TrangThai | VARCHAR(20) | ChoDuyet/ThanhCong/ThatBai |
| LoaiPhieu | VARCHAR(20) | DangKy/GiaHan |

## 2.7. PHONG_THI *(bổ sung)*

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaPhong | CHAR(10) | PK |
| TenPhong | NVARCHAR(50) | NOT NULL |
| DiaDiem | NVARCHAR(255) | |
| SucChua | INT | >0 |

## 2.8. KY_THI

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaKyThi | CHAR(10) | PK |
| MaPhong | CHAR(10) | FK PHONG_THI |
| TenKyThi | NVARCHAR(100) | |
| LoaiKyThi | VARCHAR(20) | AnhNgu/TinHoc |
| NgayGioThi | DATETIME | NOT NULL |
| SoLuongToiDa | INT | >0 |
| SoLuongDaDK | INT | >=0 ≤ ToiDa |
| SoLuongToiThieuDonVi | INT | >=1 | ngưỡng đơn vị |

## 2.9. PHIEU_DU_THI

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaPDT | CHAR(12) | PK |
| MaCTDK | CHAR(12) | FK UNIQUE |
| SoBaoDanh | VARCHAR(20) | UNIQUE |
| TrangThai | VARCHAR(20) | DaPhatHanh/DaHuy/DaThayThe |
| NgayPhatHanh | DATETIME | |

## 2.10. GIA_HAN_THI

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaGiaHan | CHAR(12) | PK |
| MaPDT | CHAR(12) | FK |
| LoaiGiaHan | VARCHAR(20) | DacBiet/CoPhi |
| LyDo | NVARCHAR(255) | |
| MinhChung | NVARCHAR(255) | đường dẫn/file |
| NgayYeuCau | DATETIME | |
| MaKyThiMoi | CHAR(10) | FK KY_THI |
| PhiGiaHan | DECIMAL(12,2) | >=0 |
| TrangThai | VARCHAR(20) | ChoDuyet/DaDuyet/TuChoi |

## 2.11. KET_QUA_THI

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaKQ | CHAR(12) | PK |
| MaPDT | CHAR(12) | FK UNIQUE |
| DiemThi | DECIMAL(4,2) | |
| XepLoai | NVARCHAR(50) | |
| NgayNhap | DATETIME | |

## 2.12. CHUNG_CHI

| Thuộc tính | Kiểu | Ràng buộc |
|---|---|---|
| MaCC | CHAR(12) | PK |
| MaKQ | CHAR(12) | FK UNIQUE |
| SoChungChi | VARCHAR(30) | UNIQUE |
| NgayCap | DATE | |
| NgayHetHan | DATE | |
| HinhThucNhan | VARCHAR(20) | TaiQuay/BuuDien |
| TrangThaiNhan | VARCHAR(20) | ChoNhan/DaNhan/DaGuiBuuDien |

## 2.13. Ràng buộc nghiệp vụ trên CSDL

| Mã | Ràng buộc | BR |
|---|---|---|
| C-01 | SoLuongDaDK ≤ SoLuongToiDa | BR-02/03 |
| C-02 | COUNT(GiaHan theo MaPDT) ≤ 2 | BR-08 |
| C-03 | NgayYeuCau ≤ NgayGioThi − 24h | BR-08 |
| C-04 | DonVi & số TS>20 ⇒ TyLeTroGia ∈ [10,15] | BR-05 |
| C-05 | Job hủy sau 3 ngày ChoThanhToan | BR-04 |
| C-06 | Chỉ tạo PDT khi phiếu cha DaThanhToan | BR-07 |
| C-07 | TrangThaiNhan ∈ {ChoNhan, DaNhan, DaGuiBuuDien} | BR-10 |
| C-08 | LoaiGiaHan=DacBiet ⇒ PhiGiaHan=0 | BR-09 |

## 2.14. Máy trạng thái

**Phiếu đăng ký:** `ChoThanhToan` → `DaThanhToan` → (chi tiết) `DaPhatHanh` → `DaThi` → `DaCapCC`  
          `ChoThanhToan` → `DaHuy`

**Chứng chỉ:** `ChoNhan` → `DaNhan` | `DaGuiBuuDien`

## 2.15. Chuẩn hóa

- 1NF: thuộc tính nguyên tố; danh sách thí sinh tách thành NGUOI_THI + CHI_TIET.  
- 2NF: không còn phụ thuộc bộ phận khóa (chi tiết mang FK đầy đủ).  
- 3NF: địa điểm/phòng tách PHONG_THI; không lưu TenPhong lặp trong PDT.

---

# 3. SƠ ĐỒ LỚP MỨC PHÂN TÍCH

## 3.1. Lược đồ

![Class diagram](diagrams/class_pttk.png)

## 3.2. So với class diagram gốc

| Điểm | Bản gốc | Bản chuẩn hóa |
|---|---|---|
| ThanhToan nối KhachHang | Có | Bỏ — TT theo PhieuDangKy |
| PhieuDangKy → PhieuDuThi | 1–1 | Qua ChiTietDangKy 1–0..1 |
| Phòng thi / Nhân viên | Không | Có |
| GiaHanThi | 0..2 | Giữ + thêm Loai/LyDo/MinhChung |
| Method | DangKyThi, XacNhanTT… | Giữ và bổ sung tinhTroGia, kiemTraConCho… |

## 3.3. Trách nhiệm lớp chính

| Lớp | Trách nhiệm |
|---|---|
| KhachHang | đăng ký, yêu cầu gia hạn, thanh toán |
| PhieuDangKy | xác nhận/hủy, tính trợ giá |
| KyThi | kiểm tra/cập nhật chỗ |
| PhieuDuThi | phát hành, xác nhận dự thi |
| GiaHanThi | duyệt/hủy gia hạn |
| KetQuaThi | tính xếp loại |
| ChungChi | cấp & xác nhận đã nhận |

---

# 4. SEQUENCE DIAGRAM

## 4.1. Lập phiếu đăng ký (SUC-04)

![Seq lập phiếu](diagrams/seq_lap_phieu.png)

| # | Actor/HT | Hành động |
|---|---|---|
| 1 | KH → NV | Yêu cầu đăng ký |
| 2 | NV → UI | Mở form lập phiếu |
| 3 | KH → UI | Nhập thông tin |
| 4 | UI → HT → DB | Validate + lấy lịch còn chỗ |
| 5 | KH | Chọn lịch |
| 6 | HT → DB | INSERT phiếu + chi tiết; UPDATE sĩ số |
| 7 | NV → KH | In/giao phiếu |

## 4.2. Thanh toán (SUC-06)

![Seq thanh toán](diagrams/seq_thanh_toan.png)

| # | Mô tả |
|---|---|
| 1 | Tra cứu phiếu |
| 2 | Kiểm tra hạn 3 ngày / trạng thái |
| 3 | Tính trợ giá nếu đủ điều kiện |
| 4 | Xác nhận TT (tiền mặt/CK) |
| 5 | Lưu ThanhToan + cập nhật DaThanhToan |

## 4.3. Phát hành PDT (SUC-08)

![Seq phát hành](diagrams/seq_phat_hanh.png)

| # | Mô tả |
|---|---|
| 1 | Scheduler: còn 14 ngày |
| 2 | Lấy CTĐK đã TT chưa có PDT |
| 3 | Sinh SBD, tạo PDT, gửi email |
| 4 | Lỗi dữ liệu → alert NV |

## 4.4. Gia hạn (SUC-09/10)

![Seq gia hạn](diagrams/seq_gia_han.png)

| # | Mô tả |
|---|---|
| 1 | Nhập PDT + minh chứng |
| 2 | Check ≤2 lần & ≥24h |
| 3 | Chọn lịch mới |
| 4 | Nếu CoPhi → thu phí |
| 5 | Lưu GiaHanThi + chờ PDT mới |

## 4.5. Cấp / giao chứng chỉ (SUC-11/12)

![Seq cấp CC](diagrams/seq_cap_cc.png)

| # | Mô tả |
|---|---|
| 1 | Đơn vị chấm gửi KQ |
| 2 | NV nhập liệu lưu KQ + CC + email |
| 3 | Tự do: trả quầy & xác nhận Đã nhận |
| 4 | Đơn vị: gửi bưu điện theo địa chỉ phiếu ĐK |

---

# 5. THIẾT KẾ MÀN HÌNH GIAO DIỆN

Wireframe HTML đầy đủ: [`ui/index.html`](ui/index.html)

## 5.1. Danh mục màn hình

| Mã | Màn hình | Actor | UC | Có trong wireframe |
|---|---|---|---|---|
| MH-01 | Đăng nhập | Tất cả NV | SUC-01 | Có |
| MH-02 | Lập phiếu đăng ký | NV tiếp nhận | SUC-04 | Có |
| MH-03 | Đăng ký theo lô đơn vị | NV tiếp nhận | SUC-05 | Bổ sung mô tả dưới |
| MH-04 | Thanh toán phiếu ĐK | NV kế toán | SUC-06 | Có |
| MH-05 | Gia hạn lịch thi | NV tiếp nhận | SUC-09 | Có |
| MH-06 | Nhập kết quả & CC | NV nhập liệu | SUC-11 | Có |
| MH-07 | Tra cứu / giao CC | NV tiếp nhận | SUC-12/13 | Có |
| MH-08 | Quản lý lịch & phòng | Quản trị | SUC-03 | Mô tả dưới |
| MH-09 | Quản lý nhân viên | Quản trị | SUC-02 | Mô tả dưới |

## 5.2. Đặc tả chi tiết màn hình lõi

### MH-02 – Lập phiếu đăng ký
- **Mục tiêu:** tạo phiếu ChoThanhToan  
- **Vùng nhập:** loại KH, thông tin KH, lưới người thi, multi-select lịch còn chỗ  
- **Nút:** Thêm thí sinh, Tính phí tạm, Lưu & In  
- **Lỗi:** thiếu trường; lịch hết chỗ; CMND trùng bất thường  
- **Output:** mã phiếu, bản in

### MH-03 – Đăng ký theo lô đơn vị
- Upload CSV/Excel danh sách thí sinh  
- Hiển thị kết quả validate từng dòng  
- Panel kiểm tra: số TS / tối thiểu / phòng trống / giám thị  
- Nút: Xếp lịch tự động, Gửi phản hồi email, Chuyển kế toán

### MH-04 – Thanh toán
- Nhập mã phiếu → hiện hạn TT còn lại, số TS, tổng phí, % trợ giá, còn thu  
- Chọn TienMat/ChuyenKhoan + mã GD  
- Nút Xác nhận / Hủy  
- Chặn nếu đã DaHuy hoặc quá hạn

### MH-05 – Gia hạn
- Tra PDT/SBD  
- Badge: đã gia hạn x/2; countdown 24h  
- Loại DacBiet/CoPhi + upload minh chứng  
- Chọn lịch mới; hiển thị phí  
- Chặn khi x≥2 hoặc <24h

### MH-06 – Nhập kết quả & CC
- Tra SBD → hiện thí sinh  
- Nhập điểm, xếp loại, số CC, ngày cấp/hết hạn  
- Checkbox tự gửi email sau lưu

### MH-07 – Giao chứng chỉ
- Tra SBD/CMND/mã phiếu  
- Bảng: điểm, số CC, trạng thái  
- Nút: Xác nhận đã nhận / Đánh dấu gửi bưu điện

### MH-08 – Quản lý lịch & phòng
- Tab Phòng: CRUD sức chứa/địa điểm  
- Tab Kỳ thi: loại, thời gian, gắn phòng, tối đa/tối thiểu đơn vị  
- Cảnh báo trùng phòng cùng giờ

### MH-09 – Quản lý nhân viên
- Danh sách user + vai trò + Active/Locked  
- Form tạo/reset mật khẩu / đổi vai trò

## 5.3. Nguyên tắc UI
1. Một màn hình – một tác vụ chính.  
2. Luôn hiển thị **trạng thái nghiệp vụ** (hạn TT, số lần GH…).  
3. Mọi thao tác ghi phải có xác nhận và thông báo lỗi theo BR.  
4. Phân menu theo VaiTro sau MH-01.

---

# 6. ÁNH XẠ THIẾT KẾ → CÀI ĐẶT (15%)

| Sinh viên | Màn hình demo | UC/Seq tương ứng |
|---|---|---|
| Nguyễn Thế Hiển | MH-02 Lập phiếu ĐK | SUC-04 / Seq 4.1 |
| Trần Xuân Kiên | MH-04 Thanh toán | SUC-06 / Seq 4.2 |
| Nguyễn Trần Đại Quốc | MH-05 Gia hạn | SUC-09/10 / Seq 4.4 |
| Trần Nguyễn Lộc Quý | MH-07 Giao chứng chỉ | SUC-12 / Seq 4.5 |
| Quí Nguyễn Phước Định Quân | MH-06 Nhập KQ & CC | SUC-11 / Seq 4.5 |

**Gợi ý stack:** Web (React/ASP.NET/Spring) + MySQL/PostgreSQL/SQL Server; hoặc Java Swing. Ưu tiên đúng ràng buộc C-01…C-08 hơn “đẹp UI”.

---

# PHỤ LỤC A – SQL ĐẦY ĐỦ (khung triển khai)

```sql
CREATE TABLE KHACH_HANG (
  MaKH CHAR(10) PRIMARY KEY,
  TenKH NVARCHAR(100) NOT NULL,
  LoaiKH VARCHAR(10) NOT NULL CHECK (LoaiKH IN ('TuDo','DonVi')),
  Email VARCHAR(100) NOT NULL,
  SDT VARCHAR(15),
  DiaChi NVARCHAR(255)
);

CREATE TABLE NHAN_VIEN (
  MaNV CHAR(10) PRIMARY KEY,
  HoTen NVARCHAR(100) NOT NULL,
  VaiTro VARCHAR(20) NOT NULL CHECK (VaiTro IN ('TiepNhan','KeToan','NhapLieu','QuanTri')),
  Email VARCHAR(100),
  TenDangNhap VARCHAR(50) NOT NULL UNIQUE,
  MatKhauHash VARCHAR(255) NOT NULL,
  TrangThai VARCHAR(10) NOT NULL CHECK (TrangThai IN ('Active','Locked'))
);

CREATE TABLE NGUOI_THI (
  MaNT CHAR(10) PRIMARY KEY,
  MaKH CHAR(10) NOT NULL REFERENCES KHACH_HANG(MaKH),
  HoTen NVARCHAR(100) NOT NULL,
  NgaySinh DATE,
  Email VARCHAR(100),
  SDT VARCHAR(15),
  CMND VARCHAR(20) UNIQUE
);

CREATE TABLE PHONG_THI (
  MaPhong CHAR(10) PRIMARY KEY,
  TenPhong NVARCHAR(50) NOT NULL,
  DiaDiem NVARCHAR(255),
  SucChua INT NOT NULL CHECK (SucChua > 0)
);

CREATE TABLE KY_THI (
  MaKyThi CHAR(10) PRIMARY KEY,
  MaPhong CHAR(10) NOT NULL REFERENCES PHONG_THI(MaPhong),
  TenKyThi NVARCHAR(100),
  LoaiKyThi VARCHAR(20) NOT NULL CHECK (LoaiKyThi IN ('AnhNgu','TinHoc')),
  NgayGioThi DATETIME NOT NULL,
  SoLuongToiDa INT NOT NULL CHECK (SoLuongToiDa > 0),
  SoLuongDaDK INT NOT NULL DEFAULT 0 CHECK (SoLuongDaDK >= 0),
  SoLuongToiThieuDonVi INT NOT NULL DEFAULT 1,
  CHECK (SoLuongDaDK <= SoLuongToiDa)
);

CREATE TABLE PHIEU_DANG_KY (
  MaPDK CHAR(12) PRIMARY KEY,
  MaKH CHAR(10) NOT NULL REFERENCES KHACH_HANG(MaKH),
  MaNV_Lap CHAR(10) NOT NULL REFERENCES NHAN_VIEN(MaNV),
  NgayDangKy DATE NOT NULL,
  TongPhi DECIMAL(12,2) NOT NULL CHECK (TongPhi >= 0),
  TyLeTroGia DECIMAL(5,2) NOT NULL DEFAULT 0 CHECK (TyLeTroGia BETWEEN 0 AND 15),
  TrangThai VARCHAR(20) NOT NULL CHECK (TrangThai IN ('ChoThanhToan','DaThanhToan','DaHuy'))
);

CREATE TABLE CHI_TIET_DANG_KY (
  MaCTDK CHAR(12) PRIMARY KEY,
  MaPDK CHAR(12) NOT NULL REFERENCES PHIEU_DANG_KY(MaPDK),
  MaNT CHAR(10) NOT NULL REFERENCES NGUOI_THI(MaNT),
  MaKyThi CHAR(10) NOT NULL REFERENCES KY_THI(MaKyThi),
  TrangThaiThi VARCHAR(20) NOT NULL,
  UNIQUE (MaPDK, MaNT, MaKyThi)
);

CREATE TABLE THANH_TOAN (
  MaTT CHAR(12) PRIMARY KEY,
  MaPDK CHAR(12) NOT NULL REFERENCES PHIEU_DANG_KY(MaPDK),
  NgayThanhToan DATETIME,
  HinhThucTT VARCHAR(20) NOT NULL CHECK (HinhThucTT IN ('TienMat','ChuyenKhoan')),
  MaGiaoDich VARCHAR(50),
  SoTien DECIMAL(12,2) NOT NULL CHECK (SoTien > 0),
  TrangThai VARCHAR(20) NOT NULL,
  LoaiPhieu VARCHAR(20) NOT NULL CHECK (LoaiPhieu IN ('DangKy','GiaHan'))
);

CREATE TABLE PHIEU_DU_THI (
  MaPDT CHAR(12) PRIMARY KEY,
  MaCTDK CHAR(12) NOT NULL UNIQUE REFERENCES CHI_TIET_DANG_KY(MaCTDK),
  SoBaoDanh VARCHAR(20) NOT NULL UNIQUE,
  TrangThai VARCHAR(20) NOT NULL,
  NgayPhatHanh DATETIME
);

CREATE TABLE GIA_HAN_THI (
  MaGiaHan CHAR(12) PRIMARY KEY,
  MaPDT CHAR(12) NOT NULL REFERENCES PHIEU_DU_THI(MaPDT),
  LoaiGiaHan VARCHAR(20) NOT NULL CHECK (LoaiGiaHan IN ('DacBiet','CoPhi')),
  LyDo NVARCHAR(255),
  MinhChung NVARCHAR(255),
  NgayYeuCau DATETIME NOT NULL,
  MaKyThiMoi CHAR(10) NOT NULL REFERENCES KY_THI(MaKyThi),
  PhiGiaHan DECIMAL(12,2) NOT NULL DEFAULT 0,
  TrangThai VARCHAR(20) NOT NULL
);

CREATE TABLE KET_QUA_THI (
  MaKQ CHAR(12) PRIMARY KEY,
  MaPDT CHAR(12) NOT NULL UNIQUE REFERENCES PHIEU_DU_THI(MaPDT),
  DiemThi DECIMAL(4,2),
  XepLoai NVARCHAR(50),
  NgayNhap DATETIME
);

CREATE TABLE CHUNG_CHI (
  MaCC CHAR(12) PRIMARY KEY,
  MaKQ CHAR(12) NOT NULL UNIQUE REFERENCES KET_QUA_THI(MaKQ),
  SoChungChi VARCHAR(30) NOT NULL UNIQUE,
  NgayCap DATE,
  NgayHetHan DATE,
  HinhThucNhan VARCHAR(20),
  TrangThaiNhan VARCHAR(20) NOT NULL
);
```

---

# PHỤ LỤC B – ĐỐI CHIẾU THANG ĐIỂM THIẾT KẾ

| Yêu cầu đề (30%) | Mục trong báo cáo |
|---|---|
| CSDL QH | Mục 1 + 2 + Phụ lục A |
| Màn hình giao diện | Mục 5 + `ui/index.html` |
| Sơ đồ lớp mức phân tích | Mục 3 |
| Sequence | Mục 4 |

---

*Hết báo cáo Giai đoạn 2 – bản đầy đủ (ERD/class gốc ⊕ Sequence/UI/SQL bổ sung).*
