# Giai đoạn 3 — Cài đặt hệ thống và báo cáo tổng hợp đồ án

_Báo cáo cuối kỳ môn TH2012 — Phân tích thiết kế hệ thống thông tin — Nhóm 05 — Học kỳ 2, năm học 2024–2025_

## Tóm lược điều hành

Báo cáo tích hợp ba giai đoạn theo yêu cầu đồ án: (1) lập kế hoạch, phân tích nghiệp vụ và hệ thống; (2) thiết kế dữ liệu, kiến trúc, lớp, giao diện và tương tác; (3) cài đặt giao diện và tổng hợp kết quả. Toàn bộ baseline GĐ1 và GĐ2 được giữ ở các phần sau để GĐ3 có thể đọc độc lập.

Artefact cài đặt hiện có là ứng dụng web với service Python chạy cục bộ, gồm trang tổng quan và năm vùng nghiệp vụ. Vite 8.4 cung cấp dev server/build; container nhiều giai đoạn khai báo Node 26.14 cho build và Python 3.15.3 cho service. Năm tài khoản walkthrough chỉ chứa dữ liệu giả; service kiểm tra quyền đọc/ghi phía máy chủ, quản lý phiên và cho quản trị tạo/đổi/vô hiệu hóa tài khoản. Mật khẩu mới dùng PBKDF2-HMAC-SHA256 600.000 vòng với salt riêng; hash 310.000 vòng cũ được nâng cấp sau đăng nhập hợp lệ. Lớp `backend/domain_rules.py` kiểm tra đăng ký, giảm giá, sức chứa, xung đột lịch, thu/đối soát, gia hạn và phát hành phiếu; API cũng kiểm tra kết quả, chứng chỉ và giao nhận. Tạo đợt đăng ký và ghi nhận khoản thu đã chuyển sang command API riêng: máy chủ tự tính mã, lệ phí, hạn, trạng thái tiền và số dư; kiểm tra sức chứa/số phải thu trong giao dịch và chỉ ghi các bản ghi liên quan, có deduplicate retry theo mã yêu cầu/payload. Duyệt giảm giá, đối soát chuyển khoản và các luồng còn lại vẫn dùng API snapshot. Hồ sơ lưu ở các bảng SQLite riêng có khóa ngoại/ràng buộc; dữ liệu cũ đã migrate từ snapshot JSON. Chế độ production vẫn bị chặn vì PostgreSQL chưa kết nối, hai command mới chưa được replay end-to-end/tranh chấp đồng thời, API snapshot còn ở các luồng khác, Docker image chưa chạy trong môi trường rà soát và chưa có tích hợp thanh toán thật/email/chấm thi/bưu chính. Đây chưa phải bản triển khai production hay chứng nhận bảo mật.

| Giai đoạn SDLC | Đầu ra | Trạng thái |
|---|---|---|
| Lập kế hoạch và phân tích | Phạm vi, stakeholder, yêu cầu, BUC, activity, object view, system use case, đặc tả và truy vết. | Baseline ở Phần I; chính sách chưa xác nhận được giữ trong sổ quyết định. |
| Thiết kế | Mô hình dữ liệu/ERD, từ điển, ràng buộc, kiến trúc 3 tầng, class model, giao diện và sequence. | Baseline ở Phần II; DDL PostgreSQL là đề xuất và chưa kết nối prototype. |
| Cài đặt và bàn giao | Ứng dụng web, backend cục bộ, ánh xạ yêu cầu–màn hình, hướng dẫn chạy và tiêu chí nghiệm thu. | Đã có đăng nhập, RBAC phía máy chủ, quản trị tài khoản, domain guard và command API riêng cho tạo đợt đăng ký; các luồng khác vẫn qua snapshot API. Cần xác minh command mới end-to-end; chưa tích hợp dịch vụ ngoài/PostgreSQL và chưa nghiệm thu production. |

## Thông tin nhóm và phạm vi

| Mã nhóm | MSSV | Họ và tên | Vai trò |
|---|---:|---|---|
| Nhóm 05 | 22127107 | Nguyễn Thế Hiển | Nhóm trưởng |
| Nhóm 05 | 22127217 | Trần Xuân Kiên | Thành viên |
| Nhóm 05 | 22127355 | Nguyễn Trần Đại Quốc | Thành viên |
| Nhóm 05 | 22127356 | Trần Nguyễn Lộc Quý | Thành viên |
| Nhóm 05 | 20127293 | Quí Nguyễn Phước Định Quân | Thành viên |

Tên thành viên lấy từ báo cáo đã nộp. Bảng giao diện ở GĐ2 là phương án phân công dự kiến theo danh sách nhóm, chưa xác nhận tác giả thực tế. Trước khi nộp, nhóm cần thay/duyệt phương án này theo công việc đã thực hiện và đính kèm minh chứng riêng cho từng thành viên (màn hình/artefact, commit hoặc walkthrough cá nhân) để chứng minh yêu cầu “mỗi sinh viên cài đặt một giao diện”.


## Phần I — Giai đoạn 1: Phân tích nghiệp vụ và hệ thống

### Lập kế hoạch và xác định phạm vi

#### Mục tiêu

Đồ án mô hình hóa hệ thống nội bộ hỗ trợ Trung tâm tổ chức thi ACCI xử lý đăng ký chứng chỉ Anh ngữ và Tin học, lập lịch thi, thu phí, phát hành phiếu dự thi, gia hạn, tiếp nhận kết quả và giao chứng chỉ. Kết quả cần cho phép truy vết từ yêu cầu đề bài đến nghiệp vụ, chức năng hệ thống và tiêu chí nghiệm thu.

#### Phạm vi sản phẩm

| Trong phạm vi | Ngoài phạm vi của prototype hiện tại |
|---|---|
| Khách hàng cá nhân và đơn vị; nhiều thí sinh/lượt thi trong một đợt. | Cổng tự phục vụ có đăng nhập cho khách hàng. |
| Tiếp nhận lịch mong muốn, điều phối phòng và giám thị. | Tích hợp thật với ngân hàng, cổng thanh toán và đơn vị vận chuyển. |
| Hạn thanh toán, trợ giá, hủy quá hạn, phát hành phiếu và gia hạn. | Kết nối hệ thống chấm thi bên ngoài hoặc phát hành chứng chỉ số. |
| Nhập kết quả, cấp chứng chỉ và ghi nhận giao tại quầy/bưu điện. | Quản lý nhân sự, kế toán tổng hợp và báo cáo tài chính ngoài phạm vi đề bài. |

#### Bên liên quan và trách nhiệm

| Vai trò | Nhu cầu / trách nhiệm | Điểm cần xác nhận |
|---|---|---|
| Khách hàng cá nhân | Cung cấp dữ liệu người thi, chọn lịch, thanh toán và nhận chứng chỉ. | Cách xác thực người được ủy quyền nhận thay. |
| Khách hàng đơn vị | Gửi danh sách, đề xuất lịch, thanh toán theo đợt và nhận chứng chỉ qua bưu điện. | Định nghĩa ngưỡng tổ chức riêng và cách tính trợ giá. |
| Nhân viên tiếp nhận | Kiểm tra hồ sơ, lập đợt, nhận yêu cầu gia hạn và giao tại quầy. | Quyền sửa sau khi hồ sơ đã xác nhận. |
| Nhân viên điều phối | Xác nhận kỳ thi, phòng, sức chứa, thời gian và giám thị. | Quy tắc sĩ số tối thiểu, tỷ lệ giám thị và thời gian giữ chỗ. |
| Nhân viên kế toán | Đối soát giao dịch, phát hành biên nhận thu nội bộ, xử lý phí và ưu đãi. | Quy trình thanh toán một phần, tiền đến muộn và phê duyệt giảm giá; hóa đơn thuế chưa thuộc phạm vi đã xác nhận. |
| Nhân viên nhập liệu / đơn vị chấm thi | Nhận, đối chiếu và ghi kết quả/chứng chỉ. | Định dạng tệp kết quả, thang điểm và hồ sơ chứng chỉ. |
| Nhóm phát triển / giảng viên | Xem xét mô hình, tính nhất quán và tiêu chí chấm. | Phân công thành viên cần phản ánh đúng nhóm thực tế. |

#### Khả thi, ràng buộc và rủi ro

| Khía cạnh | Đánh giá hiện tại | Hành động quản lý |
|---|---|---|
| Nghiệp vụ | Quy trình có thể mô hình hóa bằng đăng ký theo đợt và các trạng thái nghiệp vụ. | Rà soát các nhánh thiếu dữ liệu, thanh toán muộn, đổi lịch và giao thất bại. |
| Kỹ thuật | Web client HTML/CSS/JavaScript thuần và backend Python/SQLite cục bộ; PostgreSQL được đề xuất làm CSDL đích. | Hồ sơ nghiệp vụ được lưu trong SQLite; `localStorage` chỉ giữ tùy chọn ngôn ngữ. Không dùng dữ liệu thật trên service mẫu. |
| Tiến độ | Đề bài phân bổ 3 tuần cho phân tích nghiệp vụ, 2 tuần cho phân tích hệ thống, 2 tuần cho thiết kế và thời gian đến vấn đáp cho cài đặt. | Khóa phạm vi theo mốc; ưu tiên các luồng có quy tắc thời hạn và trạng thái. |
| Chi phí | Không có số liệu hạ tầng, nhân công hoặc vận hành để lập dự toán đáng tin cậy. | Để ngoài định lượng; lập dự toán khi có yêu cầu triển khai thật. |
| Dữ liệu và riêng tư | Hồ sơ chứa thông tin liên hệ, định danh và kết quả thi. | Giới hạn quyền truy cập, che dữ liệu nhạy cảm, lưu dấu thay đổi và quy định thời hạn lưu. |

### Kế hoạch thực hiện và cổng chất lượng

Đồ án áp dụng SDLC theo giai đoạn có cổng rà soát, đồng thời cho phép quay lại cập nhật yêu cầu khi có quyết định mới. Mốc thời lượng dưới đây bám phân bổ trong đề bài; đây là kế hoạch theo đầu ra, không tự gán ngày lịch hay người phụ trách khi nhóm chưa xác nhận.

| Gói công việc | Thời lượng theo đề | Công việc và đầu ra | Điều kiện chuyển giai đoạn |
|---|---:|---|---|
| Lập kế hoạch và phân tích nghiệp vụ | 3 tuần | Chốt phạm vi; xác định stakeholder và quy tắc; mô hình BUC; đặc tả nghiệp vụ; activity/object diagram; lập sổ giả định và rủi ro. | Các quy trình chính có trigger, actor, điều kiện, luồng thay thế và hậu điều kiện; quy tắc chưa rõ được đưa vào decision log. |
| Phân tích hệ thống | 2 tuần | Xác định system boundary, actor, system use-case diagram; đặc tả SUC; yêu cầu chức năng/phi chức năng, tiêu chí chấp nhận và truy vết. | Mỗi BR/FR trọng yếu truy được đến BUC, SUC và AC; tách rõ lập đăng ký khỏi phát hành phiếu. |
| Thiết kế hệ thống | 2 tuần | ERD/CSDL quan hệ, từ điển và ràng buộc; lớp mức phân tích; kiến trúc; đặc tả giao diện; sequence diagram. | Mỗi thao tác trạng thái có dữ liệu, quyền, kiểm tra, transaction và nhánh lỗi tương ứng; rà soát nhất quán với baseline GĐ1. |
| Cài đặt, trình diễn và bàn giao | Từ sau thiết kế đến vấn đáp | Cài đặt giao diện theo yêu cầu cá nhân; nối các luồng trình diễn; lập hướng dẫn chạy; chuẩn bị walkthrough và báo cáo tổng hợp. | Mỗi thành viên trình bày được giao diện mình thực sự thực hiện; nhóm lưu minh chứng cá nhân và ghi rõ phần chưa triển khai/tích hợp. |

Quản lý thay đổi: ghi mã quyết định, nội dung trước/sau, căn cứ, người xác nhận và ngày hiệu lực; đánh giá ảnh hưởng đến BR/FR/AC, sơ đồ, schema, màn hình và hướng dẫn. Chỉ đưa phiên bản cập nhật vào baseline sau khi các artefact liên quan được đồng bộ. Cổng nghiệm thu trong đồ án xác nhận tính nhất quán của hồ sơ và khả năng walkthrough; không được hiểu là phê duyệt vận hành sản xuất.

| Rủi ro | Ảnh hưởng | Biện pháp |
|---|---|---|
| Cách hiểu chính sách giảm giá không thống nhất. | Tính sai số phải thu và gây tranh chấp số tiền. | Lưu chính sách dạng cấu hình, yêu cầu phê duyệt và ghi rõ giả định trong đặc tả. |
| Quá hạn thanh toán chạy đồng thời với giao dịch đến. | Hủy nhầm đợt đã trả tiền. | Khóa bản ghi, kiểm tra lại trạng thái trong transaction và làm job chạy lặp an toàn. |
| Sĩ số hoặc phòng bị tranh chấp. | Đăng ký vượt sức chứa hoặc phát hành phiếu sai địa điểm. | Kiểm tra chỗ dưới khóa và chỉ phát hành sau khi lịch/phòng được duyệt. |
| Gia hạn làm mất lịch sử phiếu cũ. | Không kiểm soát được giới hạn hai lần. | Tạo lịch sử phiếu thay thế liên kết cùng chi tiết đăng ký; không ghi đè chứng từ. |
| Kết quả sai người thi hoặc gửi nhầm chứng chỉ. | Sai lệch kết quả và rủi ro dữ liệu cá nhân. | Đối chiếu số báo danh, kỳ thi, người thi; áp dụng phân quyền và nhật ký. |
| Chậm xác nhận quy tắc nghiệp vụ. | Thiết kế và prototype phải sửa nhiều lần. | Lập sổ quyết định; thay đổi được duyệt phải cập nhật ma trận truy vết. |

#### Phương pháp phân tích và quản lý yêu cầu

Phân tích hiện tại dùng phương pháp rà soát tài liệu: đề bài, các bài nộp GĐ1/GĐ2 và yêu cầu môn học. Quy trình được phân rã theo sự kiện bắt đầu, tác nhân, dữ liệu đầu vào, điều kiện, luồng chính, ngoại lệ và hậu điều kiện. Use case và activity diagram mô tả hành vi; object/class diagrams mô tả khái niệm và dữ liệu; ma trận truy vết nối yêu cầu với hệ thống và thiết kế.

