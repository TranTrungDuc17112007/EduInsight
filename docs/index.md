# Hướng dẫn xem bài EduInsight

[Mở trang tương tác](https://trantrungduc17112007.github.io/EduInsight/) hoặc [chạy Flask theo hướng dẫn Windows](../README.md).

## Thử ba tình huống

1. Xem [tổng quan](images/tong-quan.png). Bỏ mọi điều kiện lọc để thấy 4.424 người. Chọn Đã bỏ học và Áp dụng để xem 1.421 người. Bảng Đăng ký và qua môn ghi 2.757 lượt qua trên 8.214 lượt đăng ký ở học kỳ 2.
2. Chọn Đã tốt nghiệp, mã 9500 và Có học bổng. Nhấn Áp dụng. Phạm vi thu hẹp còn 238 người. Xuất CSV và so số ở bảng với tệp tải về.
3. Chọn mã 33, Có học bổng. Khi không còn hồ sơ phù hợp, nhấn Đặt lại. Trong [bảng hai kỳ](images/hai-ky.png), cộng 496 và 194 để kiểm lại 690 sinh viên chưa qua môn nào ở kỳ 2.

## Kiểm tra ứng dụng

- [Máy chủ](../app.py) nhận yêu cầu GET, lọc dữ liệu và tính thống kê. Sau khi chạy Flask, thử `http://127.0.0.1:8080/api/students?status=Dropout`.
- [Giao diện](../static/dashboard.js) hiển thị biểu đồ, bảng tương ứng và trạng thái khi tải. Dùng Tab tới nút Xem bảng số liệu, Enter để mở và Space để bật hoặc tắt một chuỗi.
- [Chuẩn bị dữ liệu](../prepare.py) lấy chín cột từ UCI và tải Highcharts. [Tạo bản web](../build_pages.py) gọi Flask cho từng tổ hợp rồi ghi kết quả dạng JSON. GitHub Pages chỉ phục vụ các tệp đã tạo. Không cần chạy máy chủ cá nhân để xem bản này.
