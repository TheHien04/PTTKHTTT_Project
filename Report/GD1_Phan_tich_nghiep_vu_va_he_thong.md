# Báo cáo giai đoạn 1 phân tích nghiệp vụ và phân tích hệ thống

_Đồ án thực hành môn TH2012, học kỳ 2 năm học 2024–2025 — Nhóm 05_

## Mục tiêu và cách sử dụng báo cáo

Báo cáo này hoàn thiện các đầu ra GĐ1 theo yêu cầu học phần: lập kế hoạch phạm vi; phân tích nghiệp vụ; đặc tả use case nghiệp vụ; activity diagram; object diagram; xác định ranh giới hệ thống; use case hệ thống và đặc tả chi tiết. Đây là baseline phân tích để nhóm dùng cho thiết kế GĐ2. Chính sách chưa được xác nhận được trình bày dưới dạng giả định có điều kiện, không được coi là quyết định của ACCI.

### Thông tin nhóm

| Mã nhóm | MSSV | Họ và tên | Ghi chú |
|---|---:|---|---|
| Nhóm 05 | 22127107 | Nguyễn Thế Hiển | Nhóm trưởng |
| Nhóm 05 | 22127217 | Trần Xuân Kiên | Thành viên |
| Nhóm 05 | 22127355 | Nguyễn Trần Đại Quốc | Thành viên |
| Nhóm 05 | 22127356 | Trần Nguyễn Lộc Quý | Thành viên |
| Nhóm 05 | 20127293 | Quí Nguyễn Phước Định Quân | Thành viên |

## Lập kế hoạch và xác định phạm vi

### Mục tiêu

Đồ án mô hình hóa hệ thống nội bộ hỗ trợ Trung tâm tổ chức thi ACCI xử lý đăng ký chứng chỉ Anh ngữ và Tin học, lập lịch thi, thu phí, phát hành phiếu dự thi, gia hạn, tiếp nhận kết quả và giao chứng chỉ. Kết quả cần cho phép truy vết từ yêu cầu đề bài đến nghiệp vụ, chức năng hệ thống và tiêu chí nghiệm thu.

### Phạm vi sản phẩm

| Trong phạm vi | Ngoài phạm vi của prototype hiện tại |
|---|---|
| Khách hàng cá nhân và đơn vị; nhiều thí sinh/lượt thi trong một đợt. | Cổng tự phục vụ có đăng nhập cho khách hàng. |
| Tiếp nhận lịch mong muốn, điều phối phòng và giám thị. | Tích hợp thật với ngân hàng, cổng thanh toán và đơn vị vận chuyển. |
| Hạn thanh toán, trợ giá, hủy quá hạn, phát hành phiếu và gia hạn. | Kết nối hệ thống chấm thi bên ngoài hoặc phát hành chứng chỉ số. |
| Nhập kết quả, cấp chứng chỉ và ghi nhận giao tại quầy/bưu điện. | Quản lý nhân sự, kế toán tổng hợp và báo cáo tài chính ngoài phạm vi đề bài. |

### Bên liên quan và trách nhiệm

| Vai trò | Nhu cầu / trách nhiệm | Điểm cần xác nhận |
|---|---|---|
| Khách hàng cá nhân | Cung cấp dữ liệu người thi, chọn lịch, thanh toán và nhận chứng chỉ. | Cách xác thực người được ủy quyền nhận thay. |
| Khách hàng đơn vị | Gửi danh sách, đề xuất lịch, thanh toán theo đợt và nhận chứng chỉ qua bưu điện. | Định nghĩa ngưỡng tổ chức riêng và cách tính trợ giá. |
| Nhân viên tiếp nhận | Kiểm tra hồ sơ, lập đợt, nhận yêu cầu gia hạn và giao tại quầy. | Quyền sửa sau khi hồ sơ đã xác nhận. |
| Nhân viên điều phối | Xác nhận kỳ thi, phòng, sức chứa, thời gian và giám thị. | Quy tắc sĩ số tối thiểu, tỷ lệ giám thị và thời gian giữ chỗ. |
| Nhân viên kế toán | Đối soát giao dịch, lập hóa đơn/phiếu thu, xử lý phí và ưu đãi. | Quy trình thanh toán một phần, tiền đến muộn và phê duyệt giảm giá. |
| Nhân viên nhập liệu / đơn vị chấm thi | Nhận, đối chiếu và ghi kết quả/chứng chỉ. | Định dạng tệp kết quả, thang điểm và hồ sơ chứng chỉ. |
| Nhóm phát triển / giảng viên | Xem xét mô hình, tính nhất quán và tiêu chí chấm. | Phân công thành viên cần phản ánh đúng nhóm thực tế. |

### Khả thi, ràng buộc và rủi ro

