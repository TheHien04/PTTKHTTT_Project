-- Lược đồ ACCI đề xuất - PostgreSQL 15+
-- Đây là DDL thiết kế, chưa phải database đã triển khai. Các quy tắc nghiệp vụ
-- liên bảng cần chạy trong transaction theo database/transaction_contract.md.
-- btree_gist dùng cho ràng buộc không cho phòng/nhân viên bị xếp lịch chồng lấn
-- và không cho hai phiên bản cùng chính sách có khoảng hiệu lực giao nhau.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE KhachHang (
    MaKH BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    LoaiKH TEXT NOT NULL CHECK (LoaiKH IN ('CA_NHAN', 'DON_VI')),
    TenLienHe TEXT NOT NULL,
    TenDonVi TEXT,
    Email TEXT NOT NULL,
    SoDienThoai TEXT,
    DiaChi TEXT,
    NgayTao TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (LoaiKH <> 'DON_VI' OR NULLIF(BTRIM(TenDonVi), '') IS NOT NULL)
);

CREATE TABLE NguoiThi (
    MaNT BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    HoTen TEXT NOT NULL,
    NgaySinh DATE,
    Email TEXT,
    SoDienThoai TEXT,
    MaDinhDanh TEXT,
    TrangThai TEXT NOT NULL DEFAULT 'HOAT_DONG'
        CHECK (TrangThai IN ('HOAT_DONG', 'NGUNG_HOAT_DONG'))
);

CREATE UNIQUE INDEX UX_NguoiThi_MaDinhDanh
    ON NguoiThi (MaDinhDanh)
    WHERE MaDinhDanh IS NOT NULL;

CREATE TABLE NhanVien (
    MaNV BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    HoTen TEXT NOT NULL,
    Email TEXT NOT NULL UNIQUE,
    VaiTro TEXT NOT NULL CHECK (VaiTro IN
        ('TIEP_NHAN', 'KE_TOAN', 'DIEU_PHOI', 'NHAP_LIEU', 'QUAN_TRI')),
    TrangThai TEXT NOT NULL DEFAULT 'HOAT_DONG'
        CHECK (TrangThai IN ('HOAT_DONG', 'KHOA'))
);

-- Một nhân viên nghiệp vụ có một tài khoản đăng nhập; không tạo mật khẩu mẫu
-- trong DDL. Ứng dụng chỉ lưu hash mật khẩu do Argon2id tạo, không lưu mật khẩu gốc.
CREATE TABLE TaiKhoanDangNhap (
    MaTaiKhoan BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaNV BIGINT NOT NULL UNIQUE REFERENCES NhanVien(MaNV) ON DELETE RESTRICT,
    TenDangNhap TEXT NOT NULL,
    MatKhauHash TEXT NOT NULL CHECK (LENGTH(MatKhauHash) >= 20),
    TrangThai TEXT NOT NULL DEFAULT 'HOAT_DONG'
        CHECK (TrangThai IN ('HOAT_DONG', 'TAM_KHOA', 'VO_HIEU_HOA')),
    SoLanDangNhapSai INTEGER NOT NULL DEFAULT 0 CHECK (SoLanDangNhapSai >= 0),
    KhoaDen TIMESTAMPTZ,
    BuocDoiMatKhau BOOLEAN NOT NULL DEFAULT FALSE,
    NgayTao TIMESTAMPTZ NOT NULL DEFAULT now(),
    LanDangNhapCuoi TIMESTAMPTZ,
    CHECK (TrangThai <> 'TAM_KHOA' OR KhoaDen IS NOT NULL)
);

CREATE UNIQUE INDEX UX_TaiKhoanDangNhap_TenDangNhap
    ON TaiKhoanDangNhap (LOWER(BTRIM(TenDangNhap)));

