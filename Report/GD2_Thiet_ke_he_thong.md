# Báo cáo giai đoạn 2 thiết kế hệ thống

_Đồ án thực hành môn TH2012, học kỳ 2 năm học 2024–2025 — Nhóm 05_

## Mục tiêu và đầu vào thiết kế

Báo cáo này hoàn thiện các đầu ra GĐ2 theo đề bài: cơ sở dữ liệu quan hệ, màn hình giao diện, sơ đồ lớp mức phân tích và sequence diagram. Thiết kế được truy vết từ baseline GĐ1; các giả định về phí, trợ giá, thời hạn và điều kiện đạt tiếp tục là tham số chờ phê duyệt. Mã DDL được bàn giao riêng để nhóm rà soát và triển khai thử trên PostgreSQL.

### Thông tin nhóm

| Mã nhóm | MSSV | Họ và tên | Ghi chú |
|---|---:|---|---|
| Nhóm 05 | 22127107 | Nguyễn Thế Hiển | Nhóm trưởng |
| Nhóm 05 | 22127217 | Trần Xuân Kiên | Thành viên |
| Nhóm 05 | 22127355 | Nguyễn Trần Đại Quốc | Thành viên |
| Nhóm 05 | 22127356 | Trần Nguyễn Lộc Quý | Thành viên |
| Nhóm 05 | 20127293 | Quí Nguyễn Phước Định Quân | Thành viên |

### Đầu vào và ràng buộc

- Đầu vào nghiệp vụ: sáu BUC, tám SUC, quy tắc BR-01 đến BR-12 và các tiêu chí AC của GĐ1.
- Đầu vào kỹ thuật: yêu cầu trình diễn giao diện; nhóm có năm thành viên, mỗi sinh viên cài đặt một giao diện theo đề bài.
- Ràng buộc phạm vi: prototype hiện tại chạy cục bộ; không có backend, tài khoản thật, thanh toán thật hoặc tích hợp dịch vụ ngoài.
- Mô hình đề xuất cho triển khai thật: giao diện web, tầng nghiệp vụ có kiểm soát quyền và transaction, PostgreSQL, adapter tích hợp email/thanh toán/chấm thi/vận chuyển.

## Cơ sở và nguyên tắc thiết kế

Thiết kế bắt đầu từ yêu cầu và luồng đã được lập trong GĐ1. Mỗi yêu cầu phải ánh xạ đến thành phần dữ liệu, thao tác giao diện, xử lý nghiệp vụ và kiểm tra tương ứng. Dữ liệu được chia theo vòng đời nghiệp vụ; chứng từ đã phát sinh được giữ lịch sử, còn chính sách thay đổi được lưu có phiên bản.

### Lý do phân rã dữ liệu

| Quyết định | Lý do | Quy tắc cần bảo vệ |
|---|---|---|
| Tách khách hàng, người thi, đợt đăng ký và chi tiết đăng ký. | Một khách hàng/đơn vị có thể gửi danh sách nhiều người; mỗi người có nhiều lượt thi; phí có thể thanh toán chung theo đợt. | Đếm người thi duy nhất để xét ngưỡng; không dùng họ tên làm định danh duy nhất. |
| Tách kỳ thi, phòng thi, phân công phòng và giám thị. | Một kỳ có thể dùng nhiều phòng; phòng và nhân sự có thể bị xung đột thời gian. | Xác nhận sức chứa và không chồng lịch trước khi chốt. |
| Tách thanh toán khỏi đợt và gia hạn bằng đích thanh toán có điều kiện. | Đợt và yêu cầu gia hạn là nghĩa vụ thu riêng, mỗi nghĩa vụ có thể có nhiều lần đối soát. | Mỗi giao dịch chỉ gắn đúng một nghĩa vụ; giữ giao dịch thất bại/chờ đối soát. |
| Tạo phiếu dự thi theo chi tiết đăng ký và lưu lịch sử thay thế. | Mỗi lượt cần số báo danh và lịch sử phát hành riêng; gửi email lại không tạo phiếu mới. | Một phiếu hiệu lực tối đa cho một lượt; gia hạn đếm trên chuỗi phiếu. |
| Tách kết quả, chứng chỉ và giao nhận. | Kết quả, chứng chỉ do đơn vị chấm gửi và các lần giao có thời điểm/trạng thái khác nhau. | Liên kết chứng chỉ với kết quả/lượt thi; lưu số nhận được thay vì tự sinh; giao nhận lưu riêng từng lần và kênh. |
| Đưa chính sách vào bảng tham số có hiệu lực và lưu quyết định ưu đãi riêng. | Mức phí, giảm giá, hạn và ngưỡng đạt có thể thay đổi theo quyết định; từng đợt có thể có nhiều lần đề nghị. | Không tính mức đề nghị là mức được hưởng; lưu người đề nghị/người duyệt, tỷ lệ, lý do và dấu thời gian. |
| Tách giao dịch thanh toán khỏi biên nhận thu nội bộ. | Một đợt có thể thu nhiều lần; biên nhận chỉ phát sinh khi ghi nhận tiền thành công. | Mỗi khoản thu thành công có tối đa một biên nhận; hóa đơn thuế chưa nằm trong phạm vi đã xác nhận. |

Schema có cấu trúc quan hệ chuẩn hóa theo nhóm phụ thuộc: thông tin khách hàng, người thi, kỳ thi, giao dịch, kết quả và vận chuyển được lưu tại một nơi; các quan hệ nhiều-nhiều được tách qua bảng liên kết. Trước khi triển khai, cần rà soát phụ thuộc hàm và chuẩn hóa đến 3NF trên bộ thuộc tính được chốt, rồi kiểm tra constraint và transaction trên PostgreSQL thật.



## Mô hình và đặc tả thiết kế

### Mô hình dữ liệu hệ thống

#### Sơ đồ quan hệ nghiệp vụ đăng ký và lịch thi