| Khía cạnh | Đánh giá hiện tại | Hành động quản lý |
|---|---|---|
| Nghiệp vụ | Quy trình có thể mô hình hóa bằng đăng ký theo đợt và các trạng thái nghiệp vụ. | Rà soát các nhánh thiếu dữ liệu, thanh toán muộn, đổi lịch và giao thất bại. |
| Kỹ thuật | Prototype HTML/CSS/JavaScript phù hợp để minh họa luồng; PostgreSQL được đề xuất cho dữ liệu thật. | Không dùng localStorage cho hồ sơ, thanh toán hoặc thông tin thật. |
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
| Cách hiểu chính sách giảm giá không thống nhất. | Tính sai số phải thu và gây tranh chấp hóa đơn. | Lưu chính sách dạng cấu hình, yêu cầu phê duyệt và ghi rõ giả định trong đặc tả. |
| Quá hạn thanh toán chạy đồng thời với giao dịch đến. | Hủy nhầm đợt đã trả tiền. | Khóa bản ghi, kiểm tra lại trạng thái trong transaction và làm job chạy lặp an toàn. |
| Sĩ số hoặc phòng bị tranh chấp. | Đăng ký vượt sức chứa hoặc phát hành phiếu sai địa điểm. | Kiểm tra chỗ dưới khóa và chỉ phát hành sau khi lịch/phòng được duyệt. |
| Gia hạn làm mất lịch sử phiếu cũ. | Không kiểm soát được giới hạn hai lần. | Tạo lịch sử phiếu thay thế liên kết cùng chi tiết đăng ký; không ghi đè chứng từ. |
| Kết quả sai người thi hoặc gửi nhầm chứng chỉ. | Sai lệch kết quả và rủi ro dữ liệu cá nhân. | Đối chiếu số báo danh, kỳ thi, người thi; áp dụng phân quyền và nhật ký. |
| Chậm xác nhận quy tắc nghiệp vụ. | Thiết kế và prototype phải sửa nhiều lần. | Lập sổ quyết định; thay đổi được duyệt phải cập nhật ma trận truy vết. |

### Phương pháp phân tích và quản lý yêu cầu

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



## Quy tắc và giả định nghiệp vụ

### Căn cứ và ký hiệu

- `BR-nn`: yêu cầu/quy tắc nghiệp vụ truy vết từ đề bài và README của project.
- `BUC-nn`: use case nghiệp vụ.
- `SUC-nn`: use case hệ thống được tin học hóa.
- `UI-nn`: màn hình prototype và phần cài đặt minh họa.
- Từ “đợt đăng ký” chỉ một hồ sơ thu phí chung; từ “đăng ký thi” chỉ hồ sơ của một thí sinh trong đợt; “chi tiết đăng ký” chỉ một lượt thi cụ thể của thí sinh.

## Yêu cầu và quy tắc nghiệp vụ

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
| BR-10 | Sau kỳ thi, trung tâm nhận kết quả và chứng chỉ từ đơn vị chấm, nhập thông tin để tiếp nhận tra cứu. | Kết quả và mã/ngày cấp chứng chỉ được liên kết cùng lượt thi. Cổng đạt đang là quy tắc cấu hình tạm của prototype vì đề không nêu ngưỡng hay điều kiện cấp; không tự sinh mã chứng chỉ thay đơn vị chấm. |
| BR-11 | Khách cá nhân nhận chứng chỉ tại trung tâm; khách đơn vị nhận qua bưu điện theo địa chỉ đăng ký ban đầu. | Tách kết quả/cấp chứng chỉ khỏi giao nhận; lưu snapshot địa chỉ và lịch sử bưu gửi. |
| BR-12 | Nhân viên cần biết trạng thái gửi email, giao chứng chỉ và xử lý ngoại lệ. | Lưu trạng thái thông báo, giao nhận, người thao tác, dấu thời gian và mã vận đơn. |

**Quy tắc tính giảm giá được đề xuất để mô hình hóa:** nếu khách hàng là đơn vị và có hơn 20 người thi duy nhất trong một đợt, áp dụng 10% trên phí thi đủ điều kiện. Tỷ lệ cao hơn 10% đến tối đa 15% chỉ được ghi nhận sau khi người có thẩm quyền phê duyệt và nhập lý do. Hệ thống không tự tăng mức giảm lên 15%. Nhóm cần xin xác nhận “tối đa 15%” là mức trần hay mức giảm cố định, và tập phí nào được giảm.

### Các giả định cần xác nhận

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

## Phân tích nghiệp vụ

### Tác nhân và thực thể nghiệp vụ

| Loại | Thành phần | Trách nhiệm / dữ liệu |
|---|---|---|
| Business worker | Nhân viên tiếp nhận | Tiếp nhận thông tin, kiểm tra hồ sơ, lập đợt đăng ký, kiểm tra yêu cầu gia hạn/chọn lịch mới, giao chứng chỉ tại quầy. |
| Business worker | Nhân viên điều phối | Xác nhận kỳ thi, phòng, sức chứa và giám thị; xếp lịch cho đơn vị; xử lý danh sách ngoại lệ. |
| Business worker | Nhân viên kế toán | Đối soát thanh toán, áp dụng/duyệt trợ giá, ghi nhận gia hạn và thu phí gia hạn nếu áp dụng. |
| Business worker | Nhân viên nhập liệu | Đối chiếu và nhập kết quả; xác nhận điều kiện cấp chứng chỉ. |
| External business actor | Đơn vị chấm thi | Gửi kết quả và hồ sơ chứng chỉ đến trung tâm; nằm ngoài tổ chức ACCI. |
| External business actor | Khách hàng cá nhân/đơn vị | Cung cấp danh sách, chọn lịch, thanh toán, yêu cầu gia hạn, nhận kết quả/chứng chỉ; nằm ngoài tổ chức ACCI. |
| Business entity | Khách hàng / người thi | Thông tin liên hệ khách hàng và định danh từng người dự thi. |
| Business entity | Đợt đăng ký / đăng ký thi / chi tiết đăng ký | Gom phí theo hồ sơ, liên kết người thi và từng lịch/loại thi. |
| Business entity | Kỳ thi / phòng / phân công giám thị | Lịch thi cụ thể, địa điểm, sức chứa và nhân sự coi thi. |
| Business entity | Thanh toán / biên nhận thu / phiếu dự thi / gia hạn | Giao dịch và biên nhận thu nội bộ, giấy báo dự thi và lịch sử đổi lịch; không mặc định biên nhận là hóa đơn thuế. |
| Business entity | Kết quả / chứng chỉ / giao nhận | Điểm, trạng thái đạt, số chứng chỉ, người nhận và vận chuyển. |