-- Chỉ lưu hash token phiên; token thô chỉ được gửi cho người dùng một lần.
CREATE TABLE PhienDangNhap (
    MaPhien BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaTaiKhoan BIGINT NOT NULL REFERENCES TaiKhoanDangNhap(MaTaiKhoan) ON DELETE CASCADE,
    TokenHash BYTEA NOT NULL UNIQUE CHECK (OCTET_LENGTH(TokenHash) = 32),
    TaoLuc TIMESTAMPTZ NOT NULL DEFAULT now(),
    HetHanLuc TIMESTAMPTZ NOT NULL,
    ThuHoiLuc TIMESTAMPTZ,
    CHECK (HetHanLuc > TaoLuc),
    CHECK (ThuHoiLuc IS NULL OR ThuHoiLuc >= TaoLuc)
);

CREATE INDEX IX_PhienDangNhap_TaiKhoan_HetHan
    ON PhienDangNhap (MaTaiKhoan, HetHanLuc)
    WHERE ThuHoiLuc IS NULL;

-- Lưu vết riêng cho cấp tài khoản, đổi vai trò/trạng thái và đặt lại mật khẩu.
-- Không ghi mật khẩu hoặc hash vào sự kiện; thao tác và actor phải thuộc cùng transaction.
CREATE TABLE SuKienTaiKhoan (
    MaSuKien BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaTaiKhoanThucHien BIGINT NOT NULL REFERENCES TaiKhoanDangNhap(MaTaiKhoan),
    MaTaiKhoanMucTieu BIGINT NOT NULL REFERENCES TaiKhoanDangNhap(MaTaiKhoan),
    HanhDong TEXT NOT NULL CHECK (HanhDong IN
        ('TAO_TAI_KHOAN', 'DOI_VAI_TRO', 'KICH_HOAT', 'VO_HIEU_HOA', 'DAT_LAI_MAT_KHAU')),
    ThoiDiem TIMESTAMPTZ NOT NULL DEFAULT now(),
    LyDo TEXT
);

CREATE INDEX IX_SuKienTaiKhoan_MucTieu_ThoiDiem
    ON SuKienTaiKhoan (MaTaiKhoanMucTieu, ThoiDiem DESC);

CREATE TABLE KyThi (
    MaKy BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaChungChi TEXT NOT NULL,
    TenKyThi TEXT NOT NULL,
    NgayThi DATE NOT NULL,
    GioBatDau TIMESTAMPTZ NOT NULL,
    GioKetThuc TIMESTAMPTZ NOT NULL,
    SoLuongToiDa INTEGER NOT NULL CHECK (SoLuongToiDa > 0),
    TrangThai TEXT NOT NULL DEFAULT 'DU_KIEN'
        CHECK (TrangThai IN ('DU_KIEN', 'DA_XAC_NHAN', 'DA_DONG', 'DA_HUY')),
    CHECK (GioKetThuc > GioBatDau)
);

CREATE TABLE PhongThi (
    MaPhong BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    TenPhong TEXT NOT NULL UNIQUE,
    SucChua INTEGER NOT NULL CHECK (SucChua > 0),
    ViTri TEXT NOT NULL,
    TrangThai TEXT NOT NULL DEFAULT 'SAN_SANG'
        CHECK (TrangThai IN ('SAN_SANG', 'BAO_TRI', 'NGUNG_SU_DUNG'))
);

CREATE TABLE DotDangKy (
    MaDot BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaKH BIGINT NOT NULL REFERENCES KhachHang(MaKH),
    ThoiDiemTao TIMESTAMPTZ NOT NULL DEFAULT now(),
    HanThanhToan TIMESTAMPTZ NOT NULL,
    DiaChiNhanCCSnapshot TEXT,
    TongTruocGiam NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (TongTruocGiam >= 0),
    SoTienGiam NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (SoTienGiam >= 0),
    TyLeGiam NUMERIC(5,4) NOT NULL DEFAULT 0 CHECK (TyLeGiam BETWEEN 0 AND 1),
    TongPhaiTra NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (TongPhaiTra >= 0),
    TrangThai TEXT NOT NULL DEFAULT 'NHAP'
        CHECK (TrangThai IN ('NHAP', 'CHO_DIEU_PHOI', 'CHO_THANH_TOAN',
                             'DA_THANH_TOAN', 'DA_HUY')),
    GhiChu TEXT,
    CHECK (HanThanhToan >= ThoiDiemTao),
    CHECK (SoTienGiam <= TongTruocGiam),
    CHECK (TongPhaiTra = TongTruocGiam - SoTienGiam)
);