```mermaid
erDiagram
    accTitle: ERD Đăng Ký Và Lịch Thi
    accDescr: Các bảng lưu khách hàng, đợt đăng ký, thí sinh và lượt thi, cùng kỳ thi cụ thể, phòng và phân công giám thị.

    KHACH_HANG ||--o{ DOT_DANG_KY : tao
    DOT_DANG_KY ||--o{ DANG_KY_THI : gom
    NGUOI_THI ||--o{ DANG_KY_THI : duoc_dang_ky
    DANG_KY_THI ||--|{ CHI_TIET_DANG_KY : co_luot
    KY_THI ||--o{ CHI_TIET_DANG_KY : tiep_nhan
    KY_THI ||--o{ PHAN_CONG_PHONG : dung
    PHONG_THI ||--o{ PHAN_CONG_PHONG : duoc_xep
    PHAN_CONG_PHONG ||--o{ PHAN_CONG_GIAM_THI : co
    NHAN_VIEN ||--o{ PHAN_CONG_GIAM_THI : duoc_phan_cong

    KHACH_HANG {
        int MaKH PK
        string LoaiKH
        string TenLienHe
        string Email
        string SoDienThoai
        string DiaChi
    }
    DOT_DANG_KY {
        int MaDot PK
        int MaKH FK
        datetime ThoiDiemTao
        datetime HanThanhToan
        string DiaChiNhanCCSnapshot
        decimal TongTruocGiam
        decimal SoTienGiam
        decimal TyLeGiam
        decimal TongPhaiTra
        string TrangThai
    }
    NGUOI_THI {
        int MaNT PK
        string HoTen
        date NgaySinh
        string Email
    }
    DANG_KY_THI {
        int MaDK PK
        int MaDot FK
        int MaNT FK
        string TrangThai
    }
    CHI_TIET_DANG_KY {
        int MaCTDK PK
        int MaDK FK
        int MaKy FK
        decimal LePhi
        string TrangThai
    }
    KY_THI {
        int MaKy PK
        string MaChungChi
        datetime GioBatDau
        datetime GioKetThuc
        int SoLuongToiDa
        string TrangThai
    }
    PHONG_THI {
        int MaPhong PK
        string TenPhong
        int SucChua
        string ViTri
    }
    PHAN_CONG_PHONG {
        int MaKy PK
        int MaPhong PK
        datetime GioBatDau
        datetime GioKetThuc
        int SoChoBoTri
    }
    NHAN_VIEN {
        int MaNV PK
        string HoTen
        string VaiTro
    }
    PHAN_CONG_GIAM_THI {
        int MaKy PK
        int MaPhong PK
        int MaNV PK
        datetime GioBatDau
        datetime GioKetThuc
        string VaiTroCoiThi
    }
```

`KyThi.SoLuongToiDa` là trần hành chính; `PhanCongPhong.SoChoBoTri` là số chỗ thực bố trí tại từng phòng. Trước khi xác nhận kỳ, tổng chỗ bố trí phải đủ số lượt đang hoạt động và không vượt sức chứa từng phòng.

#### Sơ đồ thanh toán, phiếu thi và gia hạn

```mermaid
erDiagram
    accTitle: ERD Thanh Toán Và Gia Hạn
    accDescr: Các bảng lưu nhiều lần thanh toán, phiếu dự thi theo lượt, và yêu cầu gia hạn được duyệt trong chuỗi phiếu.

    DOT_DANG_KY ||--o{ THANH_TOAN : thu_tien
    DOT_DANG_KY ||--o{ PHE_DUYET_GIAM_GIA : xin_uu_dai
    NHAN_VIEN ||--o{ PHE_DUYET_GIAM_GIA : de_nghi_hoac_duyet
    THANH_TOAN ||--o| BIEN_NHAN_THU : tao_khi_thu_thanh_cong
    CHI_TIET_DANG_KY ||--o{ PHIEU_DU_THI : cap
    PHIEU_DU_THI ||--o{ GIA_HAN_THI : bi_thay_doi
    KY_THI ||--o{ GIA_HAN_THI : lich_moi
    GIA_HAN_THI ||--o{ THANH_TOAN : co_phi
    NHAN_VIEN ||--o{ GIA_HAN_THI : xu_ly

    THANH_TOAN {
        int MaTT PK
        int MaDot FK
        int MaGH FK
        decimal SoTien
        string PhuongThuc
        string MaGiaoDich
        datetime ThoiDiem
        string TrangThai
    }
    PHE_DUYET_GIAM_GIA {
        int MaPDGG PK
        int MaDot FK
        decimal TyLeDeNghi
        decimal TyLeDuocDuyet
        int MaNVDeNghi FK
        int MaNVPheDuyet FK
        string LyDoDeNghi
        string TrangThai
    }
    BIEN_NHAN_THU {
        int MaBNT PK
        int MaTT FK
        string SoBienNhan
        decimal SoTien
        datetime NgayLap
        string TrangThai
    }
    PHIEU_DU_THI {
        int MaPDT PK
        int MaCTDK FK
        int LanPhatHanh
        string SoBaoDanh
        datetime NgayPhatHanh
        string TrangThaiHieuLuc
        string TrangThaiEmail
    }
    GIA_HAN_THI {
        int MaGH PK
        int MaCTDK FK
        int MaPDTGoc FK
        int MaPDTMoi FK
        int MaKyMoi FK
        int LanSo
        string LyDo
        string MinhChungURI
        decimal Phi
        string TrangThai
        int MaNV FK
    }
```

Mô hình bổ sung `PheDuyetGiamGia` để lưu từng đề nghị và quyết định, cùng `BienNhanThu` cho biên nhận nội bộ theo từng khoản thu thành công. Các thực thể này được thể hiện trong ERD và từ điển; hóa đơn thuế/e-invoice chưa được xác nhận là phạm vi đồ án.

#### Sơ đồ kết quả, chứng chỉ và tham số chính sách

```mermaid
erDiagram
    accTitle: ERD Kết Quả Và Giao Chứng Chỉ
    accDescr: Kết quả, chứng chỉ nhận từ đơn vị chấm và giao nhận là các bản ghi riêng; chứng chỉ liên kết với kết quả; bảng tham số lưu chính sách có thời hạn áp dụng và người phê duyệt.

    CHI_TIET_DANG_KY ||--o| KET_QUA_THI : nhan
    PHIEU_DU_THI ||--o| KET_QUA_THI : doi_chieu
    KET_QUA_THI ||--o| CHUNG_CHI : ghi_nhan_ma_nhan_duoc
    CHUNG_CHI ||--o{ GIAO_NHAN_CHUNG_CHI : co_lich_su
    NHAN_VIEN ||--o{ THAM_SO_CHINH_SACH : phe_duyet

    KET_QUA_THI {
        int MaKQ PK
        int MaCTDK FK
        int MaPDT FK
        decimal Diem
        string XepLoai
        boolean Dat
        datetime NgayNhanKQ
        string NguonKQ
    }
    CHUNG_CHI {
        int MaCC PK
        int MaKQ FK
        string SoChungChi
        date NgayCap
        string TrangThai
    }
    GIAO_NHAN_CHUNG_CHI {
        int MaGN PK
        int MaCC FK
        string KenhGiao
        string DiaChiGuiSnapshot
        string DonViVanChuyen
        string MaVanDon
        datetime NgayGui
        datetime NgayGiao
        string TrangThai
    }
    THAM_SO_CHINH_SACH {
        int MaCS PK
        string TenThamSo
        string GiaTri
        datetime HieuLucTu
        datetime HieuLucDen
        int MaNVPheDuyet FK
        string LyDo
    }
```