### Sơ đồ use case nghiệp vụ

![Sơ đồ use case nghiệp vụ ACCI: business worker và tác nhân bên ngoài được phân biệt](diagrams/vi/GD1-01.svg)

### BUC-01 Lập đợt đăng ký thi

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

### BUC-02 Thanh toán đợt đăng ký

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
6. Mỗi khoản thu thành công tạo một biên nhận nội bộ; chỉ khi tổng thu thành công đủ tổng phải trả mới đánh dấu đợt đã thanh toán. Sau đó gửi thông báo.

**Luồng thay thế / ngoại lệ**

- A1 — Đợt quá hạn hoặc đã hủy: không gắn khoản thu mới vào đợt cũ; hướng dẫn lập hồ sơ mới và xử lý khoản tiền đến muộn theo quy trình kế toán.
- A2 — Chuyển khoản sai số tiền/mã tham chiếu: lưu trạng thái chờ đối soát; chưa xác nhận thanh toán.
- A3 — Thanh toán một phần: ghi nhận số đã thu và số còn nợ; đợt vẫn chờ thanh toán trong hạn.
- A4 — Mức giảm vượt trần 15%: từ chối lưu; yêu cầu chỉnh lại.
- A5 — Không thanh toán đến hạn: tác vụ tự động chuyển đợt sang `DA_HUY`, hủy các lượt còn hiệu lực và trả chỗ; giữ nguyên lịch sử giao dịch.

### BUC-03 Xếp lịch, phát hành và gửi phiếu dự thi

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

### BUC-04 Gia hạn lịch thi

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
4. Nhân viên tiếp nhận gửi các lịch còn chỗ phù hợp để khách chọn; hệ thống kiểm tra lịch đã xác nhận, loại chứng chỉ và sức chứa.
5. Nhân viên tiếp nhận xác nhận lịch khách chọn, kiểm tra minh chứng nếu là trường hợp đặc biệt và chuyển hồ sơ cho kế toán ghi nhận.
6. Kế toán ghi nhận thông tin gia hạn; với trường hợp thông thường, kế toán thu phí theo chính sách trước khi hoàn tất.
7. Sau khi kế toán ghi nhận và hoàn tất khoản phí phải thu nếu có, hệ thống đánh dấu phiếu cũ không còn hiệu lực, cập nhật lượt thi sang kỳ mới và đưa vào hàng chờ cấp phiếu mới.

**Luồng thay thế / ngoại lệ**

- A1 — Yêu cầu dưới 24 giờ, phiếu không hiệu lực hoặc đã đủ hai lần: từ chối và nêu rõ điều kiện chưa đạt.
- A2 — Minh chứng thiếu/không hợp lệ: yêu cầu bổ sung hoặc chuyển sang quy trình thường nếu khách hàng đồng ý.
- A3 — Không có lịch phù hợp: chưa đổi lịch; khách chọn lịch khác hoặc đóng yêu cầu.
- A4 — Phí chưa thanh toán/đối soát thất bại: yêu cầu ở trạng thái chờ; phiếu hiện tại chưa bị thay.
- A5 — Hồ sơ không hợp lệ hoặc kế toán không thể ghi nhận: lưu lý do và thời điểm; không thay phiếu cũ, không tăng số lần gia hạn đã duyệt.

### BUC-05 Tiếp nhận kết quả và chứng chỉ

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

### BUC-06 Giao chứng chỉ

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

### Activity diagram nghiệp vụ

#### Lập đợt đăng ký

```mermaid
flowchart LR
    accTitle: Activity Lập Đợt Đăng Ký
    accDescr: Swimlane từ khách gửi thông tin qua nhân viên kiểm tra, điều phối lịch đơn vị, xác nhận sức chứa và tạo đợt cùng hạn thanh toán; có nhánh sửa thông tin và chọn lại lịch.

    subgraph customer[Khách hàng]
        a([Bắt đầu]) --> b[Gửi thông tin khách, thí sinh, loại thi và lịch mong muốn]
        g[Chọn lịch thay thế hoặc bổ sung thông tin]
        h[Xác nhận danh sách và lịch]
    end
    subgraph intake[Tiếp nhận]
        c[Kiểm tra dữ liệu và phân loại khách]
        e{Hồ sơ hợp lệ?}
        f[Yêu cầu sửa hoặc bổ sung]
        i[Tạo đợt, đăng ký từng thí sinh, chi tiết từng lượt]
        j[Gửi phiếu đăng ký và hướng dẫn thanh toán]
    end
    subgraph scheduling[Điều phối]
        d{Khách đơn vị?}
        k[Kiểm tra ngưỡng, phòng, sức chứa, giám thị]
        l{Có phương án phù hợp?}
        m[Đề xuất lịch khác hoặc chờ điều phối]
    end
    subgraph system[Hệ thống]
        n[Khóa và kiểm tra chỗ; tính phí; lưu địa chỉ snapshot và hạn]
        o([Kết thúc: CHỜ THANH TOÁN])
    end
    b --> c --> e
    e -- Không --> f --> g --> c
    e -- Có --> d
    d -- Không --> h
    d -- Có --> k --> l
    l -- Không --> m --> g
    l -- Có --> h
    h --> i --> n --> j --> o
```