CREATE INDEX IX_DotDangKy_TrangThai_Han
    ON DotDangKy (TrangThai, HanThanhToan);

-- Ghi vết từng lần đề nghị/quyết định; DotDangKy.TyLeGiam là tỷ lệ thực sự
-- được áp dụng, không phải tỷ lệ đang chờ duyệt.
CREATE TABLE PheDuyetGiamGia (
    MaPDGG BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaDot BIGINT NOT NULL REFERENCES DotDangKy(MaDot),
    LanDeNghi INTEGER NOT NULL CHECK (LanDeNghi > 0),
    TyLeDeNghi NUMERIC(5,4) NOT NULL CHECK (TyLeDeNghi BETWEEN 0 AND 1),
    TyLeDuocDuyet NUMERIC(5,4) CHECK (TyLeDuocDuyet BETWEEN 0 AND 1),
    MaNVDeNghi BIGINT NOT NULL REFERENCES NhanVien(MaNV),
    MaNVPheDuyet BIGINT REFERENCES NhanVien(MaNV),
    LyDoDeNghi TEXT NOT NULL,
    LyDoQuyetDinh TEXT,
    TrangThai TEXT NOT NULL DEFAULT 'CHO_DUYET'
        CHECK (TrangThai IN ('CHO_DUYET', 'DA_DUYET', 'TU_CHOI', 'THU_HOI')),
    ThoiDiemDeNghi TIMESTAMPTZ NOT NULL DEFAULT now(),
    ThoiDiemQuyetDinh TIMESTAMPTZ,
    UNIQUE (MaDot, LanDeNghi),
    CHECK ((TrangThai = 'CHO_DUYET' AND MaNVPheDuyet IS NULL AND ThoiDiemQuyetDinh IS NULL)
        OR (TrangThai <> 'CHO_DUYET' AND MaNVPheDuyet IS NOT NULL AND ThoiDiemQuyetDinh IS NOT NULL)),
    CHECK ((TrangThai = 'DA_DUYET' AND TyLeDuocDuyet IS NOT NULL)
        OR (TrangThai = 'THU_HOI' AND TyLeDuocDuyet IS NOT NULL)
        OR (TrangThai IN ('CHO_DUYET', 'TU_CHOI') AND TyLeDuocDuyet IS NULL)),
    CHECK (TyLeDuocDuyet IS NULL OR TyLeDuocDuyet <= TyLeDeNghi),
    CHECK (TrangThai = 'CHO_DUYET' OR NULLIF(BTRIM(LyDoQuyetDinh), '') IS NOT NULL)
);

CREATE UNIQUE INDEX UX_PheDuyetGiamGia_MaDot_DangCho
    ON PheDuyetGiamGia (MaDot) WHERE TrangThai = 'CHO_DUYET';

CREATE TABLE DangKyThi (
    MaDK BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaDot BIGINT NOT NULL REFERENCES DotDangKy(MaDot),
    MaNT BIGINT NOT NULL REFERENCES NguoiThi(MaNT),
    TrangThai TEXT NOT NULL DEFAULT 'CHO_XAC_NHAN'
        CHECK (TrangThai IN ('CHO_XAC_NHAN', 'DA_XAC_NHAN', 'DA_HUY')),
    UNIQUE (MaDot, MaNT)
);

CREATE TABLE ChiTietDangKy (
    MaCTDK BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaDK BIGINT NOT NULL REFERENCES DangKyThi(MaDK),
    MaKy BIGINT NOT NULL REFERENCES KyThi(MaKy),
    LePhi NUMERIC(14,2) NOT NULL CHECK (LePhi >= 0),
    TrangThai TEXT NOT NULL DEFAULT 'CHO_THANH_TOAN'
        CHECK (TrangThai IN ('CHO_THANH_TOAN', 'DA_XAC_NHAN', 'DA_HUY', 'DA_THI')),
    UNIQUE (MaDK, MaKy)
);

