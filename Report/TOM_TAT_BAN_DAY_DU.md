# Tóm tắt bản báo cáo đầy đủ (gốc ⊕ bổ sung)

## Cách đọc tài liệu nộp

| File | Dùng để |
|---|---|
| `GD1_BaoCao_Chuan.pdf` | Nộp / in Giai đoạn 1 (phân tích nghiệp vụ + hệ thống) |
| `GD2_BaoCao_Chuan.pdf` | Nộp / in Giai đoạn 2 (thiết kế) |
| `GD1_BaoCao_Chuan.md` / `GD2_BaoCao_Chuan.md` | Source sửa tiếp, copy sang Word mẫu Moodle |
| `ui/index.html` | Wireframe giao diện (mở bằng trình duyệt) |
| `diagrams/` | Nguồn Mermaid + PNG sơ đồ |
| `archive/` | Bản PDF nhóm làm lúc đầu (đối chiếu) |

## Phần giữ từ bản gốc
- 5 UC nghiệp vụ: Lập phiếu ĐK, Thanh toán, Phát hành PDT, Gia hạn, Cấp chứng chỉ
- Đặc tả dòng cơ bản/thay thế thanh toán – gia hạn – cấp CC
- Activity 4 quy trình đề bài
- Object diagram kịch bản Nguyễn Văn A / GG English Center / gia hạn gãy tay / CC điểm 7.5
- ERD & class các thực thể lõi (KH, Người thi, ĐK, CTĐK, TT, Kỳ thi, PDT, GH, KQ, CC)

## Phần bổ sung sau khi chuẩn hóa
- Bìa, phân công, mục lục, giới thiệu bài toán, BR, đối chiếu đề
- Business worker/entity + bảng swimlane
- UC thiếu: nhập kết quả, hủy quá hạn 3 ngày, đăng ký lô, QL lịch/phòng, QL NV, tra cứu
- Sửa actor PDT = Time; sửa SUC lập phiếu bị copy-paste
- Đồng bộ ERD↔Class; thêm Phòng thi, Nhân viên
- Sequence 5 luồng + UI đủ MH-01…MH-09 + SQL đầy đủ

## Build lại PDF
```bash
python3 scripts/build_reports.py
```