#### Thanh toán và tự động hủy quá hạn

```mermaid
flowchart LR
    accTitle: Activity Thanh Toán Và Hết Hạn
    accDescr: Khách thanh toán và kế toán đối soát; hệ thống cập nhật số còn nợ, hoàn tất khi đủ tiền hoặc tác vụ thời gian hủy đợt quá hạn và trả lại chỗ.

    subgraph customer[Khách hàng]
        a([Bắt đầu]) --> b[Chọn tiền mặt hoặc chuyển khoản nếu là đơn vị]
        c[Thanh toán và cung cấp mã giao dịch]
    end
    subgraph accounting[Kế toán]
        d[Tra cứu đợt, đối chiếu số tiền và ưu đãi]
        e{Giao dịch hợp lệ?}
        f[Ghi nhận chờ đối soát hoặc thất bại]
    end
    subgraph system[Hệ thống]
        g[Lưu giao dịch và cập nhật tổng đã thu]
        h{Đã thu đủ?}
        i[Đánh dấu đợt đã thanh toán]
        j{Đã quá hạn?}
        k[Hủy đợt chưa thanh toán và trả chỗ]
        z([Kết thúc])
    end
    b --> c --> d --> e
    e -- Không --> f --> g
    e -- Có --> g
    g --> h
    h -- Có --> i --> z
    h -- Chưa --> j
    j -- Chưa --> b
    j -- Rồi --> k --> z
```

#### Phát hành phiếu dự thi

```mermaid
flowchart LR
    accTitle: Activity Phát Hành Phiếu Dự Thi
    accDescr: Job chạy tại mốc T trừ 14 ngày, lọc lượt đã thanh toán, kiểm tra lịch phòng và giám thị, tạo phiếu duy nhất và gửi email; các hồ sơ thiếu dữ liệu được chuyển xử lý ngoại lệ.

    subgraph timer[Tác vụ định kỳ]
        a([Bắt đầu tại mốc T−14]) --> b[Lấy kỳ thi đến hạn phát hành]
    end
    subgraph system[Hệ thống]
        c[Lọc lượt đã thanh toán, chưa hủy, chưa có phiếu hiệu lực]
        d{Lịch và dữ liệu hợp lệ?}
        e[Gán số báo danh và tạo phiếu dự thi]
        f[Gửi email và lưu trạng thái]
        g[Đưa hồ sơ vào danh sách ngoại lệ]
        h{Còn lượt cần xử lý?}
        i([Kết thúc])
    end
    subgraph coordinator[Điều phối]
        j[Kiểm tra phòng, sức chứa và giám thị]
    end
    b --> c --> j --> d
    d -- Có --> e --> f --> h
    d -- Không --> g --> h
    h -- Có --> c
    h -- Không --> i
```

#### Gia hạn lịch thi

```mermaid
flowchart LR
    accTitle: Activity Gia Hạn Lịch Thi
    accDescr: Tiếp nhận xác thực phiếu, kiểm tra thời hạn 24 giờ và giới hạn hai lần, chọn lịch đã xác nhận, rồi chuyển kế toán ghi nhận gia hạn và phí áp dụng. Nếu khoản phí chưa hoàn tất, phiếu hiện tại vẫn hiệu lực.

    subgraph customer[Khách hàng]
        a([Bắt đầu]) --> b[Gửi phiếu, lý do, lịch mới và minh chứng nếu có]
        c[Chọn lịch khác hoặc kết thúc yêu cầu]
    end
    subgraph intake[Tiếp nhận]
        d[Tra cứu và xác thực phiếu]
        e{Còn hiệu lực, ≥24 giờ, dưới 2 lần?}
        f[Từ chối và nêu lý do]
    end
    subgraph schedule_catalog[Danh mục lịch đã xác nhận]
        g[Tìm lịch cùng loại chứng chỉ còn chỗ]
        h{Lịch mới hợp lệ?}
    end
    subgraph accounting[Kế toán]
        i[Ghi nhận gia hạn và phí áp dụng]
        j{Đã ghi nhận và phí phải thu đã hoàn tất?}
        m[Chờ xử lý phí; giữ phiếu hiện tại còn hiệu lực]
    end
    subgraph system[Hệ thống]
        k[Lưu người tiếp nhận, kế toán và lịch sử; vô hiệu phiếu cũ]
        l[Cập nhật kỳ thi và đưa vào hàng chờ cấp phiếu mới]
        z([Kết thúc])
    end
    b --> d --> e
    e -- Không --> f --> z
    e -- Có --> g --> h
    h -- Không --> c --> z
    h -- Có --> i --> j
    j -- Không --> m --> z
    j -- Có --> k --> l --> z
```

#### Nhập kết quả và cấp chứng chỉ