Chưa có biên bản phỏng vấn hoặc xác nhận của nhân sự ACCI. Vì vậy, các điểm chưa được nêu rõ trong đề được đánh dấu là giả định/đề xuất. Trước khi coi mô hình là đặc tả nghiệp vụ đã duyệt, cần walkthrough với đại diện tiếp nhận, điều phối, kế toán và nhập liệu; ghi quyết định, người duyệt và ngày hiệu lực.

| Loại yêu cầu | Mã | Nội dung tóm lược | Nguồn / truy vết |
|---|---|---|---|
| Chức năng | FR-01 | Quản lý khách hàng cá nhân/đơn vị, người thi, nhiều lượt thi và một đợt đăng ký. | BR-01, BR-02; BUC-01; SUC-01 |
| Chức năng | FR-02 | Kiểm tra sĩ số, lịch, phòng và giám thị trước khi xác nhận lịch đơn vị. | BR-03; BUC-03; SUC-04 |
| Chức năng | FR-03 | Ghi nhận/đối soát thanh toán theo đợt, phê duyệt ưu đãi, phát hành biên nhận thu nội bộ và hủy quá hạn. Hóa đơn thuế chưa thuộc phạm vi đã xác nhận. | BR-04, BR-05, BR-06; BUC-02; SUC-02, SUC-03 |
| Chức năng | FR-04 | Phát hành phiếu dự thi theo mốc quy định, ghi số báo danh và trạng thái thông báo. | BR-07; BUC-03; SUC-05 |
| Chức năng | FR-05 | Xử lý gia hạn theo thời hạn, số lần, minh chứng và phí. | BR-08, BR-09; BUC-04; SUC-06 |
| Chức năng | FR-06 | Đối chiếu kết quả; ghi nhận mã/ngày cấp chứng chỉ do đơn vị chấm gửi về và liên kết đúng lượt thi. | BR-10; BUC-05; SUC-07 |
| Chức năng | FR-07 | Giao chứng chỉ theo loại khách hàng, ghi nhận người nhận/địa chỉ/vận đơn. | BR-11, BR-12; BUC-06; SUC-08 |
| Phi chức năng | NFR-01 | Phân quyền tối thiểu theo vai trò; thao tác nhạy cảm có nhật ký kiểm toán. | Đề xuất kiểm soát thiết kế; cần chủ hệ thống duyệt. |
| Phi chức năng | NFR-02 | Ràng buộc toàn vẹn, thao tác cập nhật nhiều bảng nguyên tử và chạy lại tác vụ an toàn. | Ràng buộc dữ liệu và use case ngoại lệ. |
| Phi chức năng | NFR-03 | Giao diện có nhãn trường, thông báo lỗi, thao tác bàn phím và trạng thái không chỉ dựa vào màu. | Nguyên tắc usability/accessibility áp dụng cho prototype. |
| Phi chức năng | NFR-04 | Mục tiêu hiệu năng, tính sẵn sàng, RTO/RPO và thời hạn lưu chưa được cung cấp. | Phải đo và thống nhất trước triển khai sản xuất; không tự đặt ngưỡng. |



### Quy tắc và giả định nghiệp vụ

#### Căn cứ và ký hiệu

- `BR-nn`: yêu cầu/quy tắc nghiệp vụ truy vết từ đề bài và README của project.
- `BUC-nn`: use case nghiệp vụ.
- `SUC-nn`: use case hệ thống được tin học hóa.
- `UI-nn`: màn hình prototype và phần cài đặt minh họa.
- Từ “đợt đăng ký” chỉ một hồ sơ thu phí chung; từ “đăng ký thi” chỉ hồ sơ của một thí sinh trong đợt; “chi tiết đăng ký” chỉ một lượt thi cụ thể của thí sinh.

### Yêu cầu và quy tắc nghiệp vụ

| Mã | Quy tắc / yêu cầu | Cách xử lý trong thiết kế |
|---|---|---|
| BR-01 | Trung tâm nhận khách hàng tự do và khách hàng đơn vị. | `KhachHang.LoaiKH`; thông tin một hoặc nhiều thí sinh được quản lý riêng. |
| BR-02 | Một khách hàng có thể đăng ký nhiều thí sinh, nhiều lịch hoặc loại đánh giá. | `DotDangKy` gom hồ sơ; `DangKyThi` tách theo thí sinh; `ChiTietDangKy` tách theo lượt thi. |
| BR-03 | Lịch đơn vị phải phù hợp sĩ số, phòng và giám thị. | Điều phối xác nhận lịch; kiểm tra sức chứa và phân công trước khi duyệt. |
| BR-04 | Khách hàng thanh toán theo phiếu đăng ký; đơn vị có thể chuyển khoản. | Giao dịch nhắm đến một đợt đăng ký; cho phép nhiều lần đối soát, lưu cả lần thất bại. |
| BR-05 | Hạn thanh toán tối đa ba ngày; quá hạn thì hủy phiếu. | Lưu `HanThanhToan`; tác vụ tự động hủy đợt chưa thanh toán và trả chỗ. Giả định tạm dùng 72 giờ từ lúc xác nhận. |
| BR-06 | Đơn vị có trên 20 thí sinh được hưởng trợ giá; đề ghi “10%, tối đa 15%”. | Đếm thí sinh duy nhất trong đợt; đề xuất 10% mặc định, 15% là trần. Phần trên 10% cần người có thẩm quyền duyệt. |
| BR-07 | Phiếu dự thi được phát hành trước kỳ thi hai tuần. | Tác vụ phát hành tại mốc cấu hình T−14 ngày; chỉ lấy lượt đã thanh toán, chưa hủy, chưa có phiếu còn hiệu lực. |
| BR-08 | Đề giới hạn gia hạn tối đa hai lần trên phiếu dự thi; yêu cầu trước giờ thi ít nhất 24 giờ. | Tạm đếm hai lần trên toàn bộ lượt thi/chuỗi phiếu thay thế để tránh đặt lại hạn mức; kiểm tra giờ bắt đầu thực tế. Cần xác nhận cách hiểu “trên phiếu” ở bảng giả định. |
| BR-09 | Gia hạn đặc biệt cần minh chứng; gia hạn không thuộc trường hợp đặc biệt phải thu phí. | Tiếp nhận kiểm tra minh chứng/lịch; kế toán ghi nhận yêu cầu. Mô hình không thu phí cho trường hợp đặc biệt có minh chứng theo cách đọc hai nhánh trong đề; mức phí thường chưa được nêu. |
| BR-10 | Sau kỳ thi, trung tâm nhận kết quả và chứng chỉ từ đơn vị chấm, nhập thông tin để tiếp nhận tra cứu. | Kết quả và mã/ngày cấp chứng chỉ được liên kết cùng lượt thi. Cổng đạt là quy tắc cấu hình tạm của prototype vì đề không nêu ngưỡng hay điều kiện cấp; không tự sinh mã chứng chỉ thay đơn vị chấm. |
| BR-11 | Khách cá nhân nhận chứng chỉ tại trung tâm; khách đơn vị nhận qua bưu điện theo địa chỉ đăng ký ban đầu. | Tách kết quả/cấp chứng chỉ khỏi giao nhận; lưu snapshot địa chỉ và lịch sử bưu gửi. |
| BR-12 | Nhân viên cần biết trạng thái gửi email, giao chứng chỉ và xử lý ngoại lệ. | Lưu trạng thái thông báo, giao nhận, người thao tác, dấu thời gian và mã vận đơn. |

**Quy tắc tính giảm giá được đề xuất để mô hình hóa:** nếu khách hàng là đơn vị và có hơn 20 người thi duy nhất trong một đợt, áp dụng 10% trên phí thi đủ điều kiện. Tỷ lệ cao hơn 10% đến tối đa 15% chỉ được ghi nhận sau khi người có thẩm quyền phê duyệt và nhập lý do. Hệ thống không tự tăng mức giảm lên 15%. Nhóm cần xin xác nhận “tối đa 15%” là mức trần hay mức giảm cố định, và tập phí nào được giảm.

#### Các giả định cần xác nhận

| Vấn đề | Giả định dùng trong báo cáo/prototype | Cần hỏi giảng viên/trung tâm |
|---|---|---|
| “Trong 3 ngày” | Tạm tính 72 giờ từ thời điểm phiếu/đợt được xác nhận. | Là 72 giờ liên tục hay hết ngày thứ ba theo lịch? Múi giờ nào? |
| Ngưỡng giảm giá | Đếm `MaNT` duy nhất trong một `DotDangKy`; điều kiện là `> 20`. | Có tính theo người hay theo lượt thi? Có mức khác cho trường hợp 20? |
| 10% / trần 15% | 10% mặc định; mức >10% cần duyệt; 15% là trần. | Ai được duyệt? Giảm trên toàn bộ phí hay một phần? |
| Mốc phát hành phiếu dự thi | Job tại T−14 ngày; hồ sơ thanh toán sau mốc được đưa vào hàng đợi xử lý ngoại lệ. | Có cho phát hành ngay sau thanh toán nếu đăng ký muộn không? |
| Giới hạn gia hạn | Tạm đếm tối đa hai lần đã ghi nhận trên một `ChiTietDangKy` và toàn bộ chuỗi phiếu thay thế; yêu cầu bị từ chối trước khi kế toán ghi nhận không tính. | Cụm “trên 1 phiếu dự thi” có nghĩa là hai lần cho cả lượt thi/chuỗi phiếu hay hai lần trên từng phiếu thay thế? Nếu mỗi phiếu, hạn mức tổng có thể lớn hơn hai. |
| Gia hạn đặc biệt | Mô hình hóa không thu phí khi có minh chứng, vì đề chỉ yêu cầu thu phí với trường hợp không đặc biệt. | Chốt loại giấy tờ và tiêu chí để tiếp nhận công nhận trường hợp đặc biệt. |
| Lịch đơn vị | Ngưỡng tối thiểu, sức chứa phòng và số giám thị là tham số cấu hình. | Chốt ngưỡng số lượng và tỷ lệ giám thị/phòng. |
| Kết quả và chứng chỉ | Ngưỡng đạt là tham số demo; trung tâm ghi lại mã chứng chỉ được đơn vị chấm gửi về thay vì tự cấp số. | Chốt thang điểm, điều kiện bàn giao, trường dữ liệu chứng chỉ và thời gian thông báo/nhận. |
| Phí gia hạn thường | Không gán số tiền mẫu; cấu hình theo chính sách có hiệu lực. | Mức phí, cách hoàn phí nếu đổi lịch thất bại. |

### Phân tích nghiệp vụ

#### Tác nhân và thực thể nghiệp vụ

| Loại | Thành phần | Trách nhiệm / dữ liệu |
|---|---|---|
| Business worker | Nhân viên tiếp nhận | Tiếp nhận thông tin, kiểm tra hồ sơ, lập đợt đăng ký, nhận yêu cầu gia hạn, giao chứng chỉ tại quầy. |
| Business worker | Nhân viên điều phối | Xác nhận kỳ thi, phòng, sức chứa và giám thị; xếp lịch cho đơn vị; xử lý danh sách ngoại lệ. |
| Business worker | Nhân viên kế toán | Đối soát thanh toán, áp dụng/duyệt trợ giá, thu phí gia hạn và lập biên nhận. |
| Business worker | Nhân viên nhập liệu | Đối chiếu và nhập kết quả; xác nhận điều kiện cấp chứng chỉ. |
| External business actor | Đơn vị chấm thi | Gửi kết quả và hồ sơ chứng chỉ đến trung tâm; nằm ngoài tổ chức ACCI. |
| External business actor | Khách hàng cá nhân/đơn vị | Cung cấp danh sách, chọn lịch, thanh toán, yêu cầu gia hạn, nhận kết quả/chứng chỉ; nằm ngoài tổ chức ACCI. |
| Business entity | Khách hàng / người thi | Thông tin liên hệ khách hàng và định danh từng người dự thi. |
| Business entity | Đợt đăng ký / đăng ký thi / chi tiết đăng ký | Gom phí theo hồ sơ, liên kết người thi và từng lịch/loại thi. |
| Business entity | Kỳ thi / phòng / phân công giám thị | Lịch thi cụ thể, địa điểm, sức chứa và nhân sự coi thi. |
| Business entity | Thanh toán / biên nhận thu / phiếu dự thi / gia hạn | Giao dịch và biên nhận thu nội bộ, giấy báo dự thi và lịch sử đổi lịch; không mặc định biên nhận là hóa đơn thuế. |
| Business entity | Kết quả / chứng chỉ / giao nhận | Điểm, trạng thái đạt, số chứng chỉ, người nhận và vận chuyển. |

#### Sơ đồ use case nghiệp vụ

![Use Cases Nghiệp Vụ ACCI](diagrams/vi/GD1-01.svg)

#### BUC-01 Lập đợt đăng ký thi

**Mục tiêu:** ghi nhận một yêu cầu có thể chứa nhiều thí sinh và nhiều lượt thi, đồng thời xác định lịch, địa điểm và số tiền dự kiến.

| Thuộc tính | Nội dung |
|---|---|
| Tác nhân chính | Khách hàng; nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Điều phối viên đối với lịch thi của đơn vị |
| Kích hoạt | Khách tự do đến trung tâm hoặc đơn vị gửi danh sách qua email. |
| Tiền điều kiện | Có thông tin liên hệ; danh sách thí sinh và loại đánh giá được cung cấp ở mức đủ để kiểm tra. |
| Hậu điều kiện thành công | Tạo `DotDangKy`, các `DangKyThi` và `ChiTietDangKy`; lưu lịch, địa chỉ nhận chứng chỉ, phí và hạn thanh toán. |

**Luồng chính**

1. Khách hàng cung cấp thông tin liên hệ, loại khách, người thi, loại đánh giá và lịch mong muốn.
2. Nhân viên tiếp nhận kiểm tra trường bắt buộc, thông tin liên hệ và định danh thí sinh.
3. Với khách tự do, nhân viên đưa các kỳ thi còn chỗ để khách chọn.
4. Với khách đơn vị, điều phối viên kiểm tra ngưỡng sĩ số, khả năng bố trí kỳ thi, phòng và giám thị.
5. Khách hàng xác nhận danh sách, loại đánh giá và lịch phù hợp.
6. Nhân viên lập một đợt đăng ký; hệ thống tạo một đăng ký cho mỗi người thi và một chi tiết cho mỗi lượt thi.
7. Hệ thống kiểm tra chỗ còn lại, ngăn trùng thí sinh–kỳ thi trong cùng đợt và tính tổng phí dự kiến.
8. Hệ thống ghi snapshot địa chỉ nhận chứng chỉ, thời điểm xác nhận, hạn thanh toán và trạng thái `CHO_THANH_TOAN`.
9. Nhân viên in/gửi phiếu đăng ký và hướng dẫn thanh toán.