CREATE INDEX IX_ChiTietDangKy_MaKy_TrangThai
    ON ChiTietDangKy (MaKy, TrangThai);

CREATE TABLE PhanCongPhong (
    MaKy BIGINT NOT NULL REFERENCES KyThi(MaKy),
    MaPhong BIGINT NOT NULL REFERENCES PhongThi(MaPhong),
    GioBatDau TIMESTAMPTZ NOT NULL,
    GioKetThuc TIMESTAMPTZ NOT NULL,
    SoChoBoTri INTEGER NOT NULL CHECK (SoChoBoTri > 0),
    PRIMARY KEY (MaKy, MaPhong),
    CHECK (GioKetThuc > GioBatDau),
    EXCLUDE USING gist (
        MaPhong WITH =,
        tstzrange(GioBatDau, GioKetThuc, '[)') WITH &&
    )
);

CREATE TABLE PhanCongGiamThi (
    MaKy BIGINT NOT NULL,
    MaPhong BIGINT NOT NULL,
    MaNV BIGINT NOT NULL REFERENCES NhanVien(MaNV),
    GioBatDau TIMESTAMPTZ NOT NULL,
    GioKetThuc TIMESTAMPTZ NOT NULL,
    VaiTroCoiThi TEXT NOT NULL DEFAULT 'GIAM_THI'
        CHECK (VaiTroCoiThi IN ('GIAM_THI', 'TRUONG_DIEM_THI')),
    PRIMARY KEY (MaKy, MaPhong, MaNV),
    FOREIGN KEY (MaKy, MaPhong) REFERENCES PhanCongPhong(MaKy, MaPhong),
    CHECK (GioKetThuc > GioBatDau),
    EXCLUDE USING gist (
        MaNV WITH =,
        tstzrange(GioBatDau, GioKetThuc, '[)') WITH &&
    )
);

CREATE TABLE PhieuDuThi (
    MaPDT BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaCTDK BIGINT NOT NULL REFERENCES ChiTietDangKy(MaCTDK),
    MaPDTTruoc BIGINT REFERENCES PhieuDuThi(MaPDT),
    LanPhatHanh SMALLINT NOT NULL DEFAULT 1 CHECK (LanPhatHanh > 0),
    SoBaoDanh TEXT NOT NULL UNIQUE,
    NgayPhatHanh TIMESTAMPTZ NOT NULL DEFAULT now(),
    TrangThaiHieuLuc TEXT NOT NULL DEFAULT 'HIEU_LUC'
        CHECK (TrangThaiHieuLuc IN ('HIEU_LUC', 'HET_HIEU_LUC', 'HUY')),
    TrangThaiEmail TEXT NOT NULL DEFAULT 'CHUA_GUI'
        CHECK (TrangThaiEmail IN ('CHUA_GUI', 'DA_GUI', 'GUI_LOI')),
    UNIQUE (MaCTDK, LanPhatHanh),
    UNIQUE (MaPDT, MaCTDK),
    UNIQUE (MaPDT, MaPDTTruoc, MaCTDK),
    FOREIGN KEY (MaPDTTruoc, MaCTDK)
        REFERENCES PhieuDuThi(MaPDT, MaCTDK)
);

CREATE UNIQUE INDEX UX_PhieuDuThi_ChiTietDangKy_DangHieuLuc
    ON PhieuDuThi (MaCTDK)
    WHERE TrangThaiHieuLuc = 'HIEU_LUC';