```mermaid
flowchart LR
    accTitle: Activity Nhận Kết Quả Và Ghi Nhận Chứng Chỉ
    accDescr: Trung tâm nhận kết quả và chứng chỉ từ đơn vị chấm; nhân viên đối chiếu số báo danh, lượt thi và ghi lại mã/ngày cấp trên chứng chỉ thực nhận. Quy tắc đạt và hồ sơ hiện là giả định cấu hình cần xác nhận.

    subgraph exam_center[Đơn vị chấm thi]
        a([Bắt đầu]) --> b[Gửi kết quả và hồ sơ chứng chỉ]
    end
    subgraph data_entry[Nhập liệu]
        c[Đối chiếu người thi, số báo danh, kỳ thi]
        d{Dữ liệu khớp và hợp lệ?}
        e[Chuyển ngoại lệ để đối chiếu]
        f[Xác nhận điểm và kết quả]
    end
    subgraph system[Hệ thống]
        g{Đạt và đủ hồ sơ?}
        h[Lưu kết quả; ghi mã chứng chỉ]
        i[Lưu kết quả không đạt hoặc chờ hồ sơ]
        j[Gửi thông báo kết quả]
        z([Kết thúc])
    end
    b --> c --> d
    d -- Không --> e --> z
    d -- Có --> f --> g
    g -- Không --> i --> j --> z
    g -- Có --> h --> j --> z
```

#### Giao chứng chỉ

```mermaid
flowchart LR
    accTitle: Activity Giao Chứng Chỉ
    accDescr: Khi chứng chỉ sẵn sàng, nhân viên xác định loại khách; cá nhân xác thực và ký nhận tại quầy, đơn vị nhận qua bưu điện theo địa chỉ snapshot; hệ thống lưu từng sự kiện giao nhận.

    subgraph employee[Tiếp nhận]
        a([Bắt đầu]) --> b[Tra cứu và xác minh chứng chỉ]
        c{Chứng chỉ đã sẵn sàng?}
        d[Thông báo trạng thái chờ; chưa giao]
        e{Khách cá nhân?}
        f[Xác thực người nhận hoặc giấy ủy quyền]
        g[Ghi nhận ký nhận tại quầy]
        h[Lấy địa chỉ snapshot và thông tin vận chuyển]
        i{Đủ địa chỉ và mã vận đơn?}
        j[Yêu cầu bổ sung; chưa xác nhận gửi]
    end
    subgraph customer[Khách hàng]
        k[Đến nhận hoặc xác nhận người được ủy quyền]
        l[Đơn vị nhận thông báo gửi]
    end
    subgraph system[Hệ thống]
        m[Lưu sự kiện giao nhận và trạng thái]
        n[Gửi thông báo; lưu dấu thời gian]
        z([Kết thúc])
    end
    b --> c
    c -- Không --> d --> z
    c -- Có --> e
    e -- Có --> k --> f --> g --> m
    e -- Không --> h --> i
    i -- Không --> j --> z
    i -- Có --> l --> m
    m --> n --> z
```

### Đối tượng nghiệp vụ và lớp mức phân tích

Các lớp dưới đây mô tả khái niệm nghiệp vụ độc lập với giao diện, cơ sở dữ liệu và ngôn ngữ lập trình. `DotDangKy` giữ dữ liệu chung của khoản phí/địa chỉ nhận; `DangKyThi` là quan hệ giữa một đợt và một thí sinh; `ChiTietDangKy` phân biệt mỗi kỳ thi cụ thể.

**Object diagram tại một thời điểm:** đợt `DOT-0142` của một khách hàng đơn vị có một thí sinh mẫu, một lượt thi đã thanh toán, một phiếu dự thi đã phát hành và một giao dịch. Đây là snapshot minh họa; mỗi hình chữ nhật biểu diễn một đối tượng cụ thể thay vì một lớp tổng quát.

```mermaid
flowchart LR
    accTitle: Object Diagram Một Đợt Đã Thanh Toán
    accDescr: Snapshot gồm khách hàng đơn vị, đợt đăng ký, thí sinh, đăng ký thi, chi tiết đăng ký, kỳ thi, thanh toán và phiếu dự thi.

    kh01[[kh01 : KhachHang<br/>loai = DON_VI<br/>ten = Trung tam Vi du]]
    dot01[[dot01 : DotDangKy<br/>ma = DOT-0142<br/>trangThai = DA_THANH_TOAN]]
    nt01[[nt01 : NguoiThi<br/>ma = NT-023<br/>hoTen = Thi sinh A]]
    dk01[[dk01 : DangKyThi<br/>ma = DK-055]]
    ct01[[ct01 : ChiTietDangKy<br/>ma = CT-101<br/>trangThai = DA_XAC_NHAN]]
    ky01[[ky01 : KyThi<br/>ma = KY-028<br/>loai = Anh ngu B1]]
    tt01[[tt01 : ThanhToan<br/>ma = TT-208<br/>soTien = 300000]]
    pdt01[[pdt01 : PhieuDuThi<br/>soBaoDanh = B1028<br/>trangThai = HIEU_LUC]]

    kh01 --> dot01
    dot01 --> dk01
    nt01 --> dk01
    dk01 --> ct01
    ct01 --> ky01
    dot01 --> tt01
    ct01 --> pdt01
```