**Luồng thay thế / ngoại lệ**

- A1 — Thiếu hoặc sai thông tin: nhân viên yêu cầu bổ sung; chưa chốt đợt và chưa bắt đầu hạn thanh toán.
- A2 — Lịch cá nhân hết chỗ: đưa lịch còn chỗ khác; khách chọn lại hoặc kết thúc chưa đăng ký.
- A3 — Đơn vị chưa đủ điều kiện tổ chức riêng: đề xuất lịch thi ghép/lịch khác; chỉ giữ trạng thái nháp/chờ điều phối.
- A4 — Trùng người thi và kỳ thi trong cùng đợt: thông báo dòng bị trùng, yêu cầu sửa danh sách.
- A5 — Chỗ cuối bị nhân viên khác giữ trong lúc nhập hồ sơ: khóa và kiểm tra lại sức chứa khi xác nhận; không tạo hồ sơ vượt sức chứa.

#### BUC-02 Thanh toán đợt đăng ký

**Mục tiêu:** thu đủ phí cho một đợt, áp dụng đúng trợ giá và lưu vết đối soát.

| Thuộc tính | Nội dung |
|---|---|
| Tác nhân chính | Nhân viên kế toán |
| Tác nhân hỗ trợ | Khách hàng |
| Kích hoạt | Khách hàng thanh toán hoặc kế toán đối soát chứng từ chuyển khoản. |
| Tiền điều kiện | Đợt đang chờ thanh toán và còn hạn; số tiền còn phải thu lớn hơn 0. |
| Hậu điều kiện thành công | Giao dịch được lưu; khi số tiền thanh toán hợp lệ đủ tổng phải thu, đợt chuyển `DA_THANH_TOAN`. |

**Luồng chính**

1. Kế toán tra cứu đợt và kiểm tra trạng thái, số thí sinh duy nhất, số lượt thi, tổng phí, giảm giá và số còn phải trả.
2. Hệ thống tính mức giảm theo loại khách và số thí sinh; mức >10% yêu cầu người có quyền duyệt cùng lý do.
3. Khách thanh toán tiền mặt; khách đơn vị có thể thanh toán chuyển khoản.
4. Kế toán kiểm tra số tiền, mã giao dịch và thông tin người chuyển.
5. Hệ thống ghi từng lần thanh toán, kể cả thất bại, cùng phương thức, thời điểm, số tiền và người xác nhận.
6. Với mỗi khoản thu thành công, hệ thống tạo một biên nhận nội bộ; chỉ khi tổng thu thành công đủ tổng phải trả mới đánh dấu đợt đã thanh toán. Sau đó gửi thông báo.

**Luồng thay thế / ngoại lệ**

- A1 — Đợt quá hạn hoặc đã hủy: không gắn khoản thu mới vào đợt cũ; hướng dẫn lập hồ sơ mới và xử lý khoản tiền đến muộn theo quy trình kế toán.
- A2 — Chuyển khoản sai số tiền/mã tham chiếu: lưu trạng thái chờ đối soát; chưa xác nhận thanh toán.
- A3 — Thanh toán một phần: ghi nhận số đã thu và số còn nợ; đợt vẫn chờ thanh toán trong hạn.
- A4 — Mức giảm vượt trần 15%: từ chối lưu; yêu cầu chỉnh lại.
- A5 — Không thanh toán đến hạn: tác vụ tự động chuyển đợt sang `DA_HUY`, hủy các lượt còn hiệu lực và trả chỗ; giữ nguyên lịch sử giao dịch.

#### BUC-03 Xếp lịch, phát hành và gửi phiếu dự thi

**Mục tiêu:** bố trí đủ chỗ/phòng/giám thị, sau đó cấp thông tin dự thi chính xác cho từng lượt đã thanh toán.

| Thuộc tính | Nội dung |
|---|---|
| Tác nhân chính | Nhân viên điều phối |
| Tác nhân hỗ trợ | Khách hàng |
| Kích hoạt | Yêu cầu lịch đơn vị được xác nhận hoặc đến mốc phát hành T−14 ngày. |
| Tiền điều kiện | Kỳ thi có ngày, giờ và loại đánh giá; sức chứa, phòng và giám thị không xung đột. |
| Hậu điều kiện thành công | Phiếu dự thi gắn từng chi tiết đăng ký; lưu số báo danh, phòng, thời gian và trạng thái gửi email. |

**Luồng chính**

1. Điều phối viên chọn kỳ thi và xem sĩ số đăng ký, phòng, sức chứa và phân công giám thị.
2. Hệ thống cảnh báo trùng phòng/giám thị, quá sức chứa hoặc thiếu người coi thi.
3. Điều phối viên xác nhận phương án xếp lịch/phòng cho đơn vị và khách hàng.
4. Tại mốc T−14 ngày, hệ thống lấy các chi tiết đã thanh toán, chưa hủy và chưa có phiếu còn hiệu lực.
5. Hệ thống gán số báo danh duy nhất và tạo phiếu dự thi chứa tên thí sinh, loại đánh giá, ngày giờ, phòng và địa điểm.
6. Hệ thống gửi email; lưu thời điểm, địa chỉ nhận, mã phiếu và trạng thái gửi.
7. Nhân viên xử lý danh sách ngoại lệ và xác nhận hoàn tất đợt phát hành.

**Luồng thay thế / ngoại lệ**

- A1 — Thiếu thanh toán hoặc đã hủy: bỏ qua, ghi lý do; không tạo phiếu.
- A2 — Thiếu phòng/sức chứa/giám thị: đưa kỳ thi vào danh sách chờ xử lý; không phát phiếu với địa điểm chưa được xác nhận.
- A3 — Email lỗi: giữ phiếu ở trạng thái đã tạo/chưa gửi; cho phép gửi lại mà không nhân đôi phiếu.
- A4 — Chưa có địa chỉ email hợp lệ: hiển thị tác vụ cần liên hệ khách; lưu phiếu nhưng chưa đánh dấu đã thông báo.
- A5 — Hồ sơ được thanh toán sau T−14: đưa vào hàng đợi phát hành muộn, yêu cầu điều phối xác nhận phương án theo chính sách đã chốt.

#### BUC-04 Gia hạn lịch thi

**Mục tiêu:** cho phép đổi kỳ thi đúng điều kiện, ghi nhận minh chứng/phí và phát hành phiếu mới sau khi yêu cầu được duyệt.

| Thuộc tính | Nội dung |
|---|---|
| Tác nhân chính | Khách hàng; nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Kế toán |
| Kích hoạt | Khách hàng cung cấp mã phiếu dự thi, lý do và lịch mong muốn. |
| Tiền điều kiện | Phiếu đang hiệu lực; yêu cầu đến trước giờ thi ít nhất 24 giờ; lượt thi chưa đủ hai lần gia hạn đã duyệt. |
| Hậu điều kiện thành công | Lưu người tiếp nhận, người kế toán, quyết định và lịch sử phiếu. Chỉ sau khi kế toán ghi nhận và khoản phí bắt buộc đã hoàn tất thì phiếu cũ hết hiệu lực, lượt thi chuyển sang kỳ mới và phiếu thay thế được xếp hàng phát hành. |

**Luồng chính**

1. Nhân viên tra cứu phiếu dự thi, xác minh người thi và kỳ thi hiện tại.
2. Hệ thống kiểm tra hiệu lực phiếu, mốc 24 giờ và số lần gia hạn đã duyệt.
3. Khách hàng nêu lý do, chọn lịch mới; trường hợp đặc biệt gửi giấy tờ minh chứng.
4. Nhân viên tiếp nhận chọn một lịch đã xác nhận còn chỗ; điều phối duy trì lịch, phòng và sức chứa đã xác nhận.
5. Tiếp nhận kiểm tra minh chứng khi cần, ghi nhận yêu cầu và chuyển cho kế toán.
6. Kế toán ghi nhận gia hạn và thu/ghi nhận khoản phí nếu chính sách áp dụng.
7. Hệ thống lưu lịch sử, người tiếp nhận, người ghi nhận kế toán và trạng thái; chỉ sau khi ghi nhận và hoàn tất khoản phí phải thu mới thay phiếu cũ và xếp hàng cấp phiếu mới.

**Luồng thay thế / ngoại lệ**

- A1 — Yêu cầu dưới 24 giờ, phiếu không hiệu lực hoặc đã đủ hai lần: từ chối và nêu rõ điều kiện chưa đạt.
- A2 — Minh chứng thiếu/không hợp lệ: yêu cầu bổ sung hoặc chuyển sang quy trình thường nếu khách hàng đồng ý.
- A3 — Không có lịch phù hợp: chưa đổi lịch; khách chọn lịch khác hoặc đóng yêu cầu.
- A4 — Phí chưa thanh toán/đối soát thất bại: yêu cầu ở trạng thái chờ; phiếu hiện tại chưa bị thay.
- A5 — Hồ sơ không hợp lệ hoặc kế toán không thể ghi nhận: lưu lý do và thời điểm; không thay phiếu cũ, không tăng số lần gia hạn đã ghi nhận.

#### BUC-05 Tiếp nhận kết quả và chứng chỉ

**Mục tiêu:** đối chiếu kết quả và thông tin chứng chỉ do đơn vị chấm gửi về, liên kết đúng người/lượt thi để tra cứu và bàn giao.

| Thuộc tính | Nội dung |
|---|---|
| Tác nhân chính | Đơn vị chấm thi; nhân viên nhập liệu |
| Tác nhân hỗ trợ | Nhân viên tiếp nhận |
| Kích hoạt | Trung tâm nhận bảng điểm/kết quả và thông tin chứng chỉ từ đơn vị chấm. |
| Tiền điều kiện | Có kỳ thi và danh sách dự thi; tệp/nguồn kết quả được nhận diện. |
| Hậu điều kiện thành công | Kết quả được liên kết với chi tiết đăng ký; mã và ngày cấp trên chứng chỉ do đơn vị chấm gửi được lưu thành bản ghi chờ giao khi thỏa điều kiện cấu hình. |

**Luồng chính**

1. Đơn vị chấm gửi kết quả và hồ sơ/chứng chỉ về trung tâm.
2. Nhân viên nhập liệu đối chiếu số báo danh, người thi, kỳ thi và loại đánh giá.
3. Hệ thống kiểm tra dữ liệu trùng, điểm hợp lệ và chi tiết đăng ký tương ứng.
4. Nhân viên xác nhận điểm, xếp loại, ngày nhận kết quả và trạng thái đạt theo quy tắc của loại chứng chỉ.
5. Hệ thống lưu kết quả; nếu quy tắc cấu hình cho phép bàn giao và hồ sơ đã đối chiếu, nhân viên nhập liệu ghi lại mã/ngày cấp trên chứng chỉ thực nhận từ đơn vị chấm. Hệ thống không tự sinh số chứng chỉ bên ngoài.
6. Hệ thống gửi email thông báo kết quả và trạng thái chứng chỉ; lưu kết quả gửi.

**Luồng thay thế / ngoại lệ**

- A1 — Không khớp số báo danh/người thi: không ghi đè; chuyển danh sách đối chiếu.
- A2 — Tệp lặp hoặc kết quả đã nhập: cảnh báo bản ghi trùng; nhân viên phải chọn cập nhật có nhật ký hoặc bỏ qua.
- A3 — Điểm ngoài miền hoặc thiếu trường bắt buộc: từ chối xác nhận cho đến khi đơn vị chấm bổ sung.
- A4 — Không đạt theo ngưỡng cấu hình: lưu kết quả; chưa cho ghi nhận/bàn giao chứng chỉ theo quy tắc demo đang áp dụng.
- A5 — Kết quả đạt nhưng hồ sơ hoặc chứng chỉ chưa nhận đủ: lưu trạng thái chờ; chỉ tạo bản ghi chứng chỉ sau khi đối chiếu mã/ngày cấp từ đơn vị chấm, không tự cấp mã.

#### BUC-06 Giao chứng chỉ

**Mục tiêu:** giao đúng chứng chỉ cho đúng người nhận và lưu bằng chứng giao nhận.

| Thuộc tính | Nội dung |
|---|---|
| Tác nhân chính | Nhân viên tiếp nhận; khách hàng |
| Tác nhân hỗ trợ | Đơn vị vận chuyển |
| Kích hoạt | Chứng chỉ đã sẵn sàng để giao. |
| Tiền điều kiện | Chứng chỉ tồn tại, chưa giao, người nhận/địa chỉ được xác thực. |
| Hậu điều kiện thành công | Lưu kênh giao, người nhận, thời gian, mã vận đơn và trạng thái. |

**Luồng chính**

1. Nhân viên tra cứu chứng chỉ theo số chứng chỉ, mã phiếu hoặc người thi.
2. Hệ thống xác nhận chứng chỉ đã sẵn sàng và chưa được giao.
3. Với khách cá nhân, nhân viên xác thực người nhận/ủy quyền, giao trực tiếp và ghi nhận xác nhận.
4. Với khách đơn vị, nhân viên lấy địa chỉ snapshot của đợt đăng ký, đóng gói, nhập đơn vị vận chuyển và mã vận đơn.
5. Hệ thống lưu giao dịch giao nhận và gửi thông báo cho khách hàng.
6. Khi nhận được xác nhận giao thành công, nhân viên cập nhật trạng thái cuối.

**Luồng thay thế / ngoại lệ**

- A1 — Chứng chỉ chưa sẵn sàng: hiển thị trạng thái và không cho xác nhận giao.
- A2 — Người nhận không đúng/thiếu giấy ủy quyền: từ chối giao; lưu lần yêu cầu.
- A3 — Thiếu địa chỉ snapshot hoặc mã vận đơn: không đánh dấu đã gửi; yêu cầu bổ sung.
- A4 — Bưu gửi thất lạc/hoàn trả: giữ lịch sử, chuyển trạng thái ngoại lệ và tạo lần xử lý mới.

#### Activity diagram nghiệp vụ

##### Lập đợt đăng ký

![Activity Lập Đợt Đăng Ký](diagrams/vi/GD1-02.svg)

##### Thanh toán và tự động hủy quá hạn

![Activity Thanh Toán Và Hết Hạn](diagrams/vi/GD1-03.svg)