### Từ điển dữ liệu và ràng buộc toàn vẹn

| Bảng | Khóa / thuộc tính trọng yếu | Mục đích và quy tắc |
|---|---|---|
| `KhachHang` | `MaKH` PK; `LoaiKH`; email, điện thoại, địa chỉ | Phân biệt `CA_NHAN`/`DON_VI`; kiểm tra định dạng liên hệ và không dùng tên làm khóa. |
| `DotDangKy` | `MaDot` PK; `MaKH` FK; `HanThanhToan`; địa chỉ snapshot; tổng trước giảm, số tiền giảm, tỷ lệ áp dụng, tổng phải trả | Đầu mối gom nhiều thí sinh để tính và thanh toán chung; tỷ lệ ở đây là mức thực sự được áp dụng, phải khớp quyết định duyệt. |
| `PheDuyetGiamGia` | `MaPDGG` PK; `MaDot` FK; lần đề nghị; tỷ lệ xin/duyệt; người đề nghị/người duyệt; lý do, trạng thái, thời điểm | Lưu lịch sử đề nghị và phê duyệt; không quá một yêu cầu đang chờ trên mỗi đợt; chặn áp dụng mức >10% nếu chưa có quyết định được duyệt. |
| `NguoiThi` | `MaNT` PK; họ tên, ngày sinh, email | Lưu định danh thí sinh; dữ liệu cá nhân chỉ hiển thị cho vai trò cần thiết. |
| `DangKyThi` | `MaDK` PK; `MaDot`, `MaNT` FK | Tối đa một dòng cho cặp `(MaDot, MaNT)` trong cùng đợt. |
| `KyThi` | `MaKy` PK; loại chứng chỉ/đánh giá; giờ bắt đầu/kết thúc; sĩ số tối đa hành chính | Đây là trần hành chính của kỳ; giờ kết thúc phải sau giờ bắt đầu. Sức chứa sử dụng là `MIN(SoLuongToiDa, SUM(SoChoBoTri))`. |
| `ChiTietDangKy` | `MaCTDK` PK; `MaDK`, `MaKy` FK; lệ phí, trạng thái | Một dòng cho một thí sinh tại một kỳ thi; UNIQUE `(MaDK, MaKy)`. |
| `PhongThi` | `MaPhong` PK; sức chứa, địa điểm | Sức chứa > 0; không xếp chồng lấn thời gian. |
| `PhanCongPhong` | PK ghép `(MaKy, MaPhong)`; khoảng thời gian; `SoChoBoTri` | `SoChoBoTri` không vượt sức chứa phòng; phòng không được trùng lịch. Tổng chỗ đã bố trí phải đủ sĩ số trước khi xác nhận kỳ. |
| `NhanVien` | `MaNV` PK; vai trò, trạng thái | Gắn một vai trò nghiệp vụ chính theo phân công. Bốn vai trò vận hành được suy ra từ trách nhiệm đề bài; quản trị là vai trò thiết kế bổ sung. |
| `TaiKhoanDangNhap` | `MaTaiKhoan` PK; `MaNV` FK UNIQUE; tên đăng nhập; hash mật khẩu; trạng thái khóa | Mỗi nhân viên tối đa một tài khoản; nhiều nhân viên có thể cùng vai trò; chỉ lưu hash Argon2id, không lưu mật khẩu gốc. Không seed thông tin đăng nhập. |
| `PhienDangNhap` | `MaPhien` PK; `MaTaiKhoan` FK; hash token; hạn và thời điểm thu hồi | Token thô không lưu ở database; có hạn sử dụng và thu hồi phiên. API phải kiểm tra trạng thái nhân viên/tài khoản và quyền vai trò ở mỗi request. |
| `PhanCongGiamThi` | PK ghép `(MaKy, MaPhong, MaNV)`; khoảng thời gian | Loại trừ phân công chồng lịch cho cùng nhân viên; khoảng phân công phải nằm trong khoảng phòng; kiểm tra tỷ lệ giám thị theo cấu hình. |
| `ThanhToan` | `MaTT` PK; `MaDot` hoặc `MaGH`; số tiền, phương thức, mã giao dịch, trạng thái | CHECK đúng một đích thu (`MaDot` XOR `MaGH`); số tiền không âm; lưu các lần thử riêng. |
| `BienNhanThu` | `MaBNT` PK; `MaTT` FK UNIQUE; số biên nhận UNIQUE; số tiền, ngày lập, trạng thái | Biên nhận nội bộ được tạo cho khoản thu thành công; hủy phải có lý do. Không đồng nghĩa hóa đơn thuế/e-invoice. |
| `PhieuDuThi` | `MaPDT` PK; `MaCTDK` FK; số báo danh UNIQUE; số lần phát hành; trạng thái hiệu lực/email | Mỗi lượt tối đa một phiếu đang hiệu lực; lần cấp mới giữ liên kết với lượt thi và lịch sử. |
| `GiaHanThi` | `MaGH` PK; `MaCTDK` FK; phiếu gốc/mới cùng lượt; kỳ mới; lần số; lý do/minh chứng/phí; nhân viên tiếp nhận và kế toán ghi nhận; trạng thái | `LanSo` 1–2 được cấp khi kế toán ghi nhận; lịch sử được giữ. Khóa lượt khi kiểm tra số lần và ghi nhận để tránh hai yêu cầu đồng thời vượt hạn mức. |
| `KetQuaThi` | `MaKQ` PK; `MaCTDK`, `MaPDT` FK ghép; điểm, xếp loại, đạt | FK ghép buộc phiếu thuộc đúng lượt; mỗi lượt tối đa một kết quả chính thức; điểm phải theo miền loại đánh giá. |
| `ChungChi` | `MaCC` PK; `MaKQ` FK UNIQUE; số chứng chỉ UNIQUE; ngày cấp/trạng thái | Ghi nhận mã/ngày cấp do đơn vị chấm gửi, liên kết kết quả và lượt thi; điều kiện bàn giao dùng chính sách được xác nhận. |
| `GiaoNhanChungChi` | `MaGN` PK; `MaCC` FK; kênh, địa chỉ snapshot, vận đơn, trạng thái | Lưu từng lần giao, kể cả thất bại/hoàn trả; cá nhân giao tại quầy, đơn vị gửi bưu điện. |
| `ThamSoChinhSach` | `MaCS` PK; tên, giá trị, thời hạn hiệu lực, người duyệt, lý do | Lưu mức phí, ngưỡng, phần trăm, hạn và tiêu chuẩn đạt theo phiên bản; không hard-code chính sách chưa chốt. |