```mermaid
classDiagram
    accTitle: Lớp Phân Tích Nghiệp Vụ ACCI
    accDescr: Các lớp nghiệp vụ cốt lõi và quan hệ giữa khách hàng, đợt đăng ký, thí sinh, lượt thi, kỳ thi, phiếu dự thi, gia hạn, kết quả, chứng chỉ, thanh toán và giao nhận.

    class KhachHang {
        +MaKH
        +LoaiKH
        +TenLienHe
        +Email
        +SoDienThoai
    }
    class DotDangKy {
        +MaDot
        +ThoiDiemTao
        +HanThanhToan
        +DiaChiNhanCCSnapshot
        +TrangThai
    }
    class NguoiThi {
        +MaNT
        +HoTen
        +NgaySinh
        +Email
    }
    class DangKyThi {
        +MaDK
        +TrangThai
    }
    class ChiTietDangKy {
        +MaCTDK
        +LePhi
        +TrangThai
    }
    class KyThi {
        +MaKy
        +NgayThi
        +GioBatDau
        +GioKetThuc
    }
    class ThanhToan {
        +MaTT
        +SoTien
        +PhuongThuc
        +TrangThai
    }
    class PhieuDuThi {
        +MaPDT
        +SoBaoDanh
        +TrangThaiHieuLuc
    }
    class GiaHanThi {
        +MaGH
        +LanSo
        +LyDo
        +Phi
        +TrangThai
    }
    class KetQuaThi {
        +MaKQ
        +Diem
        +XepLoai
        +Dat
    }
    class ChungChi {
        +MaCC
        +SoChungChi
        +NgayCap
        +TrangThai
    }
    class GiaoNhanChungChi {
        +MaGN
        +KenhGiao
        +MaVanDon
        +TrangThai
    }

    KhachHang "1" --> "0..*" DotDangKy : tao
    DotDangKy "1" --> "1..*" DangKyThi : gom
    NguoiThi "1" --> "0..*" DangKyThi : duoc dang ky
    DangKyThi "1" --> "1..*" ChiTietDangKy : co luot
    KyThi "1" --> "0..*" ChiTietDangKy : tiep nhan
    DotDangKy "1" --> "0..*" ThanhToan : duoc thu
    ChiTietDangKy "1" --> "0..*" PhieuDuThi : phat hanh
    ChiTietDangKy "1" --> "0..*" GiaHanThi : co yeu cau
    ChiTietDangKy "1" --> "0..1" KetQuaThi : co ket qua
    KetQuaThi "1" --> "0..1" ChungChi : tao neu dat
    ChungChi "1" --> "0..*" GiaoNhanChungChi : co lich su
```

## Phân tích hệ thống

### Ranh giới, tác nhân và use case hệ thống

Ứng dụng ACCI là hệ thống nội bộ. `Khách hàng` là tác nhân nghiệp vụ, không phải tác nhân trực tiếp của hệ thống trong bản hiện tại vì đề chỉ nói khách gửi thông tin trực tiếp hoặc email, chưa mô tả tài khoản/cổng khách hàng. Các tác nhân trực tiếp: nhân viên tiếp nhận, kế toán, điều phối, nhập liệu; hệ thống email và bộ lập lịch là tác nhân ngoài khi gửi thư/chạy định kỳ.

![Sơ đồ use case hệ thống ACCI với tác nhân, ranh giới hệ thống và các chức năng SUC-01–08](diagrams/vi/GD1-10.svg)

`SUC-01` là lập đợt/chi tiết đăng ký và đặt hạn thanh toán. `SUC-05` là phát hành phiếu dự thi tại T−14; hai chức năng có mục tiêu, điều kiện và thời điểm kích hoạt riêng. Không dùng luồng phát hành phiếu dự thi để thay cho lập phiếu đăng ký.

### Đặc tả use case hệ thống

#### SUC-01 Lập đợt đăng ký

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

#### SUC-02 Ghi nhận thanh toán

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

#### SUC-03 Tự động hủy đợt quá hạn

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Tác vụ định kỳ |
| Tác nhân hỗ trợ | Nhân viên tiếp nhận/kế toán nhận danh sách hủy |
| Kích hoạt | Job chạy định kỳ và tìm `HanThanhToan < thời điểm hiện tại`. |
| Tiền điều kiện | Có đợt `CHO_THANH_TOAN` đến hạn hoặc quá hạn. |
| Hậu điều kiện | Đợt được đánh dấu hủy; chi tiết chưa thi được hủy và chỗ được trả lại; lịch sử giữ nguyên. |

**Luồng chính:** tìm đợt chờ thanh toán quá hạn → khóa bản ghi để tránh tranh chấp → kiểm tra lại trạng thái/số tiền đã thu → nếu chưa đủ tiền thì hủy đợt và các chi tiết còn hoạt động → cập nhật sức chứa → ghi nhật ký hệ thống → gửi thông báo hủy.

**Luồng phụ/ngoại lệ:** đã thanh toán đủ thì bỏ qua; có thanh toán một phần thì tạo tác vụ kế toán xử lý khoản đã thu theo chính sách, không âm thầm xóa giao dịch; job bị lỗi giữa chừng thì có thể chạy lại idempotent theo mã đợt.

#### SUC-04 Xếp lịch thi, phòng và giám thị

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên điều phối |
| Kích hoạt | Đơn vị đề xuất lịch riêng hoặc nhân viên điều phối cập nhật lịch. |
| Tiền điều kiện | Có nhu cầu thi, thời gian mong muốn và danh sách thí sinh. |
| Hậu điều kiện | Kỳ thi và phân công được xác nhận; không có trùng phòng/giám thị hoặc vượt sức chứa. |

**Luồng chính:** chọn khoảng thời gian → nhập/kiểm tra kỳ thi và loại đánh giá → xem số thí sinh → chọn phòng → hệ thống kiểm tra sức chứa và chồng lấn thời gian → chọn nhân viên coi thi → hệ thống kiểm tra xung đột phân công → điều phối xác nhận → lưu lịch/phòng/giám thị và gửi phương án cho khách.

**Luồng phụ/ngoại lệ:** thiếu phòng/giám thị thì chưa xác nhận; hai lịch tranh chỗ thì khóa và kiểm tra lại khi lưu; không đủ sĩ số đơn vị thì đề xuất ghép kỳ hoặc lịch khác.