##### Phát hành phiếu dự thi

![Activity Phát Hành Phiếu Dự Thi](diagrams/vi/GD1-04.svg)

##### Gia hạn lịch thi

![Activity Gia Hạn Lịch Thi](diagrams/vi/GD1-05.svg)

##### Nhập kết quả và cấp chứng chỉ

![Activity Nhận Kết Quả Và Ghi Nhận Chứng Chỉ Thực Nhận](diagrams/vi/GD1-06.svg)

##### Giao chứng chỉ

![Activity Giao Chứng Chỉ](diagrams/vi/GD1-07.svg)

#### Đối tượng nghiệp vụ và lớp mức phân tích

Các lớp dưới đây mô tả khái niệm nghiệp vụ độc lập với giao diện, cơ sở dữ liệu và ngôn ngữ lập trình. `DotDangKy` giữ dữ liệu chung của khoản phí/địa chỉ nhận; `DangKyThi` là quan hệ giữa một đợt và một thí sinh; `ChiTietDangKy` phân biệt mỗi kỳ thi cụ thể.

**Object diagram tại một thời điểm:** đợt `DOT-0142` của một khách hàng đơn vị có một thí sinh mẫu, một lượt thi đã thanh toán, một phiếu dự thi đã phát hành và một giao dịch. Đây là snapshot minh họa; mỗi hình chữ nhật biểu diễn một đối tượng cụ thể thay vì một lớp tổng quát.

![Object Diagram Một Đợt Đã Thanh Toán](diagrams/vi/GD1-08.svg)

![Lớp Phân Tích Nghiệp Vụ ACCI](diagrams/vi/GD1-09.svg)

### Phân tích hệ thống

#### Ranh giới, tác nhân và use case hệ thống

Ứng dụng ACCI là hệ thống nội bộ. `Khách hàng` là tác nhân nghiệp vụ, không phải tác nhân trực tiếp của hệ thống trong bản hiện tại vì đề chỉ nói khách gửi thông tin trực tiếp hoặc email, chưa mô tả tài khoản/cổng khách hàng. Các tác nhân trực tiếp: nhân viên tiếp nhận, kế toán, điều phối, nhập liệu; hệ thống email và bộ lập lịch là tác nhân ngoài khi gửi thư/chạy định kỳ.

![Use Cases Hệ Thống ACCI](diagrams/vi/GD1-10.svg)

`SUC-01` là lập đợt/chi tiết đăng ký và đặt hạn thanh toán. `SUC-05` là phát hành phiếu dự thi tại T−14; hai chức năng có mục tiêu, điều kiện và thời điểm kích hoạt riêng. Không dùng luồng phát hành phiếu dự thi để thay cho lập phiếu đăng ký.

#### Đặc tả use case hệ thống

##### SUC-01 Lập đợt đăng ký

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Điều phối viên; khách hàng là nguồn dữ liệu |
| Sự kiện kích hoạt | Nhân viên chọn chức năng tạo đợt đăng ký. |
| Tiền điều kiện | Nhân viên đã đăng nhập và có quyền tiếp nhận; có dữ liệu khách/thí sinh. |
| Hậu điều kiện | Đợt, đăng ký, chi tiết đăng ký và hạn thanh toán được lưu hoặc hồ sơ được giữ ở nháp. |

**Luồng chính**

1. Nhân viên chọn loại khách hàng và tra cứu hoặc tạo hồ sơ khách.
2. Hệ thống kiểm tra trường bắt buộc, định dạng email/điện thoại và hồ sơ trùng.
3. Nhân viên nhập danh sách thí sinh, loại đánh giá và kỳ thi mong muốn.
4. Với khách tự do, hệ thống hiển thị kỳ thi còn chỗ; nhân viên ghi nhận lựa chọn.
5. Với khách đơn vị, hệ thống tạo yêu cầu điều phối; điều phối xác nhận ngưỡng, phòng, giám thị và lịch.
6. Hệ thống kiểm tra sức chứa trong giao dịch và ngăn trùng `MaNT`–`MaKy` trong cùng đợt.
7. Hệ thống tạo `DotDangKy`, từng `DangKyThi` và `ChiTietDangKy` tương ứng.
8. Hệ thống tính phí dự kiến, lưu snapshot địa chỉ nhận chứng chỉ, `HanThanhToan` và trạng thái `CHO_THANH_TOAN`.
9. Nhân viên xem lại, xác nhận, in hoặc gửi phiếu đăng ký.

**Luồng phụ/ngoại lệ:** Thiếu dữ liệu thì báo trường cần sửa; lịch hết chỗ thì không tạo chi tiết; điều phối chưa duyệt thì giữ nháp/chờ xử lý và chưa phát hành hạn thanh toán; phát hiện trùng thí sinh–kỳ thi thì dừng xác nhận; lỗi lưu một phần thì rollback toàn bộ đợt để không để lại dữ liệu mồ côi.

##### SUC-02 Ghi nhận thanh toán

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên kế toán |
| Tác nhân hỗ trợ | Dịch vụ email |
| Kích hoạt | Kế toán chọn đợt đang chờ thu tiền. |
| Tiền điều kiện | Đợt chưa hủy, chưa quá hạn và còn số dư. |
| Hậu điều kiện | Lưu giao dịch; chỉ đánh dấu đã thanh toán khi tổng tiền thành công đủ số phải thu. |

**Luồng chính**

1. Kế toán tra cứu mã đợt; hệ thống hiển thị khách, người thi, số lượt, hạn, tổng trước giảm, mức giảm, đã trả và còn nợ.
2. Hệ thống đếm số `MaNT` duy nhất trong đợt; đơn vị có trên 20 người được đề xuất tỷ lệ mặc định 10%.
3. Nếu tỷ lệ xin áp dụng lớn hơn 10% hoặc vượt quyền hiện tại, hệ thống yêu cầu phê duyệt và lý do; từ chối nếu lớn hơn 15%.
4. Kế toán chọn tiền mặt hoặc xác nhận mã chuyển khoản đối với khách đơn vị.
5. Hệ thống kiểm tra số tiền, thời hạn, mã giao dịch và không vượt quá số dư theo chính sách.
6. Hệ thống tạo dòng `ThanhToan` riêng cho từng lần thử; trạng thái thất bại/chờ đối soát không bị ghi đè.
7. Mỗi khoản thu thành công tạo một biên nhận nội bộ. Khi tổng thu thành công đủ số phải thu, hệ thống cập nhật đợt thành `DA_THANH_TOAN` và gửi email.

**Luồng phụ/ngoại lệ:** Sai mã hoặc thiếu tiền thì giữ trạng thái chờ đối soát; thanh toán một phần thì cập nhật số còn nợ; đợt hết hạn/hủy thì từ chối gắn giao dịch; dịch vụ email lỗi thì giữ biên nhận và cho phép gửi lại.

##### SUC-03 Tự động hủy đợt quá hạn

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Tác vụ định kỳ |
| Tác nhân hỗ trợ | Nhân viên tiếp nhận/kế toán nhận danh sách hủy |
| Kích hoạt | Job chạy định kỳ và tìm `HanThanhToan < thời điểm hiện tại`. |
| Tiền điều kiện | Có đợt `CHO_THANH_TOAN` đến hạn hoặc quá hạn. |
| Hậu điều kiện | Đợt được đánh dấu hủy; chi tiết chưa thi được hủy và chỗ được trả lại; lịch sử giữ nguyên. |

**Luồng chính:** tìm đợt chờ thanh toán quá hạn → khóa bản ghi để tránh tranh chấp → kiểm tra lại trạng thái/số tiền đã thu → nếu chưa đủ tiền thì hủy đợt và các chi tiết còn hoạt động → cập nhật sức chứa → ghi nhật ký hệ thống → gửi thông báo hủy.

**Luồng phụ/ngoại lệ:** đã thanh toán đủ thì bỏ qua; có thanh toán một phần thì tạo tác vụ kế toán xử lý khoản đã thu theo chính sách, không âm thầm xóa giao dịch; job bị lỗi giữa chừng thì có thể chạy lại idempotent theo mã đợt.

##### SUC-04 Xếp lịch thi, phòng và giám thị

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên điều phối |
| Kích hoạt | Đơn vị đề xuất lịch riêng hoặc nhân viên điều phối cập nhật lịch. |
| Tiền điều kiện | Có nhu cầu thi, thời gian mong muốn và danh sách thí sinh. |
| Hậu điều kiện | Kỳ thi và phân công được xác nhận; không có trùng phòng/giám thị hoặc vượt sức chứa. |

**Luồng chính:** chọn khoảng thời gian → nhập/kiểm tra kỳ thi và loại đánh giá → xem số thí sinh → chọn phòng → hệ thống kiểm tra sức chứa và chồng lấn thời gian → chọn nhân viên coi thi → hệ thống kiểm tra xung đột phân công → điều phối xác nhận → lưu lịch/phòng/giám thị và gửi phương án cho khách.

**Luồng phụ/ngoại lệ:** thiếu phòng/giám thị thì chưa xác nhận; hai lịch tranh chỗ thì khóa và kiểm tra lại khi lưu; không đủ sĩ số đơn vị thì đề xuất ghép kỳ hoặc lịch khác.

##### SUC-05 Phát hành phiếu dự thi

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Tác vụ định kỳ hoặc nhân viên điều phối |
| Tác nhân hỗ trợ | Dịch vụ email |
| Kích hoạt | Tại T−14 ngày trước kỳ thi; nhân viên có thể chạy lại cho hồ sơ ngoại lệ. |
| Tiền điều kiện | Kỳ thi đã xác nhận; lượt đã thanh toán; phòng và giờ cụ thể đã có. |
| Hậu điều kiện | Mỗi lượt đủ điều kiện có một phiếu hiệu lực và trạng thái email được lưu. |

**Luồng chính:** lấy danh sách đến hạn → lọc lượt thanh toán đủ, chưa hủy, chưa có phiếu hiệu lực → đối chiếu người thi và lịch/phòng → cấp số báo danh duy nhất → tạo phiếu dự thi liên kết `ChiTietDangKy` → gửi email → ghi log gửi thành công/thất bại.

**Luồng phụ/ngoại lệ:** chưa thanh toán/đã hủy thì bỏ qua; thiếu dữ liệu/địa điểm thì đẩy danh sách ngoại lệ; email lỗi thì không tạo phiếu mới khi gửi lại; job chạy lại chỉ chọn bản ghi còn thiếu phiếu hoặc thiếu thông báo.

##### SUC-06 Xử lý gia hạn

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Kế toán; dịch vụ email; lịch đã xác nhận do điều phối quản lý |
| Kích hoạt | Nhân viên lập yêu cầu dựa trên mã phiếu và dữ liệu khách cung cấp. |
| Tiền điều kiện | Phiếu đang hiệu lực; thời điểm yêu cầu không muộn hơn `GioBatDau − 24 giờ`; số gia hạn đã duyệt < 2. |
| Hậu điều kiện | Yêu cầu được duyệt/từ chối có người và lý do; nếu duyệt thì lượt gắn kỳ mới và chờ phiếu mới. |

**Luồng chính:** tiếp nhận tra cứu phiếu và xác minh người thi → kiểm tra mốc 24 giờ/số lần và lịch đã xác nhận còn chỗ → khách chọn lịch → tiếp nhận kiểm tra minh chứng khi cần, ghi nhận yêu cầu và chuyển kế toán → kế toán ghi nhận gia hạn và thu/ghi nhận phí nếu chính sách áp dụng → hệ thống lưu lịch sử, thay phiếu cũ, cập nhật kỳ mới và đẩy hàng chờ phát hành.

**Luồng phụ/ngoại lệ:** yêu cầu trong 24 giờ, phiếu không hiệu lực hoặc vượt giới hạn bị từ chối; không có lịch thì giữ nguyên phiếu; minh chứng chưa đủ thì yêu cầu bổ sung; phí chưa đủ thì chưa đổi lịch/phiếu; yêu cầu bị từ chối trước khi kế toán ghi nhận không tăng bộ đếm hai lần.

##### SUC-07 Nhập kết quả và ghi nhận chứng chỉ

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên nhập liệu |
| Tác nhân hỗ trợ | Đơn vị chấm thi; dịch vụ email |
| Kích hoạt | Nhân viên nhập lô kết quả nhận từ đơn vị chấm. |
| Tiền điều kiện | Kỳ thi tồn tại; có tệp/kết quả từ nguồn được xác định. |
| Hậu điều kiện | Kết quả liên kết đúng lượt; thông tin chứng chỉ do đơn vị chấm gửi được ghi nhận với mã duy nhất ở trạng thái chờ giao khi thỏa quy tắc cấu hình. |

**Luồng chính:** tải/nhập danh sách → kiểm tra cấu trúc và trường bắt buộc → đối chiếu số báo danh với phiếu/kỳ thi/thí sinh → kiểm tra trùng và miền điểm → nhân viên duyệt dữ liệu → lưu kết quả → áp dụng quy tắc đạt đang cấu hình → đối chiếu chứng chỉ nhận từ đơn vị chấm → lưu đúng mã/ngày cấp và trạng thái chờ giao → ghi trạng thái thông báo.

**Luồng phụ/ngoại lệ:** không khớp thì đưa vào hàng đợi đối chiếu; điểm không hợp lệ thì không xác nhận; không đạt theo quy tắc demo thì lưu kết quả nhưng chưa cho bàn giao chứng chỉ; thiếu hồ sơ/mã chứng chỉ thì giữ trạng thái chờ bổ sung; không được tự tạo số thay cho đơn vị chấm.

##### SUC-08 Giao chứng chỉ

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Dịch vụ email; bộ kết nối vận chuyển nếu được tích hợp |
| Kích hoạt | Nhân viên tra cứu chứng chỉ đã sẵn sàng. |
| Tiền điều kiện | Chứng chỉ tồn tại, chưa giao và khách nhận được xác thực. |
| Hậu điều kiện | Lưu sự kiện giao nhận và trạng thái cuối/đang vận chuyển. |

**Luồng chính:** tìm chứng chỉ → kiểm tra sẵn sàng/chưa giao → xác định loại khách → khách cá nhân: xác thực người nhận/ủy quyền, ghi nhận ký nhận tại quầy → khách đơn vị: lấy địa chỉ snapshot ban đầu, nhập hãng vận chuyển/mã vận đơn/ngày gửi → lưu lịch sử → gửi thông báo.

