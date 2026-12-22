# EduInsight

[Mở báo cáo trực tuyến](https://trantrungduc17112007.github.io/EduInsight/) · [Xem mã máy chủ Flask](app.py) · [Xem giao diện](static/dashboard.js)

EduInsight giúp cố vấn học tập so sánh kết quả hai học kỳ. Có 4.244 người đăng ký cả hai kỳ. Trong số đó, 496 người chưa qua môn nào ở cả hai kỳ. Kỳ 2 có 194 người mới vào nhóm và 42 người rời nhóm nên mức tăng ròng là 152 người.

![Báo cáo với bốn chỉ số tổng quan và hai biểu đồ](docs/images/tong-quan.png)

## Hai cách xem

- **GitHub Pages** phục vụ giao diện và 216 báo cáo JSON tạo trước từ Flask. Khi bấm Áp dụng, trình duyệt lấy báo cáo đúng với ba lựa chọn. Trang vẫn hoạt động khi máy cá nhân tắt. Phần vẽ biểu đồ dùng Highcharts 12.4.0 từ jsDelivr.
- **Chạy Flask** để tính trực tiếp từ CSV với từng truy vấn GET. Dùng bản này khi trình bày máy chủ và API. Có thể thử [báo cáo nhóm bỏ học tại máy](http://127.0.0.1:8080/api/students?status=Dropout) khi máy chủ đang chạy.

## Mở lại sau khi cài đặt

Mở PowerShell trong thư mục có app.py, chạy lệnh sau. Cửa sổ này cần mở trong suốt buổi trình diễn.

````powershell
.\.venv\Scripts\python.exe app.py
````

Dùng Ctrl+L trong trình duyệt và vào [báo cáo trên máy](http://127.0.0.1:8080/). Khi học xong, trở lại PowerShell rồi nhấn Ctrl+C. Mở tệp HTML trực tiếp sẽ thiếu máy chủ. Đường dẫn trên chỉ hoạt động khi Flask đang chạy.

## Cài lần đầu sau khi giải nén

1. Tải mã trên nhánh main rồi giải nén vào thư mục riêng. Không chép đè lên bản đang học. Cài Python 3.14 bản 64 bit cho Windows nếu máy chưa có. Bản kiểm tra dùng 3.14.7.
2. Mở thư mục chứa `app.py` trong Explorer. Nhấn Alt+D, gõ `powershell` và Enter. Kiểm tra bằng `Get-Location`. Cần mạng khi cài gói và chuẩn bị dữ liệu lần đầu.
3. Chạy lần lượt các lệnh sau. Dùng trực tiếp Python của môi trường riêng nên không phải đổi chính sách thực thi PowerShell.

````powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe prepare.py
.\.venv\Scripts\python.exe app.py
````

Nếu không có trình khởi chạy `py` nhưng `python --version` trả Python 3.14, thay `py -3.14` bằng `python`. Ứng dụng không cần tài khoản hoặc tệp cấu hình .env. Không sao chép .venv giữa các máy.

## Dùng thử trong hai phút

- Trang đầu hiển thị 4.424 sinh viên. Nhấn Tab đến Tới bộ lọc, Enter rồi Tab vào Trạng thái học tập. Nhấn End để chọn Đã bỏ học. Tab qua hai ô tiếp theo đến Áp dụng và Enter. Kết quả là 1.421 người.
- Chọn các điều kiện rồi **Áp dụng**. Dòng dưới biểu mẫu ghi phạm vi báo cáo đã tải. Nút **Đặt lại** xóa cả ba lựa chọn. Chọn mã 33 và Có học bổng để thử khi không có kết quả.
- Nút tên chuỗi bật hoặc tắt phần vẽ. **Xem bảng số liệu** mở các con số tương đương. **Tải ảnh PNG** lưu biểu đồ đang xem. **Xuất CSV** ở đầu trang lưu sáu bảng tổng hợp theo bộ lọc đã áp dụng, kể cả chuỗi đang ẩn. Trong Excel hãy nhập CSV theo UTF-8, dấu phẩy, dạng văn bản để giữ dấu phân cách kiểu Việt.
- [Ảnh phân tích hai kỳ](docs/images/hai-ky.png) minh họa bảng tổng hợp đi kèm biểu đồ.

## Khắc phục nhanh

- Không vào được trang. Xem cửa sổ Flask có còn báo địa chỉ 127.0.0.1 cổng 8080. Nếu đã chạy một lần thì dùng cửa sổ đó. Không đóng tiến trình lạ chiếm cổng. Có thể chạy `.\.venv\Scripts\python.exe -m flask --app app run --port 8081` và mở cổng 8081 trên cùng máy.
- Thiếu thư viện. Kiểm tra đúng thư mục và chạy lại bước cài gói bằng chính Python của .venv.
- Báo lỗi CSV. Kiểm tra tệp data/students_dropout_academic_success.csv. Lệnh prepare.py giữ nguyên tệp có sẵn. Dùng một thư mục mới nếu cần tải lại bản UCI.
- Mất Internet. Sau bước chuẩn bị, Flask phục vụ cả dữ liệu lẫn thư viện trên máy. Sử dụng địa chỉ cục bộ để tiếp tục.

## Tạo lại bản trình diễn

Chạy `.\.venv\Scripts\python.exe build_pages.py` trong thư mục dự án đã chuẩn bị. Dùng thư mục đầu ra site mới, không ghi đè bộ báo cáo cũ. Mỗi tên tệp ghép trạng thái, mã chương trình và mã học bổng theo thứ tự này. Từ all đại diện cho lựa chọn tất cả. Khi thay đổi công thức hay dữ liệu, tạo lại toàn bộ báo cáo trước khi đăng bản mới.

## Nguồn và quyền sử dụng

Bài tập cá nhân Python for Everyone, MindX. AI hỗ trợ lập trình và kiểm tra. Dữ liệu tham khảo của Realinho, V., Vieira Martins, M., Machado, J. và Baptista, L. (2021), [Predict Students' Dropout and Academic Success](https://doi.org/10.24432/C5MC89), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lệnh prepare.py lấy chín cột, đổi tên Target thành target và làm tròn điểm đến 8 chữ số thập phân theo bản thực hành. Không công bố CSV của lớp. Các chỉ số mô tả mối liên hệ trong dữ liệu và không chứng minh nguyên nhân bỏ học.

Thư viện [Highcharts](https://www.highcharts.com/education/) được dùng cho bài học phi thương mại. Ba tệp trình duyệt được tải từ gói của Highsoft khi chạy prepare.py. Không kèm bản sao thư viện trong kho.