#### SUC-05 Phát hành phiếu dự thi

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Tác vụ định kỳ hoặc nhân viên điều phối |
| Tác nhân hỗ trợ | Dịch vụ email |
| Kích hoạt | Tại T−14 ngày trước kỳ thi; nhân viên có thể chạy lại cho hồ sơ ngoại lệ. |
| Tiền điều kiện | Kỳ thi đã xác nhận; lượt đã thanh toán; phòng và giờ cụ thể đã có. |
| Hậu điều kiện | Mỗi lượt đủ điều kiện có một phiếu hiệu lực và trạng thái email được lưu. |

**Luồng chính:** lấy danh sách đến hạn → lọc lượt thanh toán đủ, chưa hủy, chưa có phiếu hiệu lực → đối chiếu người thi và lịch/phòng → cấp số báo danh duy nhất → tạo phiếu dự thi liên kết `ChiTietDangKy` → gửi email → ghi log gửi thành công/thất bại.

**Luồng phụ/ngoại lệ:** chưa thanh toán/đã hủy thì bỏ qua; thiếu dữ liệu/địa điểm thì đẩy danh sách ngoại lệ; email lỗi thì không tạo phiếu mới khi gửi lại; job chạy lại chỉ chọn bản ghi còn thiếu phiếu hoặc thiếu thông báo.

#### SUC-06 Xử lý gia hạn

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Kế toán; dịch vụ email; lịch thi đã xác nhận |
| Kích hoạt | Nhân viên lập yêu cầu dựa trên mã phiếu và dữ liệu khách cung cấp. |
| Tiền điều kiện | Phiếu đang hiệu lực; thời điểm yêu cầu không muộn hơn `GioBatDau − 24 giờ`; số gia hạn đã duyệt < 2. |
| Hậu điều kiện | Yêu cầu được duyệt/từ chối có người và lý do; nếu duyệt thì lượt gắn kỳ mới và chờ phiếu mới. |

**Luồng chính:** tiếp nhận tra cứu phiếu và xác minh người thi → hệ thống kiểm tra mốc 24 giờ/số lần và hiển thị lịch đã xác nhận còn chỗ → khách chọn lịch → tiếp nhận kiểm tra minh chứng (nếu thuộc trường hợp đặc biệt), cập nhật yêu cầu và chuyển cho kế toán → kế toán ghi nhận gia hạn, thu phí nếu là trường hợp thường → hệ thống lưu lịch sử, thay phiếu cũ, cập nhật kỳ mới và đưa vào hàng chờ phát hành.

**Luồng phụ/ngoại lệ:** không đạt điều kiện thì tiếp nhận từ chối và nêu lý do; không có lịch thì giữ nguyên phiếu; minh chứng chưa đủ thì yêu cầu bổ sung; phí chưa đủ thì chưa đổi lịch/phiếu; yêu cầu bị từ chối hoặc hủy trước khi kế toán ghi nhận không tăng bộ đếm; hủy sau khi đã ghi nhận không xóa lần đã sử dụng.

#### SUC-07 Nhập kết quả và ghi nhận chứng chỉ

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên nhập liệu |
| Tác nhân hỗ trợ | Đơn vị chấm thi; dịch vụ email |
| Kích hoạt | Nhân viên nhập lô kết quả nhận từ đơn vị chấm. |
| Tiền điều kiện | Kỳ thi tồn tại; có tệp/kết quả từ nguồn được xác định. |
| Hậu điều kiện | Kết quả liên kết đúng lượt; thông tin chứng chỉ do đơn vị chấm gửi được ghi nhận với mã duy nhất ở trạng thái chờ giao khi thỏa quy tắc cấu hình. |

**Luồng chính:** tải/nhập danh sách → kiểm tra cấu trúc và trường bắt buộc → đối chiếu số báo danh với phiếu/kỳ thi/thí sinh → kiểm tra trùng và miền điểm → nhân viên duyệt dữ liệu → lưu kết quả → áp dụng quy tắc đạt đang cấu hình → đối chiếu chứng chỉ nhận từ đơn vị chấm → lưu đúng mã/ngày cấp và trạng thái chờ giao → ghi trạng thái thông báo.

**Luồng phụ/ngoại lệ:** không khớp thì đưa vào hàng đợi đối chiếu; điểm không hợp lệ thì không xác nhận; không đạt theo quy tắc demo thì lưu kết quả nhưng chưa cho bàn giao chứng chỉ; thiếu hồ sơ/mã chứng chỉ thì giữ trạng thái chờ bổ sung; không được tự tạo số thay cho đơn vị chấm.

#### SUC-08 Giao chứng chỉ

| Thuộc tính | Đặc tả |
|---|---|
| Tác nhân chính | Nhân viên tiếp nhận |
| Tác nhân hỗ trợ | Dịch vụ email; bộ kết nối vận chuyển nếu được tích hợp |
| Kích hoạt | Nhân viên tra cứu chứng chỉ đã sẵn sàng. |
| Tiền điều kiện | Chứng chỉ tồn tại, chưa giao và khách nhận được xác thực. |
| Hậu điều kiện | Lưu sự kiện giao nhận và trạng thái cuối/đang vận chuyển. |

**Luồng chính:** tìm chứng chỉ → kiểm tra sẵn sàng/chưa giao → xác định loại khách → khách cá nhân: xác thực người nhận/ủy quyền, ghi nhận ký nhận tại quầy → khách đơn vị: lấy địa chỉ snapshot ban đầu, nhập hãng vận chuyển/mã vận đơn/ngày gửi → lưu lịch sử → gửi thông báo.