**Luồng phụ/ngoại lệ:** chưa sẵn sàng thì không cho giao; người nhận/ủy quyền không hợp lệ thì từ chối; thiếu địa chỉ snapshot/mã vận đơn thì chưa xác nhận gửi; bưu gửi thất lạc/hoàn trả thì tạo sự kiện xử lý tiếp theo, không ghi đè trạng thái cũ.

### Truy vết và tiêu chí chấp nhận phân tích

#### Ma trận truy vết yêu cầu

| Yêu cầu | Nghiệp vụ | Use case hệ thống | Dữ liệu chính | Màn hình / kiểm soát |
|---|---|---|---|---|
| BR-01, BR-02 đăng ký cá nhân/nhiều thí sinh/nhiều lượt | BUC-01 | SUC-01 | KhachHang, DotDangKy, NguoiThi, DangKyThi, ChiTietDangKy | UI-01 kiểm tra trùng và hiển thị từng lượt |
| BR-03 lịch riêng, phòng, giám thị | BUC-01, BUC-03 | SUC-04 | KyThi, PhongThi, PhanCongPhong, NhanVien, PhanCongGiamThi | UI-03 chặn sức chứa và xung đột |
| BR-04 thanh toán, chuyển khoản đơn vị | BUC-02 | SUC-02 | ThanhToan, DotDangKy | UI-02 đối soát và giữ lịch sử |
| BR-05 hạn ba ngày/hủy | BUC-02 | SUC-03 | DotDangKy, ChiTietDangKy, ThanhToan | UI-02 hiển thị hạn; job hủy idempotent |
| BR-06 giảm giá đơn vị >20 | BUC-02 | SUC-02 | DotDangKy, ThamSoChinhSach, audit phê duyệt | UI-02 hiển thị số đếm, tỷ lệ và người duyệt |
| BR-07 phiếu trước hai tuần | BUC-03 | SUC-05 | PhieuDuThi, ChiTietDangKy, KyThi | UI-03 phát hành/gửi lại và xử lý ngoại lệ |
| BR-08, BR-09 gia hạn | BUC-04 | SUC-06 | GiaHanThi, PhieuDuThi, ThanhToan, KyThi | UI-04 kiểm tra 24h, 2 lần, minh chứng và phí |
| BR-10 nhập kết quả/đạt mới cấp | BUC-05 | SUC-07 | KetQuaThi, ChungChi | UI-05 đối chiếu số báo danh, điểm, trạng thái |
| BR-11, BR-12 giao và theo dõi | BUC-06 | SUC-08 | ChungChi, GiaoNhanChungChi, DotDangKy | UI-05 quầy/bưu điện, snapshot, mã vận đơn |

| Mã nghiệm thu | Tiêu chí có thể kiểm tra |
|---|---|
| AC-01 | Một đợt có thể chứa nhiều thí sinh và nhiều lượt thi, nhưng cặp người thi/kỳ thi không bị trùng trong cùng đợt. |
| AC-02 | Đợt có trạng thái, hạn thanh toán và số dư rõ; hồ sơ quá hạn chỉ bị hủy sau khi kiểm tra lại giao dịch. |
| AC-03 | Tác nhân, điều kiện và luồng SUC-01 chỉ lập đăng ký; phát hành phiếu nằm ở SUC-05 tại mốc T−14. |
| AC-04 | Yêu cầu gia hạn bị chặn nếu dưới 24 giờ hoặc đã có hai lần được duyệt; trạng thái phiếu cũ chỉ đổi sau khi đủ điều kiện và nghĩa vụ phí hoàn tất. |
| AC-05 | Kết quả và chứng chỉ thực nhận gắn đúng chi tiết/phiếu; mã chứng chỉ được lưu đúng như đơn vị chấm cấp, không bị tự sinh hoặc nhập trùng. |
| AC-06 | Giao tại quầy và gửi bưu điện có người nhận/bằng chứng riêng và lịch sử không bị ghi đè. |

#### Quyết định còn mở

| Chủ đề | Mô hình tạm dùng | Cần xác nhận trước khi triển khai |
|---|---|---|
| Hạn ba ngày | Tạm tính 72 giờ từ lúc xác nhận đợt. | Tính liên tục hay theo ngày lịch; thời điểm bắt đầu; cách xử lý ngày nghỉ. |
| Giảm giá | Đơn vị trên 20 người: mặc định 10%; trên 10% đến 15% cần duyệt. | 15% là trần hay mức cố định; phí nào được giảm; ai có quyền duyệt. |
| Phát hành muộn | Hồ sơ thanh toán sau T−14 vào hàng đợi ngoại lệ. | Cho phát hành ngay hay chuyển sang kỳ khác. |
| Gia hạn | Tạm đếm tối đa hai lần trên chuỗi lượt thi; trường hợp đặc biệt có minh chứng không thu phí theo cách đọc đề; trường hợp thường thu phí. | Xác nhận hai lần tính trên lượt/chuỗi phiếu hay từng phiếu; chốt mức phí thường, loại minh chứng và có cho khôi phục lượt đã ghi nhận hay không. |
| Kết quả | Ngưỡng đạt là tham số theo loại chứng chỉ. | Thang điểm, ngưỡng đạt, thời gian công bố và điều kiện hồ sơ. |
| Lịch đơn vị | Sức chứa, sĩ số tối thiểu và tỷ lệ giám thị là tham số. | Các giá trị cụ thể và cách ghép lịch. |

#### Sổ quyết định và kiểm soát thay đổi

Mỗi quyết định được ghi mã, nội dung, lựa chọn, lý do, người đề xuất, người duyệt, ngày hiệu lực và các mã BR/FR/SUC bị ảnh hưởng. Khi thay đổi chính sách, cần rà lại activity, đặc tả, schema, sequence, giao diện, ca kiểm thử và tài liệu hướng dẫn; không chỉ sửa một sơ đồ riêng lẻ.

### Phụ lục A — Sơ đồ lưu từ bản nộp GĐ1

> Các hình dưới đây được trích nguyên trạng từ báo cáo GĐ1 đã nộp ban đầu để lưu vết và đối chiếu. Đây là tư liệu lịch sử; khi có khác biệt, các sơ đồ đã cập nhật trong phần nội dung chính và đặc tả hiện hành là căn cứ sử dụng.

#### A.1 Use case nghiệp vụ trong bản nộp ban đầu

![Sơ đồ use case nghiệp vụ trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-business-use-cases.png)

#### A.2 Các activity diagram trong bản nộp ban đầu

![Bốn activity diagram trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-activity-diagrams.png)

#### A.3 Object diagram trong bản nộp ban đầu

![Object diagram trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-object-diagram.png)

#### A.4 Use case hệ thống trong bản nộp ban đầu

![Sơ đồ use case hệ thống trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-system-use-case.png)

## Phần II — Giai đoạn 2: Thiết kế hệ thống

## Đầu vào và ràng buộc thiết kế

Thiết kế kế thừa sáu BUC, tám SUC, quy tắc BR-01–BR-12 và tiêu chí AC của GĐ1. Phạm vi GĐ2 gồm CSDL quan hệ, giao diện, sơ đồ lớp, kiến trúc và sequence. Prototype hiện chạy cục bộ; DDL PostgreSQL là artefact đề xuất, chưa kết nối.

### Cơ sở và nguyên tắc thiết kế

Thiết kế bắt đầu từ yêu cầu và luồng đã được lập trong GĐ1. Mỗi yêu cầu phải ánh xạ đến thành phần dữ liệu, thao tác giao diện, xử lý nghiệp vụ và kiểm tra tương ứng. Dữ liệu được chia theo vòng đời nghiệp vụ; chứng từ đã phát sinh được giữ lịch sử, còn chính sách thay đổi được lưu có phiên bản.

#### Lý do phân rã dữ liệu

| Quyết định | Lý do | Quy tắc cần bảo vệ |
|---|---|---|
| Tách khách hàng, người thi, đợt đăng ký và chi tiết đăng ký. | Một khách hàng/đơn vị có thể gửi danh sách nhiều người; mỗi người có nhiều lượt thi; phí có thể thanh toán chung theo đợt. | Đếm người duy nhất để xét ngưỡng; không nhập lặp dữ liệu khách hàng cho từng lượt. |
| Tách kỳ thi, phòng thi, phân công phòng và giám thị. | Một kỳ có thể dùng nhiều phòng; phòng và nhân sự có thể bị xung đột thời gian. | Xác nhận sức chứa và không chồng lịch trước khi chốt. |
| Tách thanh toán khỏi đợt và gia hạn bằng đích thanh toán có điều kiện. | Đợt và yêu cầu gia hạn là nghĩa vụ thu riêng, mỗi nghĩa vụ có thể có nhiều lần đối soát. | Mỗi giao dịch chỉ gắn đúng một nghĩa vụ; giữ giao dịch thất bại/chờ đối soát. |
| Tạo phiếu dự thi theo chi tiết đăng ký và lưu lịch sử thay thế. | Mỗi lượt cần số báo danh và lịch sử phát hành riêng; gửi email lại không tạo phiếu mới. | Một phiếu hiệu lực tối đa cho một lượt; gia hạn đếm trên chuỗi phiếu. |
| Tách kết quả, chứng chỉ và giao nhận. | Đơn vị chấm gửi kết quả và chứng chỉ; chứng chỉ có mã/ngày cấp riêng và có vòng đời giao nhận. | Liên kết chứng chỉ nhận được với đúng kết quả/lượt thi; chỉ ghi số/ngày in trên chứng chỉ thực nhận; giữ riêng từng sự kiện giao. Điều kiện đạt/hồ sơ là chính sách cần xác nhận. |
| Đưa chính sách vào bảng tham số có hiệu lực. | Mức phí, giảm giá, hạn và ngưỡng đạt có thể thay đổi theo quyết định. | Lưu thời gian hiệu lực, người duyệt và lý do; tránh hard-code giả định. |

Schema có cấu trúc quan hệ chuẩn hóa theo nhóm phụ thuộc: thông tin khách hàng, người thi, kỳ thi, giao dịch, kết quả và vận chuyển được lưu tại một nơi; các quan hệ nhiều-nhiều được tách qua bảng liên kết. Trước khi triển khai, cần rà soát phụ thuộc hàm và chuẩn hóa đến 3NF trên bộ thuộc tính được chốt, rồi kiểm tra constraint và transaction trên PostgreSQL thật.



### Mô hình và đặc tả thiết kế

#### Mô hình dữ liệu hệ thống

##### Sơ đồ quan hệ nghiệp vụ đăng ký và lịch thi

![ERD Đăng Ký Và Lịch Thi](diagrams/vi/GD2-01.svg)

##### Sơ đồ thanh toán, phiếu thi và gia hạn

![ERD Thanh Toán Và Gia Hạn](diagrams/vi/GD2-02.svg)

##### Sơ đồ kết quả, chứng chỉ và tham số chính sách

![ERD Kết Quả Và Giao Chứng Chỉ](diagrams/vi/GD2-03.svg)

#### Từ điển dữ liệu và ràng buộc toàn vẹn

| Bảng | Khóa / thuộc tính trọng yếu | Mục đích và quy tắc |
|---|---|---|
| `KhachHang` | `MaKH` PK; `LoaiKH`; email, điện thoại, địa chỉ | Phân biệt `CA_NHAN`/`DON_VI`; kiểm tra định dạng liên hệ và không dùng tên làm khóa. |
| `DotDangKy` | `MaDot` PK; `MaKH` FK; `HanThanhToan`; địa chỉ snapshot; tổng trước giảm, số tiền giảm, tỷ lệ áp dụng, tổng phải trả | Đầu mối gom nhiều thí sinh để tính và thanh toán chung; tỷ lệ ở đây là mức thực sự được áp dụng, phải khớp quyết định duyệt. |
| `PheDuyetGiamGia` | `MaPDGG` PK; `MaDot` FK; lần đề nghị; tỷ lệ xin/duyệt; người đề nghị/người duyệt; lý do, trạng thái, thời điểm | Lưu lịch sử đề nghị và phê duyệt; không quá một yêu cầu đang chờ trên mỗi đợt; mức >10% phải có quyết định được duyệt. |
| `NguoiThi` | `MaNT` PK; họ tên, ngày sinh, email | Lưu định danh thí sinh; dữ liệu cá nhân chỉ hiển thị cho vai trò cần thiết. |
| `DangKyThi` | `MaDK` PK; `MaDot`, `MaNT` FK | Tối đa một dòng cho cặp `(MaDot, MaNT)` trong cùng đợt. |
| `KyThi` | `MaKy` PK; loại chứng chỉ/đánh giá; giờ bắt đầu/kết thúc; sĩ số tối đa hành chính | Đây là trần hành chính của kỳ; giờ kết thúc phải sau giờ bắt đầu. Sức chứa dùng là `MIN(SoLuongToiDa, SUM(SoChoBoTri))`. |
| `ChiTietDangKy` | `MaCTDK` PK; `MaDK`, `MaKy` FK; lệ phí, trạng thái | Một dòng cho một thí sinh tại một kỳ thi; UNIQUE `(MaDK, MaKy)`. |
| `PhongThi` | `MaPhong` PK; sức chứa, địa điểm | Sức chứa > 0; không xếp chồng lấn thời gian. |
| `PhanCongPhong` | PK ghép `(MaKy, MaPhong)`; khoảng thời gian; `SoChoBoTri` | Chỗ bố trí không vượt sức chứa phòng; phòng không được trùng lịch. Tổng chỗ phải đủ sĩ số trước khi xác nhận kỳ. |
| `NhanVien` | `MaNV` PK; vai trò, trạng thái | Tách quyền tiếp nhận, kế toán, điều phối, nhập liệu, quản trị. |
| `PhanCongGiamThi` | PK ghép `(MaKy, MaPhong, MaNV)`; khoảng thời gian | Exclusion constraint chặn phân công chồng lịch; service kiểm tra khung giờ phòng và tỷ lệ giám thị. |
| `ThanhToan` | `MaTT` PK; `MaDot` hoặc `MaGH`; số tiền, phương thức, mã giao dịch, trạng thái | CHECK đúng một đích thu (`MaDot` XOR `MaGH`); số tiền không âm; lưu các lần thử riêng. |
| `BienNhanThu` | `MaBNT` PK; `MaTT` FK UNIQUE; số biên nhận UNIQUE; số tiền, ngày lập, trạng thái | Biên nhận nội bộ cho khoản thu thành công; hủy cần lý do; không đại diện cho hóa đơn thuế/e-invoice. |
| `PhieuDuThi` | `MaPDT` PK; `MaCTDK` FK; số báo danh UNIQUE; số lần phát hành; trạng thái hiệu lực/email | Mỗi lượt tối đa một phiếu đang hiệu lực; lần cấp mới giữ liên kết với lượt thi và lịch sử. |
| `GiaHanThi` | `MaGH` PK; `MaCTDK` FK; phiếu gốc/mới cùng lượt; kỳ mới; lần số; lý do/minh chứng/phí; người tiếp nhận/kế toán ghi nhận; trạng thái | `LanSo` 1–2 được cấp khi kế toán ghi nhận và giữ nguyên trong lịch sử; khóa lượt khi kiểm tra số lần để ngăn yêu cầu đồng thời vượt giới hạn. |
| `KetQuaThi` | `MaKQ` PK; `MaCTDK`, `MaPDT` FK ghép; điểm, xếp loại, đạt | FK ghép buộc phiếu thuộc đúng lượt; mỗi lượt tối đa một kết quả chính thức. |
| `ChungChi` | `MaCC` PK; `MaKQ` FK UNIQUE; số chứng chỉ UNIQUE; ngày cấp/trạng thái | Ghi nhận mã/ngày cấp do đơn vị chấm gửi, liên kết kết quả và lượt thi; điều kiện bàn giao dùng chính sách được xác nhận. |
| `GiaoNhanChungChi` | `MaGN` PK; `MaCC` FK; kênh, địa chỉ snapshot, vận đơn, trạng thái | Lưu từng lần giao, kể cả thất bại/hoàn trả; cá nhân giao tại quầy, đơn vị gửi bưu điện. |
| `ThamSoChinhSach` | `MaCS` PK; tên, giá trị, thời hạn hiệu lực, người duyệt, lý do | Lưu phiên bản chính sách; exclusion constraint chặn hai khoảng hiệu lực giao nhau cho cùng tham số. |