CREATE TABLE GiaHanThi (
    MaGH BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaCTDK BIGINT NOT NULL REFERENCES ChiTietDangKy(MaCTDK),
    MaPDTGoc BIGINT NOT NULL,
    MaPDTMoi BIGINT UNIQUE,
    MaKyMoi BIGINT NOT NULL REFERENCES KyThi(MaKy),
    LanSo SMALLINT CHECK (LanSo > 0),
    ThoiDiemYeuCau TIMESTAMPTZ NOT NULL DEFAULT now(),
    LyDo TEXT NOT NULL,
    LaTruongHopDacBiet BOOLEAN NOT NULL DEFAULT FALSE,
    MinhChungURI TEXT,
    Phi NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (Phi >= 0),
    MaNVTiepNhan BIGINT NOT NULL REFERENCES NhanVien(MaNV),
    ThoiDiemTiepNhan TIMESTAMPTZ NOT NULL DEFAULT now(),
    MaNVKeToan BIGINT REFERENCES NhanVien(MaNV),
    ThoiDiemKeToan TIMESTAMPTZ,
    LyDoTuChoi TEXT,
    TrangThai TEXT NOT NULL DEFAULT 'CHO_KE_TOAN'
        CHECK (TrangThai IN ('CHO_KE_TOAN', 'CHO_THANH_TOAN', 'DA_DUYET',
                             'TU_CHOI', 'DA_HUY')),
    CHECK (NOT LaTruongHopDacBiet OR MinhChungURI IS NOT NULL
           OR TrangThai IN ('CHO_KE_TOAN', 'TU_CHOI', 'DA_HUY')),
    CHECK ((TrangThai = 'CHO_KE_TOAN' AND MaNVKeToan IS NULL AND ThoiDiemKeToan IS NULL)
        OR (TrangThai <> 'CHO_KE_TOAN' AND MaNVKeToan IS NOT NULL AND ThoiDiemKeToan IS NOT NULL)),
    CHECK ((TrangThai = 'DA_DUYET' AND LanSo IS NOT NULL AND MaPDTMoi IS NOT NULL)
        OR TrangThai <> 'DA_DUYET'),
    CHECK (LanSo IS NULL OR MaPDTMoi IS NOT NULL),
    CHECK (LanSo IS NULL OR (MaNVKeToan IS NOT NULL AND ThoiDiemKeToan IS NOT NULL)),
    CHECK (TrangThai <> 'TU_CHOI' OR NULLIF(BTRIM(LyDoTuChoi), '') IS NOT NULL),
    FOREIGN KEY (MaPDTGoc, MaCTDK)
        REFERENCES PhieuDuThi(MaPDT, MaCTDK),
    FOREIGN KEY (MaPDTMoi, MaPDTGoc, MaCTDK)
        REFERENCES PhieuDuThi(MaPDT, MaPDTTruoc, MaCTDK)
);

-- LanSo được cấp khi kế toán ghi nhận hoàn tất và được giữ trong lịch sử kể cả
-- khi lịch đã ghi nhận bị hủy sau đó. Yêu cầu từ chối trước ghi nhận không tính lượt.
-- Service phải khóa ChiTietDangKy trước khi đếm và cấp số tiếp theo.
CREATE UNIQUE INDEX UX_GiaHanThi_MaCTDK_LanSo_ApprovedHistory
    ON GiaHanThi (MaCTDK, LanSo) WHERE LanSo IS NOT NULL;
CREATE UNIQUE INDEX UX_GiaHanThi_PhieuGoc_ApprovedHistory
    ON GiaHanThi (MaPDTGoc) WHERE LanSo IS NOT NULL;

CREATE TABLE ThanhToan (
    MaTT BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaDot BIGINT REFERENCES DotDangKy(MaDot),
    MaGH BIGINT REFERENCES GiaHanThi(MaGH),
    SoTien NUMERIC(14,2) NOT NULL CHECK (SoTien > 0),
    PhuongThuc TEXT NOT NULL CHECK (PhuongThuc IN ('TIEN_MAT', 'CHUYEN_KHOAN')),
    MaGiaoDich TEXT,
    ThoiDiem TIMESTAMPTZ NOT NULL DEFAULT now(),
    TrangThai TEXT NOT NULL
        CHECK (TrangThai IN ('CHO_DOI_SOAT', 'THANH_CONG', 'THAT_BAI', 'HOAN_TIEN')),
    MaNV BIGINT REFERENCES NhanVien(MaNV),
    GhiChu TEXT,
    CHECK ((MaDot IS NOT NULL) <> (MaGH IS NOT NULL))
);