**Ràng buộc và transaction contract:**

1. Khi xác nhận đăng ký hoặc đổi lịch, khóa `KyThi` theo thứ tự `MaKy`; kiểm tra số đăng ký hoạt động ≤ `MIN(SoLuongToiDa, SUM(SoChoBoTri))` sau khi kỳ đã xác nhận.
2. Trước khi ghi `PhanCongPhong`, kiểm tra từng `SoChoBoTri <= PhongThi.SucChua`; chỉ xác nhận kỳ khi tổng chỗ bố trí đủ số đăng ký.
3. Exclusion constraint PostgreSQL chặn phòng hoặc nhân viên bị xếp vào các khoảng giờ giao nhau; service vẫn kiểm tra phân công nằm trong khung giờ phòng và tỷ lệ giám thị.
4. Tổng phí phải thu = tổng lệ phí đủ điều kiện − số tiền giảm được duyệt; khóa `DotDangKy` trước khi nhận tiền; chỉ đánh dấu đã thanh toán khi tổng thu thành công bằng số phải thu.
5. Tạo một `BienNhanThu` nội bộ cho từng khoản thu thành công trong cùng transaction. Hóa đơn thuế không được coi là đã hỗ trợ trong phạm vi hiện tại.
6. Job hủy quá hạn khóa đợt, đối chiếu lại giao dịch và trạng thái rồi mới hủy; lịch sử thanh toán không bị xóa.
7. Khi ghi nhận gia hạn, khóa lượt và kỳ mới; kiểm tra hạn 24 giờ, loại chứng chỉ, chỗ trống, minh chứng và số lần đã ghi nhận (<2). Kế toán ghi nhận khoản phí nếu chính sách yêu cầu. Chỉ sau khi ghi nhận và thu đủ khoản phí phải thu mới cập nhật phiếu cũ/mới.
8. FK ghép buộc kết quả và phiếu thuộc cùng `MaCTDK`; mã/ngày cấp của chứng chỉ phải được ghi từ thông tin đơn vị chấm gửi về. Cổng đạt/hồ sơ trong prototype là quy tắc cấu hình tạm, không phải chính sách được đề xác định.
9. Gửi email/bưu điện là xử lý ngoài transaction qua outbox/retry; lỗi gửi không làm mất khoản thu, phiếu, kết quả hoặc quyết định đã commit.

Tệp [`../database/schema.sql`](../database/schema.sql) nhắm tới PostgreSQL 15+ và cần extension `btree_gist`; DDL định nghĩa khóa chính/ngoại, CHECK/UNIQUE, chỉ mục một phiếu hiệu lực, FK ghép và exclusion constraint cho lịch/khoảng hiệu lực chính sách. Tài liệu [`../database/transaction_contract.md`](../database/transaction_contract.md) quy định thứ tự khóa và cách xử lý transaction cho sức chứa tổng hợp, giảm giá, đối soát, gia hạn, kết quả và phát hành chứng từ. Hai bảng tài khoản/phiên là hạ tầng bảo mật, chưa thể hiện trong ERD nghiệp vụ cốt lõi; cần bổ sung hình IAM khi phạm vi xác thực được phê duyệt. Đây là thiết kế cần triển khai; DDL chưa chạy trên PostgreSQL và các transaction service chưa được cài trong ứng dụng.

### Giao diện prototype

Prototype có năm giao diện nghiệp vụ theo năm mảng triển khai, ngoài trang tổng quan. Bảng dưới đây là **phương án phân công đề xuất** để khớp yêu cầu “mỗi sinh viên cài một giao diện”; báo cáo chưa có bằng chứng xác nhận tác giả thực tế, vì vậy nhóm phải đối chiếu và cập nhật theo phần việc đã làm.

| Mã UI | Chức năng | Người phụ trách đề xuất | Use case / dữ liệu |
|---|---|---|---|
| UI-01 | Lập đợt đăng ký, danh sách thí sinh và chi tiết kỳ thi | Nguyễn Thế Hiển | SUC-01; `DotDangKy`, `DangKyThi`, `ChiTietDangKy` |
| UI-02 | Thanh toán, đối soát và giảm giá | Trần Xuân Kiên | SUC-02; `ThanhToan`, phê duyệt giảm giá |
| UI-03 | Xếp lịch/phòng/giám thị và phát hành phiếu | Nguyễn Trần Đại Quốc | SUC-04, SUC-05; `KyThi`, `PhanCongPhong`, `PhieuDuThi` |
| UI-04 | Tiếp nhận kiểm tra điều kiện/lịch; kế toán ghi nhận gia hạn và phí áp dụng | Trần Nguyễn Lộc Quý | SUC-06; `GiaHanThi`, minh chứng, thanh toán phí |
| UI-05 | Nhập kết quả, ghi nhận chứng chỉ nhận được và giao nhận | Quí Nguyễn Phước Định Quân | SUC-07, SUC-08; `KetQuaThi`, `ChungChi`, `GiaoNhanChungChi` |

#### Đặc tả năm giao diện nghiệp vụ