**Ràng buộc liên bảng cần thực hiện ở tầng nghiệp vụ/giao dịch:**

1. Khi xác nhận đăng ký, khóa kỳ thi và kiểm tra `so_da_dang_ky + so_cho_moi <= so_luong_toi_da`; thao tác ghi phải nguyên tử.
2. Tổng phí phải thu = tổng lệ phí đủ điều kiện − giảm giá đã duyệt + phí khác; tổng thu thành công không được vượt phải thu nếu chính sách không cho trả thừa.
3. Job hủy chỉ xử lý `CHO_THANH_TOAN` có `HanThanhToan < now`; kiểm tra lại dưới khóa để không hủy hồ sơ vừa trả tiền.
4. Một lượt chỉ có tối đa một phiếu dự thi hiệu lực. Gửi email lại không tạo thêm phiếu.
5. Số lần gia hạn phải đếm trên toàn bộ `ChiTietDangKy`/chuỗi phiếu thay thế, tránh cấp phiếu mới làm mất giới hạn hai lần.
6. Yêu cầu gia hạn phải thỏa `ThoiDiemYeuCau <= GioBatDauHienTai − 24h`; kỳ thi mới cần chỗ và phân công hợp lệ.
7. Không xóa chứng từ đã phát sinh; đổi lịch, hủy, trả kết quả và giao lại dùng trạng thái + nhật ký.
8. Trạng thái chứng chỉ/giao nhận phải theo thứ tự hợp lệ; `DA_GIAO` không được quay lại `CHO_GIAO` nếu không có sự kiện điều chỉnh được kiểm soát.

Tệp [`../database/schema.sql`](../database/schema.sql) hiện thực hóa các bảng, khóa ngoại, CHECK/UNIQUE và chỉ mục trạng thái đang hiệu lực bằng PostgreSQL. Các ràng buộc phụ thuộc đồng thời như sức chứa, trùng lịch, tỷ lệ giám thị và hạn gia hạn phải được kiểm tra trong transaction/service để tránh hai thao tác đồng thời cùng vượt điều kiện.

#### Giao diện prototype

Prototype có năm giao diện nghiệp vụ theo năm mảng triển khai, ngoài trang tổng quan: đăng ký, thanh toán, lịch/phiếu dự thi, gia hạn và kết quả/chứng chỉ. Bảng dưới đây là **phương án phân công đề xuất** để khớp yêu cầu “mỗi sinh viên cài một giao diện”; báo cáo chưa có bằng chứng xác nhận tác giả thực tế, vì vậy nhóm phải đối chiếu và cập nhật theo phần việc đã làm.

Ngôn ngữ thị giác dùng nền sáng, bề mặt trắng, xanh ngọc làm màu hành động và điểm nhấn san hô. Hero tổng quan nêu một thông điệp và hai tác vụ chính trước khi đến chỉ số, lịch thi và hàng đợi. Cách tổ chức nội dung theo nhu cầu, lời kêu gọi hành động rõ và các thẻ thông tin ngắn được tham khảo từ Cambridge English; cách chia lối vào theo nhóm người dùng và hành trình nội dung có đối chiếu thêm với Certiport, ACCA và British Council. Đây là tham khảo về cấu trúc và nhịp thị giác; prototype giữ nguyên vai trò workspace nhân viên của ACCI, dùng minh họa tự thiết kế và không sao chép tài sản thương hiệu. Việc tham khảo chỉ đọc, không chấp nhận cookie. Bảng có thể cuộn trên màn hình nhỏ; điều hướng thu thành thanh ngang.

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

Chạy `python3 backend/server.py` từ thư mục gốc, sau đó mở `http://127.0.0.1:8000`. Ứng dụng không thể chạy đầy đủ bằng cách mở `index.html` trực tiếp vì cần API xác thực và lưu dữ liệu. Trạng thái nghiệp vụ lưu trong `backend/data/acci.sqlite3`; giao diện chỉ lưu tùy chọn ngôn ngữ trong trình duyệt. Hướng dẫn, tài khoản mẫu và cấu trúc mã nằm trong [README project](../README.md) và [backend README](../backend/README.md).

#### Kiến trúc 3 tầng và lớp thiết kế

![Kiến Trúc 3 Tầng ACCI](diagrams/vi/GD2-04.svg)

![Lớp Thiết Kế Theo Ba Tầng](diagrams/vi/GD2-05.svg)

**Trách nhiệm theo tầng:** giao diện thu thập dữ liệu và hiển thị lỗi; controller điều phối request/response; service áp dụng chính sách và quản lý transaction; repository truy xuất dữ liệu; tác vụ lịch gọi cùng service thay vì tự cập nhật bảng bỏ qua quy tắc.

#### Sequence diagram thiết kế

##### Lập đợt đăng ký

![Sequence Lập Đợt Đăng Ký](diagrams/vi/GD2-06.svg)

##### Xếp lịch, phòng và giám thị

![Sequence Xếp Lịch Và Phòng Thi](diagrams/vi/GD2-07.svg)

##### Thanh toán và phát hành phiếu dự thi

![Sequence Thanh Toán Và Phiếu Dự Thi](diagrams/vi/GD2-08.svg)

##### Gia hạn lịch thi

![Sequence Gia Hạn Lịch Thi](diagrams/vi/GD2-09.svg)

##### Nhập kết quả và giao chứng chỉ

![Sequence Kết Quả Và Chứng Chỉ](diagrams/vi/GD2-10.svg)

#### Đặc tả giao diện và phân quyền

| Vai trò | Được làm | Không được làm / kiểm soát |
|---|---|---|
| Tiếp nhận | Lập đợt, tra cứu hồ sơ, gửi yêu cầu gia hạn, bàn giao chứng chỉ; xem trạng thái thanh toán ở mức đợt. | Không đọc giao dịch, số tiền đã thu, tham chiếu hay ghi chú đối soát; không đối soát tiền, duyệt mức giảm do chính mình đề nghị hoặc sửa điểm. |
| Kế toán | Ghi nhận/đối soát thu tiền, duyệt đề nghị giảm giá theo hạn mức, xử lý phí gia hạn và xem công nợ theo đợt. | Không nhập/sửa kết quả, cấp chứng chỉ hay sửa lịch thi đã xác nhận. Người duyệt phải khác người đề nghị. |
| Điều phối | Quản lý lịch, phòng, sức chứa và giám thị; duy trì lịch đã xác nhận để tiếp nhận tra cứu/chọn. | Không đọc sổ giao dịch, duyệt từng yêu cầu gia hạn, sửa thanh toán hay kết quả chính thức. |
| Nhập liệu | Nhập kết quả, đối chiếu biên bản và hoàn tất điều kiện cấp chứng chỉ. | Không xem/đổi sổ thu, phê duyệt giảm giá hay điều phối lịch. Nhân viên tiếp nhận phụ trách bàn giao. |
| Quản trị | Quản lý tài khoản, phân vai và trạng thái; xem metadata lịch thi. | Không đọc hồ sơ thí sinh, kết quả, giao dịch hoặc dữ liệu giao chứng chỉ; tách khỏi phê duyệt nghiệp vụ. |

Đề bài không nêu bắt buộc đăng nhập, số lượng tài khoản hay ma trận RBAC. Các nhóm tiếp nhận, kế toán, điều phối và nhập liệu xuất phát từ trách nhiệm nghiệp vụ; vai trò quản trị là đề xuất bổ sung để vận hành hệ thống, không phải yêu cầu được trích nguyên văn từ đề. Backend cục bộ xác thực năm tài khoản seed, lọc tập dữ liệu đọc và chặn ghi ngoài phạm vi vai trò; quản trị viên có thể tạo nhân viên, đổi vai trò, đặt lại mật khẩu, kích hoạt/vô hiệu hóa tài khoản, và thay đổi quyền sẽ thu hồi phiên đăng nhập cũ. API quản trị riêng được kiểm tra quyền phía máy chủ; sự kiện tạo/đổi quyền/trạng thái/đặt lại mật khẩu được ghi vào bảng sự kiện. Dữ liệu khởi tạo là giả lập, không dùng thông tin cá nhân thật.

### Rà soát thiết kế và tiêu chí bàn giao

#### Danh sách kiểm tra thiết kế

| Kiểm tra | Bằng chứng cần có |
|---|---|
| Mỗi FR/BR có dữ liệu và use case xử lý. | Ma trận truy vết, đặc tả use case và data dictionary. |
| Mỗi bảng có khóa chính, khóa ngoại, miền giá trị và ràng buộc phù hợp. | ERD, schema.sql, truy vấn kiểm tra integrity. |
| Thanh toán và hủy quá hạn không tranh chấp trạng thái. | Mô tả transaction, khóa bản ghi và tình huống chạy job đồng thời. |
| Sức chứa phòng, lịch và phân công giám thị không xung đột. | Quy tắc kiểm tra liên bảng và ca kiểm thử cạnh tranh. |
| Gia hạn lưu được phiếu cũ/mới, minh chứng, phí và người duyệt. | Sequence, lớp và data dictionary. |
| Điểm/chứng chỉ/giao nhận không thể bị sửa trái quyền hoặc mất lịch sử. | Role matrix, trạng thái, audit log và ca kiểm thử. |
| Form có nhãn, lỗi, trạng thái và điều hướng dễ hiểu. | Mô tả UI, prototype và kiểm tra bàn phím/khả năng tiếp cận. |

#### Ranh giới thiết kế và cài đặt

| Thành phần | Hiện trạng trong đồ án | Việc cần làm để thành hệ thống vận hành |
|---|---|---|
| Giao diện | Web app 5 vùng chức năng kết nối API cục bộ; dữ liệu nghiệp vụ lưu trong SQLite. | Đang theo hướng WCAG 2.2 AA nhưng chưa audit; kết nối repository hiện tại tới PostgreSQL, chuyển sang transaction theo lệnh nghiệp vụ và hoàn thiện vận hành. |
| Cơ sở dữ liệu | PostgreSQL DDL được đề xuất trong database/schema.sql. | Triển khai migration, index, constraint, backup/restore và kiểm thử tải. |
| Email / thanh toán / chấm thi / bưu chính | Được mô hình hóa như tác nhân hoặc luồng thao tác thủ công. | Tích hợp adapter, xác thực phản hồi và xử lý lỗi lặp an toàn. |
| Bảo mật | Hash PBKDF2-HMAC-SHA256 600.000 vòng có salt riêng; phiên phía máy chủ; RBAC; Host chỉ nhận loopback; API ghi cần Origin cùng nguồn; thư mục dữ liệu POSIX `0700`, SQLite/WAL/SHM `0600`, umask `0077`; header bảo mật. Cookie HttpOnly/SameSite dùng cho HTTP local nên chưa có `Secure`. | Production bị chặn có chủ đích cho tới khi kết nối PostgreSQL, TLS/secret management, cookie Secure, giới hạn đăng nhập ở gateway và kiểm soát vận hành; còn cần MFA, lưu tệp an toàn, rà soát độc lập và audit production bất biến. Mục tiêu OWASP ASVS 5.0.0 L1 chưa được tự đánh giá hoàn tất. |

#### Gói bàn giao sang xây dựng

- Baseline yêu cầu có mã BR/FR/BUC/SUC và bảng quyết định còn mở.
- Data dictionary, ERD, DDL, migration plan và các invariant cần kiểm tra trong transaction.
- Đặc tả màn hình, vai trò, lỗi và trạng thái dữ liệu.
- Class diagram, sequence diagram và quy tắc xử lý idempotent.
- Kế hoạch ca kiểm thử truy vết từng yêu cầu, cùng mẫu ghi kết quả thực tế.
- Danh sách chính sách chưa được duyệt; không đưa các giá trị giả định vào cấu hình sản xuất.



#### Ma trận truy vết yêu cầu