CREATE INDEX IX_ThanhToan_MaDot_TrangThai ON ThanhToan (MaDot, TrangThai);
CREATE INDEX IX_ThanhToan_MaGH_TrangThai ON ThanhToan (MaGH, TrangThai);
CREATE UNIQUE INDEX UX_ThanhToan_MaGiaoDich_DangXuLy
    ON ThanhToan (PhuongThuc, MaGiaoDich)
    WHERE MaGiaoDich IS NOT NULL AND TrangThai IN ('CHO_DOI_SOAT', 'THANH_CONG');

-- Biên nhận nội bộ được phát hành cho từng khoản thu thành công. Entity này
-- không đại diện cho hóa đơn thuế/e-invoice, vốn phụ thuộc phạm vi và quy định kế toán.
CREATE TABLE BienNhanThu (
    MaBNT BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaTT BIGINT NOT NULL UNIQUE REFERENCES ThanhToan(MaTT),
    SoBienNhan TEXT NOT NULL UNIQUE,
    NgayLap TIMESTAMPTZ NOT NULL DEFAULT now(),
    SoTien NUMERIC(14,2) NOT NULL CHECK (SoTien > 0),
    TrangThai TEXT NOT NULL DEFAULT 'DA_PHAT_HANH'
        CHECK (TrangThai IN ('DA_PHAT_HANH', 'BI_HUY')),
    LyDoHuy TEXT,
    MaNV BIGINT REFERENCES NhanVien(MaNV),
    CHECK ((TrangThai = 'BI_HUY' AND NULLIF(BTRIM(LyDoHuy), '') IS NOT NULL)
        OR TrangThai = 'DA_PHAT_HANH')
);

CREATE TABLE KetQuaThi (
    MaKQ BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaCTDK BIGINT NOT NULL UNIQUE REFERENCES ChiTietDangKy(MaCTDK),
    MaPDT BIGINT NOT NULL UNIQUE,
    Diem NUMERIC(7,2) NOT NULL CHECK (Diem >= 0),
    XepLoai TEXT,
    Dat BOOLEAN NOT NULL,
    NgayNhanKQ TIMESTAMPTZ NOT NULL DEFAULT now(),
    NguonKQ TEXT NOT NULL,
    MaNVNhap BIGINT REFERENCES NhanVien(MaNV),
    GhiChu TEXT,
    FOREIGN KEY (MaPDT, MaCTDK)
        REFERENCES PhieuDuThi(MaPDT, MaCTDK)
);

CREATE TABLE ChungChi (
    MaCC BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaKQ BIGINT NOT NULL UNIQUE REFERENCES KetQuaThi(MaKQ),
    SoChungChi TEXT NOT NULL UNIQUE,
    NgayCap DATE,
    TrangThai TEXT NOT NULL DEFAULT 'CHO_GIAO'
        CHECK (TrangThai IN ('CHO_HO_SO', 'CHO_GIAO', 'DANG_GIAO', 'DA_GIAO', 'THU_HOI')),
    CHECK (TrangThai = 'CHO_HO_SO' OR NgayCap IS NOT NULL)
);