| Mã UI / người dùng | Bố cục, dữ liệu và thao tác chính | Kiểm tra, trạng thái và quyền |
|---|---|---|
| **UI-01 — Đăng ký**<br>Tiếp nhận | Thông tin khách hàng cá nhân/đơn vị; danh sách thí sinh; chọn loại thi và kỳ thi cho từng người; bảng tạm tính theo đợt. Dữ liệu: `KhachHang`, `DotDangKy`, `DangKyThi`, `ChiTietDangKy`. | Kiểm tra trường bắt buộc, email, tên trùng trong cùng kỳ, lịch đã xác nhận và sức chứa. Khi hợp lệ, tạo đợt chờ thanh toán cùng hạn 72 giờ; dòng sai phải được sửa trước khi lưu. Chỉ tiếp nhận lập đợt. |
| **UI-02 — Thanh toán**<br>Kế toán | Chọn đợt và xem phí gốc, ưu đãi đã duyệt, số đã thu/số dư; form ghi nhận tiền mặt hoặc chuyển khoản; sổ giao dịch và hàng chờ đối soát. Dữ liệu: `ThanhToan`, `BienNhanThu`, `PheDuyetGiamGia`. | Số tiền phải dương và không vượt số dư; chuyển khoản cần mã tham chiếu duy nhất. Phân biệt chờ đối soát, thu một phần, đã thu đủ và quá hạn cần rà soát. Chỉ kế toán ghi/đối soát; quyết định ưu đãi lưu người duyệt và lý do. |
| **UI-03 — Lịch thi và phiếu**<br>Điều phối | Form kỳ thi gồm loại chứng chỉ, giờ bắt đầu/kết thúc, phòng, sức chứa, lệ phí, ngưỡng đạt cấu hình và giám thị; danh sách lịch dự kiến/đã xác nhận; hàng chờ phát hành và xem phiếu. Dữ liệu: `KyThi`, `PhongThi`, `PhanCongPhong`, `PhanCongGiamThi`, `PhieuDuThi`. | Chặn giờ không hợp lệ, vượt sức chứa phòng/lịch và trùng phòng/giám thị; lịch dự kiến chưa được chọn đăng ký. Phát hành từ T−14 cho lượt đã thanh toán, còn hiệu lực, chưa có phiếu; thanh toán muộn cần lý do ngoại lệ; gửi lại thông báo không tạo phiếu mới. Điều phối quản lý lịch và tài nguyên. |
| **UI-04 — Gia hạn**<br>Tiếp nhận và kế toán | Tiếp nhận tra phiếu, chọn lịch mới, nhập lý do và phân loại thường/đặc biệt; trường hợp đặc biệt ghi nhận minh chứng. Kế toán có hàng chờ để ghi nhận nghĩa vụ phí và hoàn tất thay đổi. Dữ liệu: `GiaHanThi`, phiếu cũ/mới, `ThanhToan`. | Kiểm tra phiếu hiệu lực, mốc 24 giờ, tối đa hai lần theo giả định hiện tại, cùng loại chứng chỉ và chỗ còn. Trường hợp đặc biệt cần minh chứng; trường hợp thường áp dụng phí cấu hình. Phiếu cũ tiếp tục hiệu lực cho đến khi bước kế toán và khoản phí bắt buộc hoàn tất. |
| **UI-05 — Kết quả và chứng chỉ**<br>Nhập liệu / tiếp nhận | Nhập liệu đối chiếu phiếu, kỳ thi, nguồn kết quả và điểm; sau khi đối chiếu, nhập mã/ngày cấp trên chứng chỉ đơn vị chấm gửi về. Tiếp nhận tra cứu chứng chỉ, xác minh người nhận tại quầy hoặc lập/theo dõi lần gửi bưu điện. Dữ liệu: `KetQuaThi`, `ChungChi`, `GiaoNhanChungChi`. | Chỉ nhập kết quả sau giờ thi cho phiếu hợp lệ; chặn kết quả trùng; prototype chỉ ghi chứng chỉ khi đạt theo ngưỡng demo, hồ sơ đủ và có mã thực nhận duy nhất. Không tự sinh mã chứng chỉ thay đơn vị chấm. Cá nhân nhận tại quầy, đơn vị nhận theo địa chỉ snapshot; trạng thái giao/hoàn trả lưu thành sự kiện. Nhập liệu không thấy sổ thu; tiếp nhận không sửa điểm. |

Trên cả năm giao diện, nhãn trường gắn với input; lỗi được nêu bằng thông điệp cụ thể; trạng thái có chữ đi kèm màu; vùng thao tác hỗ trợ bàn phím và focus nhìn thấy được. Các giá trị chưa chốt (phí, giảm giá, ngưỡng đạt và quy tắc ngoại lệ) phải hiển thị là tham số/chờ duyệt, không mặc định thành chính sách đã phê chuẩn.

Mở [`../prototype/index.html`](../prototype/index.html) trực tiếp trên trình duyệt. Prototype là bản front-end minh họa chạy trong trình duyệt, có dữ liệu mẫu và lưu trạng thái cục bộ; chưa kết nối cơ sở dữ liệu, đăng nhập thật, email, chuyển khoản hoặc dịch vụ vận chuyển. Hướng dẫn chạy và mở bằng VS Code ở [README project](../README.md).

### Kiến trúc 3 tầng và lớp thiết kế

```mermaid
flowchart LR
    accTitle: Kiến Trúc 3 Tầng ACCI
    accDescr: Tầng giao diện gọi controller, tầng nghiệp vụ kiểm tra quy tắc và điều phối giao dịch, tầng truy cập dữ liệu làm việc với cơ sở dữ liệu và cổng email.

    user[Nhân viên trung tâm] --> ui[Tầng giao diện: các màn hình UI-01 đến UI-05]
    ui --> controller[Tầng nghiệp vụ: controller / use-case service]
    controller --> service[Domain service: đăng ký, thanh toán, lịch thi, gia hạn, chứng chỉ]
    service --> repo[Tầng truy cập dữ liệu: repository / transaction]
    repo --> db[(CSDL quan hệ)]
    service --> mail[Dịch vụ email]
    scheduler[Tác vụ định kỳ] --> service
```

