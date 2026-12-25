# Behind the Christmas Door

Trang thiệp Giáng Sinh tương tác gồm hiệu ứng mở cửa 3D, ông già Noel cưỡi xe tuần lộc bay ra từ cổng ánh sáng và chuyển sang bức thư giấy cổ điển kèm nhạc hộp nhạc.

## Cấu trúc thư mục

* `index.html`: Nội dung trang thiệp và các khung ảnh.
* `style.css`: Giao diện, hiệu ứng cửa mở 3D, Polaroid và bố cục responsive.
* `script.js`: Xử lý hiệu ứng mờ sang nét cho ảnh nền, bụi sao, nhạc hộp nhạc và chuyển động bay.
* `ui/`: Chứa `market.webp`, `market-blur.webp`, `door.webp`, `santa.png`.
* `photos/`: Chứa 3 ảnh kỷ niệm `1.webp`, `2.webp`, `3.webp`.

## Cách mở

Mở trực tiếp `index.html` trên trình duyệt hoặc chạy qua Live Server trong VS Code.

## Gallery

Các khung ảnh Polaroid trong bức thư sử dụng 3 ảnh đặt trong thư mục `photos/`:

* `photos/1.webp` — Khung ảnh ngang chính (tỉ lệ 16:10), nằm giữa bức thư với chú thích "Một đêm Giáng Sinh đầy ánh sáng."
* `photos/2.webp` — Khung ảnh nhỏ bên trái (tỉ lệ 4:3) với chú thích "Ấm áp đêm đông"
* `photos/3.webp` — Khung ảnh nhỏ bên phải (tỉ lệ 4:3) với chú thích "Chút ngọt ngào"

Khi di chuột vào từng ảnh, khung Polaroid sẽ tự động xoay thẳng lại và phóng nhẹ.

## Tùy chỉnh

* **Lời chúc:** Sửa nội dung trong thẻ `<article class="parchment-letter">` của file `index.html` (ngày tháng, lời chào, nội dung thư, chú thích ảnh và chữ ký).
* **Ảnh kỷ niệm:** Thay thế 3 file trong thư mục `photos/` giữ đúng tên file (`1.webp`, `2.webp`, `3.webp`) và tỉ lệ tương ứng để tránh bị cắt hình.
* **Vị trí cánh cửa:** Điều chỉnh `top`, `left`, `width`, `height` trong `.door-frame-wrap` ở file `style.css` nếu thay ảnh nền khác.

## Ghi chú

* Nhạc nền mặc định tắt do chính sách trình duyệt; nhấn nút **Âm thanh: tắt** ở góc trên bên phải để bật.
* Nhấn nút **Bỏ qua** để xem thẳng bức thư, hoặc **Xem lại phép màu** ở cuối trang để chạy lại hiệu ứng.

## Screenshots

* **Màn hình chính:** <img width="2560" height="1600" alt="image" src="https://github.com/user-attachments/assets/b6a79166-ed2b-43e2-aaab-33d76e3d3b3b" />