CREATE TABLE GiaoNhanChungChi (
    MaGN BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    MaCC BIGINT NOT NULL REFERENCES ChungChi(MaCC),
    KenhGiao TEXT NOT NULL CHECK (KenhGiao IN ('TAI_QUAY', 'BUU_DIEN')),
    NguoiNhan TEXT,
    DiaChiGuiSnapshot TEXT,
    DonViVanChuyen TEXT,
    MaVanDon TEXT,
    NgayGui TIMESTAMPTZ,
    NgayGiao TIMESTAMPTZ,
    TrangThai TEXT NOT NULL DEFAULT 'CHO_GIAO'
        CHECK (TrangThai IN ('CHO_GIAO', 'DANG_GIAO', 'DA_GIAO', 'THAT_LAC', 'HOAN_TRA')),
    MaNV BIGINT REFERENCES NhanVien(MaNV),
    GhiChu TEXT,
    CHECK (KenhGiao <> 'BUU_DIEN' OR
           (DiaChiGuiSnapshot IS NOT NULL AND DonViVanChuyen IS NOT NULL AND MaVanDon IS NOT NULL))
);

CREATE TABLE ThamSoChinhSach (
    MaCS BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    TenThamSo TEXT NOT NULL,
    GiaTri TEXT NOT NULL,
    DonVi TEXT,
    HieuLucTu TIMESTAMPTZ NOT NULL,
    HieuLucDen TIMESTAMPTZ,
    MaNVPheDuyet BIGINT REFERENCES NhanVien(MaNV),
    LyDo TEXT NOT NULL,
    CHECK (HieuLucDen IS NULL OR HieuLucDen > HieuLucTu)
);

CREATE INDEX IX_ThamSoChinhSach_Ten_HieuLuc
    ON ThamSoChinhSach (TenThamSo, HieuLucTu, HieuLucDen);

ALTER TABLE ThamSoChinhSach
    ADD CONSTRAINT EX_ThamSoChinhSach_KhoangHieuLuc
    EXCLUDE USING gist (
        TenThamSo WITH =,
        tstzrange(HieuLucTu, COALESCE(HieuLucDen, 'infinity'::timestamptz), '[)') WITH &&
    );

CREATE TABLE NhatKyHeThong (
    MaLog BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    LoaiDoiTuong TEXT NOT NULL,
    MaDoiTuong TEXT NOT NULL,
    HanhDong TEXT NOT NULL,
    DuLieuCu JSONB,
    DuLieuMoi JSONB,
    MaNV BIGINT REFERENCES NhanVien(MaNV),
    ThoiDiem TIMESTAMPTZ NOT NULL DEFAULT now(),
    LyDo TEXT
);

CREATE INDEX IX_NhatKyHeThong_DoiTuong_ThoiDiem
    ON NhatKyHeThong (LoaiDoiTuong, MaDoiTuong, ThoiDiem DESC);

-- Được bảo vệ trực tiếp bằng constraint/index:
-- - không chồng lịch giữa cùng phòng hoặc cùng nhân viên (Exclusion constraint);
-- - không có hai yêu cầu giảm giá đang chờ cho cùng đợt;
-- - không trùng số thứ tự gia hạn đã duyệt cho cùng lượt;
-- - không ghi kết quả cho phiếu của một lượt đăng ký khác (composite FK).
--
-- Bắt buộc thực hiện trong transaction có khóa hàng KyThi/ChiTietDangKy:
-- - số đăng ký hoạt động <= min(KyThi.SoLuongToiDa, tổng SoChoBoTri của phòng);
-- - từng SoChoBoTri <= PhongThi.SucChua; chỉ xác nhận kỳ thi khi đã đủ chỗ;
-- - đếm tối đa hai lần gia hạn đã duyệt và kiểm tra hạn 24 giờ theo kỳ hiện hành;
-- - chỉ cấp phiếu cho lượt đã thanh toán/không hủy; T−14 là thời điểm phát hành;
-- - đồng bộ DotDangKy.TyLeGiam/SoTienGiam với quyết định được duyệt và mức trần
--   đang hiệu lực trong ThamSoChinhSach (không mã hóa trần 15% trong DDL);
-- - chỉ phát hành BienNhanThu khi ThanhToan thành công và số tiền khớp;
-- - chuyển trạng thái/capacity khi gia hạn phải khóa cả kỳ cũ và kỳ mới theo thứ tự MaKy.
-- Chi tiết thứ tự khóa, cách chống race condition và xử lý retry ở
-- database/transaction_contract.md.