```mermaid
classDiagram
    accTitle: Lớp Thiết Kế Theo Ba Tầng
    accDescr: Nhóm lớp biên, điều khiển/nghiệp vụ và truy cập dữ liệu cho đăng ký, thanh toán, gia hạn, kết quả và chứng chỉ.

    class RegistrationView {
        +submitBatch()
        +validateForm()
    }
    class RegistrationController {
        +createBatch(request)
        +getAvailableSessions(criteria)
    }
    class RegistrationService {
        +validateCandidates(batch)
        +reserveSeats(batch)
        +calculateEstimatedFee(batch)
    }
    class RegistrationRepository {
        +saveBatch(batch)
        +lockSession(sessionId)
        +countActiveSeats(sessionId)
    }
    class PaymentView {
        +recordPayment()
    }
    class PaymentController {
        +record(request)
    }
    class PaymentService {
        +calculateDiscount(batch)
        +verifyAmount(payment)
        +settleBatch(batchId)
    }
    class PaymentRepository {
        +appendPayment(payment)
        +sumSuccessfulPayments(batchId)
    }
    class ExtensionService {
        +checkDeadline(ticket, requestedAt)
        +checkApprovedCount(detailId)
        +recordExtension(request, accountingStaff)
    }
    class ExamRepository {
        +findAvailableSessions(criteria)
        +saveExtension(extension)
    }
    class ResultService {
        +validateImport(rows)
        +recordResult(result)
        +recordReceivedCertificate(...)
    }
    class CertificateRepository {
        +saveResult(result)
        +saveCertificate(certificate)
        +appendDeliveryEvent(event)
    }

    RegistrationView --> RegistrationController
    RegistrationController --> RegistrationService
    RegistrationService --> RegistrationRepository
    PaymentView --> PaymentController
    PaymentController --> PaymentService
    PaymentService --> PaymentRepository
    ExtensionService --> ExamRepository
    ResultService --> CertificateRepository
```

**Trách nhiệm theo tầng:** giao diện thu thập dữ liệu và hiển thị lỗi; controller điều phối request/response; service áp dụng chính sách và quản lý transaction; repository truy xuất dữ liệu; tác vụ lịch gọi cùng service thay vì tự cập nhật bảng bỏ qua quy tắc.

### Sequence diagram thiết kế

#### Lập đợt đăng ký

```mermaid
sequenceDiagram
    accTitle: Sequence Lập Đợt Đăng Ký
    accDescr: Nhân viên nhập hồ sơ; giao diện gọi controller/service; service giữ chỗ trong transaction, lưu đợt và chi tiết, sau đó trả mã đợt.

    actor NV as Nhân viên tiếp nhận
    participant UI as RegistrationView
    participant C as RegistrationController
    participant S as RegistrationService
    participant R as RegistrationRepository
    NV->>UI: Nhập khách, thí sinh, kỳ thi
    UI->>C: createBatch(request)
    C->>S: validateAndCreate(request)
    S->>R: begin transaction, lock kỳ thi
    R-->>S: Sức chứa và dữ liệu hiện tại
    S->>S: Kiểm tra trùng, hạn, giá dự kiến
    S->>R: save DotDangKy + DangKyThi + ChiTietDangKy
    R-->>S: Mã đợt
    S-->>C: Kết quả tạo đợt
    C-->>UI: Mã đợt, phí, hạn thanh toán
    UI-->>NV: Hiển thị phiếu đăng ký
```

#### Xếp lịch, phòng và giám thị

```mermaid
sequenceDiagram
    accTitle: Sequence Xếp Lịch Và Phòng Thi
    accDescr: Điều phối viên đề xuất kỳ thi, phòng và giám thị; service kiểm tra sức chứa và xung đột trước khi ghi lịch xác nhận.

    actor DP as Điều phối viên
    participant UI as ScheduleView
    participant C as ScheduleController
    participant S as SchedulingService
    participant R as ExamRepository
    DP->>UI: Chọn ngày giờ, kỳ thi, phòng, giám thị
    UI->>C: validateSchedule(request)
    C->>S: checkConflicts(request)
    S->>R: Đọc sức chứa, lịch phòng và lịch nhân viên
    R-->>S: Lịch hiện tại
    S->>S: Kiểm tra chồng lấn, đủ chỗ, đủ giám thị
    alt Có xung đột hoặc thiếu nguồn lực
        S-->>C: Danh sách lỗi và phương án cần sửa
        C-->>UI: Hiển thị vị trí xung đột
    else Lịch hợp lệ
        S->>R: Lưu KyThi + PhanCongPhong + PhanCongGiamThi
        R-->>S: Mã kỳ thi đã xác nhận
        S-->>C: Phương án được lưu
        C-->>UI: Hiển thị lịch đã xác nhận
    end
```

#### Thanh toán và phát hành phiếu dự thi

```mermaid
sequenceDiagram
    accTitle: Sequence Thanh Toán Và Phiếu Dự Thi
    accDescr: Kế toán xác nhận giao dịch và hệ thống cập nhật đợt; job tại T trừ 14 ngày cấp phiếu cho lượt đã thanh toán và ghi trạng thái email.

    actor KT as Kế toán
    participant UI as PaymentView
    participant S as PaymentService
    participant DB as PaymentRepository
    participant J as TicketJob
    participant T as TicketService
    participant M as EmailGateway
    KT->>UI: Nhập số tiền, phương thức, mã giao dịch
    UI->>S: recordPayment(batchId, payment)
    S->>DB: Kiểm tra hạn và số dư
    DB-->>S: Thông tin đợt
    S->>DB: Lưu giao dịch, cập nhật trạng thái nếu đủ
    S-->>UI: Biên nhận và số còn nợ
    J->>T: issueDueTickets(T−14)
    T->>DB: Lấy lượt đã thanh toán, chưa hủy, chưa có phiếu
    DB-->>T: Danh sách đủ điều kiện
    loop Mỗi chi tiết đăng ký
        T->>DB: Tạo phiếu và số báo danh duy nhất
        T->>M: Gửi phiếu qua email
        M-->>T: Trạng thái gửi
        T->>DB: Lưu trạng thái gửi
    end
```

#### Gia hạn lịch thi