**Luồng phụ/ngoại lệ:** chưa sẵn sàng thì không cho giao; người nhận/ủy quyền không hợp lệ thì từ chối; thiếu địa chỉ snapshot/mã vận đơn thì chưa xác nhận gửi; bưu gửi thất lạc/hoàn trả thì tạo sự kiện xử lý tiếp theo, không ghi đè trạng thái cũ.

## Truy vết và tiêu chí chấp nhận phân tích

### Ma trận truy vết yêu cầu

| Yêu cầu | Nghiệp vụ | Use case hệ thống | Dữ liệu chính | Màn hình / kiểm soát |
|---|---|---|---|---|
| BR-01, BR-02 đăng ký cá nhân/nhiều thí sinh/nhiều lượt | BUC-01 | SUC-01 | KhachHang, DotDangKy, NguoiThi, DangKyThi, ChiTietDangKy | UI-01 kiểm tra trùng và hiển thị từng lượt |
| BR-03 lịch riêng, phòng, giám thị | BUC-01, BUC-03 | SUC-04 | KyThi, PhongThi, PhanCongPhong, NhanVien, PhanCongGiamThi | UI-03 chặn sức chứa và xung đột |
| BR-04 thanh toán, chuyển khoản đơn vị | BUC-02 | SUC-02 | ThanhToan, BienNhanThu, DotDangKy | UI-02 đối soát, phát hành biên nhận nội bộ và giữ lịch sử |
| BR-05 hạn ba ngày/hủy | BUC-02 | SUC-03 | DotDangKy, ChiTietDangKy, ThanhToan | UI-02 hiển thị hạn; job hủy idempotent |
| BR-06 giảm giá đơn vị >20 | BUC-02 | SUC-02 | DotDangKy, PheDuyetGiamGia, ThamSoChinhSach | UI-02 hiển thị số đếm, tỷ lệ được duyệt, người duyệt và lý do |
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

### Quyết định còn mở

| Chủ đề | Mô hình tạm dùng | Cần xác nhận trước khi triển khai |
|---|---|---|
| Hạn ba ngày | Tạm tính 72 giờ từ lúc xác nhận đợt. | Tính liên tục hay theo ngày lịch; thời điểm bắt đầu; cách xử lý ngày nghỉ. |
| Giảm giá | Đơn vị trên 20 người: mặc định 10%; trên 10% đến 15% cần duyệt. | 15% là trần hay mức cố định; phí nào được giảm; ai có quyền duyệt. |
| Phát hành muộn | Hồ sơ thanh toán sau T−14 vào hàng đợi ngoại lệ. | Cho phát hành ngay hay chuyển sang kỳ khác. |
| Gia hạn | Tạm đếm tối đa hai lần trên chuỗi lượt thi; trường hợp đặc biệt có minh chứng không thu phí theo cách đọc đề; trường hợp thường thu phí. | Xác nhận hai lần tính trên lượt/chuỗi phiếu hay từng phiếu; chốt mức phí thường, loại minh chứng và cách đếm yêu cầu bị từ chối. |
| Kết quả | Ngưỡng đạt là tham số theo loại chứng chỉ. | Thang điểm, ngưỡng đạt, thời gian công bố và điều kiện hồ sơ. |
| Lịch đơn vị | Sức chứa, sĩ số tối thiểu và tỷ lệ giám thị là tham số. | Các giá trị cụ thể và cách ghép lịch. |

### Sổ quyết định và kiểm soát thay đổi

Mỗi quyết định được ghi mã, nội dung, lựa chọn, lý do, người đề xuất, người duyệt, ngày hiệu lực và các mã BR/FR/SUC bị ảnh hưởng. Khi thay đổi chính sách, cần rà lại activity, đặc tả, schema, sequence, giao diện, ca kiểm thử và tài liệu hướng dẫn; không chỉ sửa một sơ đồ riêng lẻ.



## Phụ lục A — Sơ đồ lưu từ bản nộp GĐ1

> Các hình dưới đây được trích nguyên trạng từ báo cáo GĐ1 đã nộp ban đầu để lưu vết và đối chiếu. Đây là tư liệu lịch sử; khi có khác biệt, các sơ đồ đã cập nhật trong phần nội dung chính và đặc tả hiện hành là căn cứ sử dụng.

### A.1 Use case nghiệp vụ trong bản nộp ban đầu

![Sơ đồ use case nghiệp vụ trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-business-use-cases.png)

### A.2 Các activity diagram trong bản nộp ban đầu

![Bốn activity diagram trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-activity-diagrams.png)

### A.3 Object diagram trong bản nộp ban đầu

![Object diagram trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-object-diagram.png)

### A.4 Use case hệ thống trong bản nộp ban đầu

![Sơ đồ use case hệ thống trích từ báo cáo GĐ1 ban đầu](diagrams/original/gd1/GD1-original-system-use-case.png)

## Tài liệu tham chiếu

Đề bài PTTK HTTT: [`../DOAN_PTTKHTTT.pdf`](../DOAN_PTTKHTTT.pdf); báo cáo giai đoạn 1: [`GD1.pdf`](GD1.pdf); báo cáo giai đoạn 2: [`GĐ2.pdf`](G%C4%902.pdf); mô tả project: [`../README.md`](../README.md); mẫu báo cáo môn học: [`../Mau bao cao do an_UPDATE.docx`](../Mau%20bao%20cao%20do%20an_UPDATE.docx).