| Yêu cầu | Nghiệp vụ | Use case hệ thống | Dữ liệu chính | Màn hình / kiểm soát |
|---|---|---|---|---|
| BR-01, BR-02 đăng ký cá nhân/nhiều thí sinh/nhiều lượt | BUC-01 | SUC-01 | KhachHang, DotDangKy, NguoiThi, DangKyThi, ChiTietDangKy | UI-01 kiểm tra trùng và hiển thị từng lượt |
| BR-03 lịch riêng, phòng, giám thị | BUC-01, BUC-03 | SUC-04 | KyThi, PhongThi, PhanCongPhong, NhanVien, PhanCongGiamThi | UI-03 chặn sức chứa và xung đột |
| BR-04 thanh toán, chuyển khoản đơn vị | BUC-02 | SUC-02 | ThanhToan, DotDangKy | UI-02 đối soát và giữ lịch sử |
| BR-05 hạn ba ngày/hủy | BUC-02 | SUC-03 | DotDangKy, ChiTietDangKy, ThanhToan | UI-02 hiển thị hạn; job hủy idempotent |
| BR-06 giảm giá đơn vị >20 | BUC-02 | SUC-02 | DotDangKy, ThamSoChinhSach, audit phê duyệt | UI-02 hiển thị số đếm, tỷ lệ và người duyệt |
| BR-07 phiếu trước hai tuần | BUC-03 | SUC-05 | PhieuDuThi, ChiTietDangKy, KyThi | UI-03 phát hành/gửi lại và xử lý ngoại lệ |
| BR-08, BR-09 gia hạn | BUC-04 | SUC-06 | GiaHanThi, PhieuDuThi, ThanhToan, KyThi | UI-04 kiểm tra 24h, 2 lần, minh chứng và phí |
| BR-10 nhập kết quả/đạt mới cấp | BUC-05 | SUC-07 | KetQuaThi, ChungChi | UI-05 đối chiếu số báo danh, điểm, trạng thái |
| BR-11, BR-12 giao và theo dõi | BUC-06 | SUC-08 | ChungChi, GiaoNhanChungChi, DotDangKy | UI-05 quầy/bưu điện, snapshot, mã vận đơn |

### Phụ lục A — Sơ đồ lưu từ bản nộp GĐ2

> Các hình dưới đây được trích nguyên trạng từ báo cáo GĐ2 đã nộp ban đầu để lưu vết và đối chiếu. Đây là tư liệu lịch sử; mô hình đã cập nhật ở phần chính là phiên bản thiết kế hiện hành.

#### A.1 Sơ đồ quan hệ trong bản nộp ban đầu

![Sơ đồ quan hệ cơ sở dữ liệu trích từ báo cáo GĐ2 ban đầu](diagrams/original/gd2/GD2-original-relational-schema.png)

#### A.2 Sơ đồ lớp phân tích trong bản nộp ban đầu

![Sơ đồ lớp phân tích trích từ báo cáo GĐ2 ban đầu](diagrams/original/gd2/GD2-original-analysis-class-diagram.png)

## Phần III — Giai đoạn 3: Cài đặt hệ thống

## Quy trình SDLC, cài đặt và bàn giao

Nhóm dùng các cổng đầu ra có truy vết: lập kế hoạch → baseline yêu cầu → mô hình nghiệp vụ/hệ thống → thiết kế → prototype → xác minh/nghiệm thu → bàn giao/vận hành. GĐ2 kế thừa BR/FR/BUC/SUC/AC từ GĐ1; GĐ3 ánh xạ yêu cầu có thể trình diễn đến màn hình và hành vi mã nguồn. Thay đổi chính sách cần cập nhật yêu cầu, mô hình, dữ liệu, giao diện và tiêu chí nghiệm thu. Các điểm chưa được trung tâm/giảng viên xác nhận tiếp tục là giả định.

### GĐ3-DEV — Môi trường và cách chạy

| Thành phần | Hiện thực | Cách mở / giới hạn |
|---|---|---|
| Giao diện và build | HTML5, CSS responsive, JavaScript thuần và Vite 8.4; sáu vùng điều hướng, hệ token CSS ba lớp, tìm nhanh, tìm bảng không phân biệt dấu, xuất CSV theo dòng lọc và trạng thái form nhất quán. | `npm ci`, chạy API bằng `python3 backend/server.py`, rồi `npm run dev` để mở UI tại `http://127.0.0.1:5173`; Vite proxy `/api` về cổng 8000. `npm run build` tạo static bundle. |
| Container | Multi-stage Docker build dùng Node 26.14 + Vite 8.4 để build và Python 3.15.3 để serve; tiến trình chạy non-root, volume dữ liệu riêng, cổng bind loopback. | Cấu hình `Dockerfile`/`compose.yaml` đã tạo và `docker compose config` hợp lệ. Chưa build/chạy image vì Docker daemon của môi trường rà soát không hoạt động. |
| Hồ sơ vai trò | Năm tài khoản walkthrough chỉ dành cho dữ liệu giả, đăng nhập và snapshot dữ liệu theo vai trò; quyền ghi được kiểm tra ở API. Trang quản trị tạo tài khoản, đổi vai trò, đặt lại mật khẩu, kích hoạt/vô hiệu hóa. | Hash mới dùng PBKDF2-HMAC-SHA256 600.000 vòng với salt riêng; hash 310.000 vòng cũ được nâng cấp khi đăng nhập đúng; cookie `HttpOnly`/`SameSite=Strict`; khóa tạm sau năm lần sai; thay đổi quyền thu hồi phiên; sự kiện quản trị được lưu riêng. `ACCI_ENV=production` từ chối khởi động có chủ đích vì PostgreSQL/TLS và kiểm soát vận hành production chưa sẵn sàng. Tài khoản walkthrough ở `backend/README.md`. |
| Trạng thái ứng dụng | Đợt đăng ký, lượt thi, sổ thanh toán, phiếu, gia hạn, kết quả, chứng chỉ, giao nhận và nhật ký. | Backend ghi vào `backend/data/acci.sqlite3`; dùng revision để từ chối ghi trên dữ liệu cũ. `localStorage` chỉ dùng cho tùy chọn ngôn ngữ, không lưu hồ sơ nghiệp vụ. |
| Dữ liệu khởi tạo | Có lịch thi, một kỳ đã kết thúc, một kết quả đạt 86/100 và chứng chỉ `ACCI-CC-2026-00001` đang chờ bàn giao. | Seed giả lập nạp khi tạo CSDL lần đầu; lần chạy sau giữ nguyên dữ liệu SQLite. Không phải hồ sơ ACCI. |
| CSDL | Backend cục bộ dùng SQLite cho trạng thái ứng dụng và tài khoản/phiên; `database/schema.sql` là thiết kế đích PostgreSQL riêng. | PostgreSQL chưa kết nối; SQLite đã tách thực thể thành bảng quan hệ có FK/CHECK/UNIQUE. Lệnh tạo đợt và ghi khoản thu chỉ ghi các aggregate liên quan, revision và mã retry/idempotency trong transaction; duyệt giảm giá, đối soát và các nghiệp vụ còn lại vẫn ghi snapshot nguyên tử. Chưa có kiểm chứng đồng thời trên PostgreSQL. |
| Dịch vụ ngoài | Đối soát, email, quyết định duyệt, cấp chứng chỉ và bưu chính được mô phỏng bằng thao tác giao diện. | Không có ngân hàng, email, hội đồng thi, chữ ký số hoặc hãng vận chuyển thật. |

### GĐ3-IMPL — Chức năng đã cài đặt và khoảng trống

| Màn hình / mã | Hành vi có thể trình diễn | Giới hạn và giả định cần chốt |
|---|---|---|
| Tổng quan | Chỉ số, lịch, hàng đợi và nhật ký theo tài khoản đã đăng nhập; menu theo vai trò. Các bảng hỗ trợ tìm kiếm không phân biệt dấu và tải CSV của dòng đang hiển thị. | Backend giới hạn collection đọc/ghi theo vai trò; ngoại trừ lệnh tạo đăng ký và ghi khoản thu, các luồng ghi còn lại vẫn nhận snapshot JSON toàn workspace. Audit nghiệp vụ có lưu vết nhưng chưa phải audit ledger production append-only độc lập. |
| Đợt đăng ký — SUC-01 | Tạo một đợt gồm nhiều lượt thi, chọn kỳ thi riêng từng người; có thể dán tối đa 250 họ tên (mỗi dòng một người), gán kỳ thi mặc định rồi rà soát/chỉnh từng dòng. `POST /api/registration-batches` nhận thông tin khách, tên thí sinh, mã kỳ thi, tỷ lệ đề nghị và mã yêu cầu; máy chủ tự sinh mã, chốt giờ tạo/hạn, lấy lệ phí, tính giảm giá, xác nhận vai trò và kiểm tra trùng/sức chứa theo dữ liệu mới nhất trong một giao dịch. Retry cùng mã và payload không tạo đợt trùng. | Phí 300.000/450.000 đồng, ngưỡng và thời hạn là giả định cấu hình; dữ liệu tên không thay cho mã định danh để khử trùng lặp thật. Quy tắc “10%, tối đa 15%” cần chủ nghiệp vụ xác nhận. Command mới chưa được chạy lại end-to-end hoặc trong tình huống tranh chỗ đồng thời. |
| Thanh toán — SUC-02/03 | `POST /api/payments` giới hạn cho kế toán, kiểm tra số dư/thời hạn/tham chiếu trong transaction và lưu khoản thu riêng; tiền mặt được ghi nhận thành công, chuyển khoản được giữ chỗ ở trạng thái chờ. Retry cùng mã yêu cầu/payload trả lại giao dịch đã tạo. Đối soát cuối cùng vẫn bị giới hạn quyền kế toán và đi qua snapshot API. | Không kết nối ngân hàng/thuế; lệnh ghi nhận khoản thu chưa được replay end-to-end hoặc thử hai yêu cầu cạnh tranh; chuyển khoản đến muộn cần chủ nghiệp vụ phê duyệt chính sách trước khi vận hành thật. |
| Lịch/phiếu — SUC-04/05 | Tạo lịch dự kiến gồm giờ, phòng, sức chứa xếp, lệ phí, ngưỡng đạt cấu hình minh họa và giám thị; chặn sức chứa vượt phòng, chồng lịch cùng phòng/giám thị; chỉ lịch đã xác nhận mới nhận đăng ký. Phát hành phiếu T−14 đến trước giờ thi cho lượt đã thanh toán đủ; thời điểm hoàn tất thu được tính từ các giao dịch thành công/đã đối soát. Mỗi lượt có tối đa một phiếu hiệu lực; có màn xem/in phiếu ở chế độ xem trước. Thanh toán đủ sau T−14 yêu cầu lý do. Gửi lại email chỉ đổi trạng thái demo. | Mỗi kỳ demo gắn một phòng; chưa có kiểm tra/xác nhận nhiều phòng theo giao dịch đồng thời. Phiếu in là bản minh họa, không có mã xác thực và không dùng dự thi. Lịch, nhân sự và ngưỡng đạt vẫn là dữ liệu minh họa; không gửi email thật. |
| Gia hạn — SUC-06 | API kiểm tra phiếu hiệu lực và đang gắn đúng kỳ thi, thanh toán, hạn báo trước 24 giờ, giới hạn gia hạn, loại chứng chỉ, chỗ còn, minh chứng trường hợp đặc biệt và phí. Kế toán phải ghi nhận đúng tài khoản; phí cần được thanh toán trước khi đổi lượt và thay phiếu trong cửa sổ T−14. | Phí 100.000 đồng chỉ là cấu hình minh họa chưa được đề cung cấp; tệp chỉ lưu metadata. Kiểm tra chạy trong transaction snapshot SQLite, chưa có API command và xử lý đồng thời riêng cho aggregate. |
| Kết quả/chứng chỉ — SUC-07/08 | API chỉ chấp nhận kết quả sau kỳ thi, gắn với phiếu hiệu lực đúng lượt/kỳ thi, điểm 0–100, ngưỡng và trạng thái đạt/trượt khớp cấu hình; chặn trùng/sửa sai, ngoại trừ hoàn tất hồ sơ của kết quả đạt. Khi đạt cổng cấu hình và hồ sơ đã đối chiếu, nhập liệu ghi mã/ngày cấp đúng theo chứng chỉ nhận từ đơn vị chấm; hệ thống không tự sinh mã bên ngoài. Giao nhận buộc cá nhân nhận tại quầy, đơn vị dùng địa chỉ đã lưu. | Cổng đạt là giả định cấu hình vì đề không nêu ngưỡng/cách cấp. Mã mẫu, người nhận, hãng/vận đơn là dữ liệu giả; không có xác minh danh tính, bưu kiện hay chứng chỉ thật. Luồng mới chưa replay end-to-end qua API cho từng vai trò. |

Mã liên quan: `prototype/index.html`, `prototype/src/js/`, `prototype/src/css/`, `backend/server.py`, `backend/domain_rules.py` và `backend/seed_state.json`. Backend xác thực tài khoản, giữ phiên ở máy chủ, giới hạn dữ liệu đọc/ghi theo vai trò, có API quản trị tài khoản riêng, kiểm tra các chuyển trạng thái nghiệp vụ chính và lưu thực thể trong các bảng quan hệ SQLite; giao diện không có bộ chọn giả lập vai trò. DDL ở `database/schema.sql` vẫn là thiết kế PostgreSQL đề xuất, chưa kết nối. Domain guard áp dụng trong transaction; tạo đăng ký và ghi khoản thu đã có command riêng, ghi bản ghi liên quan và deduplicate theo request ID/payload. Duyệt giảm giá, đối soát cùng các luồng khác vẫn dùng snapshot toàn workspace; chưa có kiểm chứng command đồng thời, audit production bất biến hay rà soát bảo mật độc lập. Ứng dụng hiện không chứng minh được yêu cầu “mỗi sinh viên cài một giao diện”; nhóm cần kèm phân công và minh chứng cá nhân thực tế.

### GĐ3-TRACE — Truy vết yêu cầu tới màn hình