```mermaid
sequenceDiagram
    accTitle: Sequence Gia Hạn Lịch Thi
    accDescr: Tiếp nhận xác minh phiếu, điều kiện và chọn lịch còn chỗ đã xác nhận; kế toán ghi nhận gia hạn và phí nếu có; hệ thống giữ lịch sử và thay phiếu sau khi hoàn tất nghĩa vụ phí.

    actor NV as Nhân viên tiếp nhận
    participant UI as ExtensionView
    participant S as ExtensionService
    participant R as ExamRepository
    actor KT as Kế toán
    NV->>UI: Nhập mã phiếu, lý do, minh chứng
    UI->>S: validateRequest(request)
    S->>R: Đọc phiếu, giờ thi, số lần đã duyệt
    R-->>S: Trạng thái lượt và lịch
    S-->>UI: Điều kiện hợp lệ và lịch còn chỗ
    NV->>UI: Chọn kỳ thi mới
    UI->>S: submitToAccounting(request)
    S->>R: Lưu yêu cầu chờ kế toán ghi nhận
    S-->>KT: Chuyển thông tin gia hạn đã được tiếp nhận kiểm tra
    KT->>S: Ghi nhận gia hạn và khoản phí áp dụng
    alt Gia hạn thường có phí
        S->>R: Chờ thanh toán khoản phí
    else Trường hợp đặc biệt được miễn
        S->>R: Lưu trường hợp đặc biệt và căn cứ miễn phí
    end
    S->>R: Đổi kỳ, vô hiệu phiếu cũ, xếp hàng phiếu mới
    S-->>UI: Kết quả và mã yêu cầu
```

#### Nhập kết quả và giao chứng chỉ

```mermaid
sequenceDiagram
    accTitle: Sequence Kết Quả Và Chứng Chỉ
    accDescr: Nhập liệu đối chiếu kết quả với số báo danh và ghi mã/ngày cấp trên chứng chỉ nhận từ đơn vị chấm; tiếp nhận hoặc gửi bưu điện và ghi sự kiện giao nhận.

    actor NV as Nhân viên nhập liệu / tiếp nhận
    participant UI as ResultCertificateView
    participant S as ResultService
    participant R as CertificateRepository
    participant M as EmailGateway
    NV->>UI: Nhập hoặc tải kết quả
    UI->>S: validateImport(rows)
    S->>R: Tra cứu số báo danh và lượt thi
    R-->>S: Hồ sơ dự thi
    S->>S: Kiểm tra điểm, nguồn và quy tắc cấu hình
    S->>R: Lưu kết quả
    alt Đạt và đủ hồ sơ
        NV->>UI: Đối chiếu chứng chỉ đơn vị chấm gửi
        UI->>S: recordReceivedCertificate(number, issueDate)
        S->>R: Lưu mã/ngày chứng chỉ nhận được, kiểm tra trùng
        S->>M: Gửi thông báo chứng chỉ sẵn sàng
    else Không đạt hoặc thiếu hồ sơ
        S->>M: Gửi trạng thái kết quả/chờ hồ sơ
    end
    NV->>UI: Ghi nhận nhận tại quầy hoặc gửi bưu điện
    UI->>S: recordDelivery(certificate, recipient, shipment)
    S->>R: Lưu sự kiện giao nhận
    S-->>UI: Trạng thái giao nhận
```

### Đặc tả giao diện và phân quyền

| Vai trò | Được làm | Không được làm / kiểm soát |
|---|---|---|
| Tiếp nhận | Lập đợt, tra cứu hồ sơ, kiểm tra điều kiện/minh chứng, chọn lịch đã xác nhận khi gửi yêu cầu gia hạn, bàn giao chứng chỉ; xem trạng thái thanh toán ở mức đợt. | Không đọc giao dịch, số tiền đã thu, tham chiếu hay ghi chú đối soát; không đối soát tiền, duyệt mức giảm do chính mình đề nghị hoặc sửa điểm. |
| Kế toán | Ghi nhận/đối soát thu tiền, duyệt đề nghị giảm giá theo hạn mức, xử lý phí gia hạn và xem công nợ theo đợt. | Không nhập/sửa kết quả, cấp chứng chỉ hay sửa lịch thi đã xác nhận. Người duyệt phải khác người đề nghị. |
| Điều phối | Quản lý lịch, phòng, sức chứa và giám thị; duy trì các lịch đã xác nhận để tiếp nhận tra cứu và chọn. | Không đọc sổ giao dịch, duyệt từng yêu cầu gia hạn, sửa thanh toán hay kết quả chính thức. |
| Nhập liệu | Nhập kết quả, đối chiếu biên bản và hoàn tất điều kiện cấp chứng chỉ. | Không xem/đổi sổ thu, phê duyệt giảm giá hay điều phối lịch. Nhân viên tiếp nhận phụ trách bàn giao. |
| Quản trị | Quản lý tài khoản, vai trò và trạng thái; xem metadata lịch thi. | Không đọc hồ sơ thí sinh, kết quả, giao dịch hoặc dữ liệu giao chứng chỉ; không duyệt nghiệp vụ. |


Đề bài không quy định cơ chế đăng nhập, số tài khoản hoặc RBAC. Ma trận trên là thiết kế phân tách trách nhiệm dựa trên các tác nhân nghiệp vụ; vai trò quản trị được bổ sung để quản lý hệ thống, không phải yêu cầu nguyên văn từ đề. Ở thời điểm đặc tả GĐ2, `TaiKhoanDangNhap` và `PhienDangNhap` là thiết kế đích. Sang GĐ3, prototype đã bổ sung dịch vụ cục bộ có phiên phía máy chủ, mật khẩu băm, API cấp tài khoản riêng cho quản trị và lọc dữ liệu/kiểm tra quyền ghi theo vai trò. Phần hiện thực này dùng SQLite và dữ liệu giả; chưa phải triển khai production, chưa thay thế thiết kế PostgreSQL đích và chưa được đánh giá bảo mật độc lập. Tài khoản walkthrough cùng phạm vi đã hiện thực được liệt kê trong `backend/README.md`.
Mọi form prototype cần nhãn gắn với trường nhập, thông báo lỗi đặt cạnh trường và có bản tóm tắt lỗi, trạng thái không chỉ phân biệt bằng màu, focus keyboard nhìn thấy được, nút lưu/xác nhận có tên hành động rõ ràng. Dữ liệu mẫu không dùng thông tin cá nhân thật.

## Rà soát thiết kế và tiêu chí bàn giao

### Danh sách kiểm tra thiết kế