| Mã yêu cầu | Artefact GĐ1/GĐ2 | Thành phần demo | Bao phủ trong prototype |
|---|---|---|---|
| BR-01/02, FR-01, SUC-01 | BUC-01, ERD khách hàng/đợt/đăng ký, activity và sequence lập đợt. | `#registration`, `bindRegistration()`. | Đợt nhiều người, kỳ thi riêng, email, trùng tên+kỳ thi, sức chứa, hạn 72 giờ, chiết giảm minh họa. |
| BR-04/05/06, FR-03, SUC-02/03 | BUC-02, ERD thanh toán/phê duyệt/biên nhận, quy tắc giao dịch/hạn. | `#payments`, `bindPayments()`. | Sổ giao dịch, ưu đãi được duyệt, mô hình biên nhận nội bộ, thu một phần/đủ, chuyển khoản chờ đối soát, hạn và rà soát quá hạn. |
| BR-03/07, FR-02/04, SUC-04/05 | Phòng/giám thị, sequence phát hành T−14. | `#schedule`, `bindSchedule()`. | Lập lịch dự kiến, sức chứa phòng, xung đột phòng/giám thị trong demo, xác nhận lịch, T−14, thanh toán đủ, phiếu duy nhất, ngoại lệ có lý do, email mô phỏng. |
| BR-08/09, FR-05, SUC-06 | ERD gia hạn, quy tắc 24 giờ/hai lần, sequence. | `#extensions`, `completeExtension()`. | Cùng loại chứng chỉ, chỗ, bước duyệt/phí, hồ sơ trường hợp đặc biệt và phiếu thay thế có liên kết. |
| BR-10/11/12, FR-06/07, SUC-07/08 | ERD kết quả/chứng chỉ/giao nhận, sequence. | `#results`, `recordReceivedCertificate()`. | Phiếu hợp lệ, chống nhập lặp, đạt/trượt demo, ghi mã/ngày cấp nhận từ đơn vị chấm, đối chiếu hồ sơ và ghi nhận quầy/bưu chính mô phỏng. |
| NFR-01/02 | Phân quyền, giao dịch, audit và retry trong thiết kế. | Đã có xác thực, read/write scope theo vai trò, revision check, actor-stamped activity và hai command tạo đăng ký/ghi khoản thu có mã retry/idempotency trong service cục bộ. | Có thể trình diễn xác thực/RBAC; hai command mới chưa được nghiệm thu end-to-end; các nghiệp vụ còn lại chưa chuyển khỏi snapshot; chưa có kiểm chứng đồng thời, audit append-only độc lập hay bảo mật production. |

### GĐ3-VERIFY — Kịch bản trình diễn

**Kiểm tra triển khai đã thực hiện:** các lần rà soát trước xác nhận quản trị nhân viên, thu hồi phiên, khóa tài khoản, 401/403, header bảo mật, migration SQLite, rollback, đăng nhập vai trò Intake và API từ chối một số thay đổi kết quả/chứng chỉ/giao nhận sai điều kiện; tài khoản QA đã được xóa sau kiểm tra. Trong lượt nâng cấp này, `backend/domain_rules.py` và `backend/server.py` đã qua kiểm tra cú pháp Python; chưa replay các luồng mới qua API và chưa chạy lại Vite build. Vì vậy chưa tuyên bố các rule mới đã được nghiệm thu end-to-end. Service trước đó trả `/api/health` HTTP 200, đăng nhập Intake thành công và API đọc ba đợt/một chứng chỉ sau migration; browser access host không khả dụng ở lượt rà soát trước nên chưa có ảnh chụp trình duyệt mới sau migration. Cấu hình production từ chối khởi động có chủ đích; Compose hợp lệ; Docker image chưa chạy do Docker daemon không khả dụng. Vite ghi cảnh báo tương thích vì các script ứng dụng vẫn là classic script và được giữ qua plugin copy. Các ảnh 1440×1000, 768×1024 và 390×844 là từ lượt xem trước đó. Đây là các kiểm tra mục tiêu, không phải nghiệm thu đầy đủ hay xác nhận phù hợp production.

Đây là **kịch bản walkthrough đề xuất, chưa phải biên bản kiểm thử đã thực hiện**. Nhóm cần tự thao tác trên trình duyệt, ghi đầu vào/kết quả quan sát và lưu bằng chứng trước khi báo cáo nghiệm thu. Không dùng kịch bản này để tuyên bố đã kiểm thử.

| Bước | Thao tác trình diễn | Kết quả mong đợi |
|---|---|---|
| 1 | Vào Đợt đăng ký; dán danh sách nhiều người, rà soát/chọn kỳ thi từng người, sau đó tạo đợt. | Mỗi tên tạo một dòng có thể chỉnh; trùng họ tên+kỳ thi và vượt sức chứa bị chặn; hạn thanh toán được lưu. |
| 2 | Tạo đợt đơn vị có trên 20 người; thử 10%, rồi 15% không có tên duyệt/lý do và sau đó bổ sung đủ. | 10% được tính trên phí gốc; 15% bị chặn nếu thiếu phê duyệt; sức chứa được kiểm tra. |
| 3 | Ghi một chuyển khoản chờ xác nhận; thử thêm khoản làm tổng giao dịch vượt số phải thu; xác nhận/từ chối đối soát. | Khoản chờ được giữ trong số dư; tham chiếu trùng và xác nhận gây vượt thu bị chặn; trạng thái đợt cập nhật theo giao dịch. |
| 4 | Tạo lịch dự kiến; thử trùng phòng và trùng giám thị; tạo lịch hợp lệ rồi xác nhận. | Hai lịch chồng giờ cùng phòng/giám thị bị chặn; lịch dự kiến chưa hiện để đăng ký; lịch đã xác nhận mới được chọn. |
| 5 | Mở Lịch & phiếu trước T−14, trong cửa sổ, rồi kiểm tra hồ sơ thanh toán đủ sau T−14; xem/in phiếu. | Trước cửa sổ không phát hành; trong cửa sổ chỉ tạo một phiếu/lượt; trường hợp muộn bắt nhập lý do; bản in được ghi rõ là bản xem trước. Thao tác thông báo chỉ cập nhật trạng thái nội bộ. |
| 6 | Yêu cầu gia hạn trong/ngoài hạn 24 giờ, chọn sai/đúng loại chứng chỉ, hết chỗ, hai lần đã duyệt; thử ghi chú và tệp minh chứng đặc biệt. | Các điều kiện không hợp lệ bị chặn; tiếp nhận kiểm tra/chọn lịch rồi chuyển kế toán ghi nhận và thu phí khi áp dụng; demo chỉ giữ metadata tệp; phiếu mới liên kết phiếu cũ. |
| 7 | Nhập kết quả trước ngày thi/phiếu không hợp lệ, lặp kết quả, điểm trượt/đạt; thử thiếu rồi đủ hồ sơ; ghi mã/ngày cấp trên chứng chỉ đã nhận. | Lượt không hợp lệ/lặp bị chặn; hệ thống không tự sinh số chứng chỉ bên ngoài; mã thực nhận chỉ được lưu khi cổng cấu hình và hồ sơ đã đối chiếu. |
| 8 | Lập giao nhận cho khách cá nhân và đơn vị; đánh dấu giao/hoàn trả; tìm trong bảng và tải CSV các dòng đang hiển thị. | Cá nhân có lịch sử nhận quầy; đơn vị có trạng thái/vận đơn minh họa; CSV tôn trọng bộ lọc hiện hành. |
| 9 | Đăng xuất/đăng nhập lần lượt bằng tài khoản Tiếp nhận, Kế toán, Điều phối, Nhập liệu và Quản trị; thử mở trang hoặc gửi thay đổi dữ liệu ngoài phạm vi. | Trang và snapshot API theo vai trò; API từ chối collection ngoài quyền, phiên được giữ bằng cookie HttpOnly và dữ liệu lưu server-side. Tài khoản, vai trò, mật khẩu walkthrough ở `backend/README.md`. |

### GĐ3-GAP — Công việc còn lại trước khi bàn giao vận hành

Sổ quyết định nghiệp vụ, biểu mẫu nghiệm thu và bảng bằng chứng đóng góp từng thành viên nằm ở [`../docs/decision-and-acceptance-evidence.md`](../docs/decision-and-acceptance-evidence.md). Các dòng để trống hoặc `Pending` là việc chưa được xác nhận/thực hiện, không phải kết quả đã đạt.

| Ưu tiên | Việc cần làm | Tiêu chí bàn giao |
|---|---|---|
| P0 | Chốt chính sách còn giả định: cách tính ba ngày, giảm giá 10%/15%, mức phí gia hạn thường, tiêu chí minh chứng trường hợp đặc biệt, xử lý lần bị từ chối, tiêu chuẩn đạt và hồ sơ chứng chỉ. | Có xác nhận của chủ nghiệp vụ/giảng viên; cập nhật BR/FR/AC, mô hình, dữ liệu và giao diện cùng phiên bản. |
| P0 | Xác nhận phân công “mỗi sinh viên một giao diện” và lưu bằng chứng từng người. | Danh sách thành viên, giao diện, commit/artefact, kịch bản trình diễn cá nhân. |
| P0 | Kết nối repository quan hệ SQLite hiện tại sang PostgreSQL bằng migration có phiên bản và transaction theo từng lệnh nghiệp vụ. | Luồng nghiệp vụ chạy trên PostgreSQL test; có constraint, rollback, idempotency và kết quả kiểm tra đồng thời truy vết theo AC. |
| P0 | Hoàn thiện định danh người thi, MFA/tự phục vụ đổi mật khẩu, xử lý dữ liệu cá nhân và audit production bền vững. | Không dùng họ tên làm khóa định danh; quy trình xác thực và cấp/khóa/reset được duyệt; có chính sách lưu/xóa, backup và phục hồi; audit append-only được xác thực từ transition. |
| P1 | Tích hợp cổng thanh toán/email, nguồn kết quả, cấp chứng chỉ và hãng vận chuyển theo hợp đồng thật. | Idempotency, đối soát, retry, chữ ký/xác thực và lưu bằng chứng giao nhận. |
| P1 | Chạy kiểm thử unit/integration/UAT, accessibility, concurrency và regression sau khi có môi trường phù hợp. | Kết quả thật truy vết theo AC, có người chạy/ngày chạy, lỗi và bằng chứng khắc phục; không thay bằng kế hoạch. |

### GĐ3-RUBRIC — Đối chiếu đúng thang điểm đề bài

| Hạng mục đề chấm | Trọng số | Đầu ra hiện có trong bộ hồ sơ | Bằng chứng cần giữ khi nộp/vấn đáp |
|---|---:|---|---|
| Phân tích nghiệp vụ: use case nghiệp vụ, đặc tả, activity diagram, object diagram | 35% | GĐ1: BUC-01–06, đặc tả từng luồng, activity diagram, object snapshot và mô hình lớp phân tích. | Trỏ rõ từng sơ đồ/đặc tả trong GĐ1; giải thích actor, điều kiện, ngoại lệ và các giả định chưa được đề chốt. |
| Phân tích hệ thống: use case hệ thống, đặc tả use case | 20% | GĐ1: ranh giới hệ thống, tác nhân, sơ đồ SUC và đặc tả SUC-01–08. | Trình bày được khác biệt BUC/SUC; đặc biệt SUC-01 lập phiếu tách khỏi SUC-05 phát hành phiếu. |
| Thiết kế: CSDL quan hệ, màn hình giao diện, lớp mức phân tích, sequence | 30% | GĐ2: ERD/từ điển dữ liệu/DDL, UI-01–05, lớp và sequence diagram. | Mở được từng sơ đồ và prototype; giải thích khóa, ràng buộc, luồng thay thế và ánh xạ UI–SUC–dữ liệu. |
| Cài đặt: mỗi sinh viên cài một giao diện | 15% | Prototype có năm khu vực giao diện chính tương ứng UI-01–05. Bảng tên/người phụ trách trong GĐ2 hiện là phân công đề xuất, chưa phải bằng chứng tác giả. | Nhóm cần xác nhận người làm thật và giữ ảnh/chạy trực tiếp từng giao diện cùng commit hoặc artefact của từng thành viên. Không dùng một ảnh chung để thay minh chứng cá nhân. |

Đối chiếu này chứng minh vị trí các đầu ra theo rubric, không tự xác nhận điểm, chất lượng nghiệm thu hay phần đóng góp cá nhân. Phần 15% chỉ có thể chốt sau khi nhóm bổ sung bằng chứng thực hiện thật của từng thành viên.

### GĐ3-ACCEPT — Trạng thái cuối

Đồ án đã có báo cáo song ngữ và artefact cho cả ba giai đoạn, sơ đồ và ứng dụng chạy cục bộ có backend Python/SQLite quan hệ, đăng nhập/RBAC phía máy chủ, quản trị tài khoản cơ bản, chứng chỉ mẫu và domain guard cho các chuyển trạng thái nghiệp vụ chính. Vite 8.4 được dùng cho dev/build giao diện; cấu hình Docker/Compose non-root đã khai báo nhưng chưa chạy được trong môi trường rà soát. Mật khẩu mới dùng PBKDF2-HMAC-SHA256 600.000 vòng có salt riêng, header bảo mật được bổ sung và chế độ production từ chối khởi động khi kiến trúc dữ liệu chưa sẵn sàng. Hai command tạo đăng ký và ghi khoản thu đã compile, có ghi bản ghi liên quan và deduplicate theo request ID; chưa được replay end-to-end. Các luồng khác vẫn nhận snapshot toàn workspace. React, TypeScript, FastAPI và PostgreSQL chưa nằm trong phần hiện thực đang chạy; đây là hướng nâng cấp theo giai đoạn, không được tính là tính năng đã hoàn thành. SQLite repository hiện có FK/CHECK/UNIQUE; DDL PostgreSQL vẫn là thiết kế đích chưa kết nối; chưa có dịch vụ ngoài, kiểm chứng đồng thời, nghiệm thu nghiệp vụ/production hoặc bằng chứng đóng góp cá nhân đầy đủ. Điểm cuối cùng phụ thuộc rubric môn học và minh chứng nhóm thực hiện.

### GĐ3-HANDOVER — Hồ sơ bàn giao

| Artefact | Vị trí và cách sử dụng | Trạng thái bàn giao |
|---|---|---|
| Báo cáo và sơ đồ | Sáu DOCX song ngữ cùng nguồn Markdown trong `Report/`; sơ đồ SVG/PNG ở `Report/diagrams/vi/` và `en/`. | GĐ3 tích hợp baseline GĐ1/GĐ2; hình cập nhật và hình lưu trữ gốc được phân biệt. |
| Ứng dụng và thiết kế dữ liệu | Chạy `python3 backend/server.py`; mở `http://127.0.0.1:8000`; DDL và quy tắc giao dịch ở `database/schema.sql`, `database/transaction_contract.md`. | SQLite lưu dữ liệu giả; PostgreSQL là thiết kế đích, chưa chạy migration hoặc kết nối giao diện. Tài khoản nằm trong `backend/README.md`. |
| Cổng bàn giao vận hành | Đóng các mục P0/P1 ở GĐ3-GAP: phê duyệt chính sách, API/CSDL, quyền riêng tư, tích hợp và kiểm chứng. | Cần phê duyệt nghiệp vụ cùng bằng chứng trên môi trường phù hợp; prototype hiện chưa phải hệ thống vận hành. |

Tài liệu tham chiếu: [đề bài và báo cáo gốc](../DOAN_PTTKHTTT.pdf), [prototype](../prototype/index.html), [DDL PostgreSQL đề xuất](../database/schema.sql), [mẫu báo cáo](../Mau%20bao%20cao%20do%20an_UPDATE.docx).