| Kiểm tra | Bằng chứng cần có |
|---|---|
| Mỗi FR/BR có dữ liệu và use case xử lý. | Ma trận truy vết, đặc tả use case và data dictionary. |
| Mỗi bảng có khóa chính, khóa ngoại, miền giá trị và ràng buộc phù hợp. | ERD, schema.sql, truy vấn kiểm tra integrity. |
| Thanh toán và hủy quá hạn không tranh chấp trạng thái. | Mô tả transaction, khóa bản ghi và tình huống chạy job đồng thời. |
| Sức chứa phòng, lịch và phân công giám thị không xung đột. | Quy tắc kiểm tra liên bảng và ca kiểm thử cạnh tranh. |
| Gia hạn lưu được phiếu cũ/mới, minh chứng, phí và người duyệt. | Sequence, lớp và data dictionary. |
| Điểm/chứng chỉ/giao nhận không thể bị sửa trái quyền hoặc mất lịch sử. | Role matrix, trạng thái, audit log và ca kiểm thử. |
| Form có nhãn, lỗi, trạng thái và điều hướng dễ hiểu. | Mô tả UI, prototype và kiểm tra bàn phím/khả năng tiếp cận. |

### Ranh giới thiết kế và cài đặt

| Thành phần | Hiện trạng trong đồ án | Việc cần làm để thành hệ thống vận hành |
|---|---|---|
| Giao diện | Ứng dụng web 5 vùng chức năng kết nối backend cục bộ; dữ liệu giả được lưu trong SQLite, còn `localStorage` chỉ giữ tùy chọn ngôn ngữ. | Đưa lên môi trường phù hợp sau khi hoàn tất PostgreSQL, triển khai an toàn và nghiệm thu khả năng sử dụng. |
| Cơ sở dữ liệu | PostgreSQL DDL được đề xuất trong database/schema.sql. | Triển khai migration, index, constraint, backup/restore và kiểm thử tải. |
| Email / thanh toán / chấm thi / bưu chính | Được mô hình hóa như tác nhân hoặc luồng thao tác thủ công. | Tích hợp adapter, xác thực phản hồi và xử lý lỗi lặp an toàn. |
| Bảo mật | Backend cục bộ đã có đăng nhập, phiên phía máy chủ, kiểm tra quyền đọc/ghi theo vai trò và nhật ký gắn với tác nhân. | Hoàn thiện quản lý bí mật, TLS, lưu trữ tệp an toàn, rà soát bảo mật độc lập, chính sách lưu giữ/xóa dữ liệu và triển khai production. |

### Gói bàn giao sang xây dựng

- Baseline yêu cầu có mã BR/FR/BUC/SUC và bảng quyết định còn mở.
- Data dictionary, ERD, DDL, migration plan và các invariant cần kiểm tra trong transaction.
- Đặc tả màn hình, vai trò, lỗi và trạng thái dữ liệu.
- Class diagram, sequence diagram và quy tắc xử lý idempotent.
- Kế hoạch ca kiểm thử truy vết từng yêu cầu, cùng mẫu ghi kết quả thực tế.
- Danh sách chính sách chưa được duyệt; không đưa các giá trị giả định vào cấu hình sản xuất.



### Ma trận truy vết yêu cầu

| Yêu cầu | Nghiệp vụ | Use case hệ thống | Dữ liệu chính | Màn hình / kiểm soát |
|---|---|---|---|---|
| BR-01, BR-02 đăng ký cá nhân/nhiều thí sinh/nhiều lượt | BUC-01 | SUC-01 | KhachHang, DotDangKy, NguoiThi, DangKyThi, ChiTietDangKy | UI-01 kiểm tra trùng và hiển thị từng lượt |
| BR-03 lịch riêng, phòng, giám thị | BUC-01, BUC-03 | SUC-04 | KyThi, PhongThi, PhanCongPhong, NhanVien, PhanCongGiamThi | UI-03 chặn sức chứa và xung đột |
| BR-04 thanh toán, chuyển khoản đơn vị | BUC-02 | SUC-02 | ThanhToan, BienNhanThu, DotDangKy | UI-02 đối soát, biên nhận nội bộ và giữ lịch sử |
| BR-05 hạn ba ngày/hủy | BUC-02 | SUC-03 | DotDangKy, ChiTietDangKy, ThanhToan | UI-02 hiển thị hạn; job hủy idempotent |
| BR-06 giảm giá đơn vị >20 | BUC-02 | SUC-02 | DotDangKy, PheDuyetGiamGia, ThamSoChinhSach | UI-02 hiển thị số đếm, tỷ lệ được duyệt, người duyệt và lý do |
| BR-07 phiếu trước hai tuần | BUC-03 | SUC-05 | PhieuDuThi, ChiTietDangKy, KyThi | UI-03 phát hành/gửi lại và xử lý ngoại lệ |
| BR-08, BR-09 gia hạn | BUC-04 | SUC-06 | GiaHanThi, PhieuDuThi, ThanhToan, KyThi | UI-04 kiểm tra 24h, 2 lần, minh chứng và phí |
| BR-10 nhập kết quả/đạt mới cấp | BUC-05 | SUC-07 | KetQuaThi, ChungChi | UI-05 đối chiếu số báo danh, điểm, trạng thái |
| BR-11, BR-12 giao và theo dõi | BUC-06 | SUC-08 | ChungChi, GiaoNhanChungChi, DotDangKy | UI-05 quầy/bưu điện, snapshot, mã vận đơn |

## Phụ lục A — Sơ đồ lưu từ bản nộp GĐ2

> Các hình dưới đây được trích nguyên trạng từ báo cáo GĐ2 đã nộp ban đầu để lưu vết và đối chiếu. Đây là tư liệu lịch sử; mô hình đã cập nhật ở phần chính là phiên bản thiết kế hiện hành.

### A.1 Sơ đồ quan hệ trong bản nộp ban đầu

![Sơ đồ quan hệ cơ sở dữ liệu trích từ báo cáo GĐ2 ban đầu](diagrams/original/gd2/GD2-original-relational-schema.png)

### A.2 Sơ đồ lớp phân tích trong bản nộp ban đầu

![Sơ đồ lớp phân tích trích từ báo cáo GĐ2 ban đầu](diagrams/original/gd2/GD2-original-analysis-class-diagram.png)

## Tài liệu tham chiếu

Đề bài PTTK HTTT: [`../DOAN_PTTKHTTT.pdf`](../DOAN_PTTKHTTT.pdf); báo cáo giai đoạn 1: [`GD1.pdf`](GD1.pdf); báo cáo giai đoạn 2: [`GĐ2.pdf`](G%C4%902.pdf); mô tả project: [`../README.md`](../README.md); mẫu báo cáo môn học: [`../Mau bao cao do an_UPDATE.docx`](../Mau%20bao%20cao%20do%20an_UPDATE.docx).
