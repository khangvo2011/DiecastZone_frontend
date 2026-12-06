# DiecastZone

Frontend cửa hàng mô hình diecast, xây dựng bằng React, Vite, React Router và Tailwind CSS. Ứng dụng lấy dữ liệu danh mục/sản phẩm từ Shop API, hỗ trợ đăng ký/đăng nhập, giỏ hàng và các thao tác đơn hàng theo Postman collection.

## Yêu cầu

- Node.js và npm
- Shop API đang chạy. Postman collection mẫu dùng địa chỉ `http://localhost:3000`

## Cài đặt và chạy

Mở PowerShell tại thư mục dự án:

```powershell
npm install
npm run dev
```

Mở URL Vite hiển thị trong terminal (thường là `http://localhost:5173`). Để tạo bản build production hoặc chạy kiểm tra:

```powershell
npm run build
npm run preview
npm run lint
```

## Cấu hình API

Frontend mặc định gọi API tại `http://localhost:3000`. Nếu backend chạy ở địa chỉ khác, tạo file `.env` tại thư mục gốc:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Khởi động lại Vite sau khi đổi biến môi trường. Backend cần bật CORS cho origin của frontend, đồng thời kết nối cơ sở dữ liệu và cấu hình các dịch vụ mà backend yêu cầu. Chạy backend riêng theo hướng dẫn của dự án Shop API; file Postman collection chỉ mô tả request, không chứa mã nguồn backend.

## Hạng mục đã thực hiện

- Thiết lập ứng dụng React/Vite, điều hướng các trang bằng React Router và giao diện responsive.
- Tải danh sách sản phẩm và danh mục từ `GET /products`, `GET /categories`; tải chi tiết bằng `GET /products/:id`.
- Trang chủ hiển thị các sản phẩm mới nhất; trang sản phẩm có lọc danh mục và sắp xếp theo giá/ngày tạo.
- Trạng thái tải dữ liệu, lỗi API và nút thử tải lại; xử lý phản hồi JSON và lỗi HTTP.
- Đăng ký tài khoản qua `POST /auth/register` với họ tên, email, mật khẩu và số điện thoại.
- Đăng nhập qua `POST /auth/login`, xác thực phiên bằng `GET /auth/me`; access token JWT được lưu trong `localStorage` và gửi dưới dạng Bearer token.
- Thêm sản phẩm vào giỏ hàng, thay đổi số lượng/xóa sản phẩm; dữ liệu giỏ hàng được lưu trên trình duyệt.
- Tạo đơn qua `POST /orders` với danh sách `productId`/`quantity`, thông tin giao hàng và phương thức thanh toán. Giá/tồn kho do backend kiểm tra.
- Trang đơn hàng lấy danh sách của user qua `GET /orders/mine`, xem chi tiết qua `GET /orders/:id`, và hủy đơn pending qua `PATCH /orders/:id/cancel`.
- Trang quản trị kiểm tra role admin qua `/auth/me`, có Dashboard, CRUD sản phẩm, xem/thêm danh mục, cập nhật trạng thái đơn hàng và tải đơn có phân trang/lọc.
- Mục Users trong trang quản trị thông báo chưa tích hợp vì tài liệu API chưa cung cấp endpoint quản lý người dùng.
- Các trang giao diện hiện có: Trang chủ, danh sách/chi tiết sản phẩm, giới thiệu, đăng nhập/đăng ký, quản trị Dashboard/sản phẩm/danh mục/người dùng/đơn hàng, giỏ hàng, thanh toán, xác nhận đơn và lịch sử đơn hàng.

## API chưa nối vào giao diện

API cập nhật/xóa danh mục và API quản lý người dùng chưa được mô tả trong `HUONG_DAN_KET_NOI_FE.md`, vì vậy chưa có thao tác tương ứng trong giao diện. Trang xác nhận đơn riêng (`/pages/checkout-review.html`) hiện vẫn là giao diện mẫu; luồng checkout đang gửi đơn trực tiếp.

## Các đường dẫn trang

- `/pages/home.html` — Trang chủ
- `/pages/product.html` — Danh sách sản phẩm
- `/pages/productDetail.html?id=<productId>` — Chi tiết sản phẩm
- `/pages/about.html` — Giới thiệu
- `/pages/LoginRegister.html` — Đăng nhập / đăng ký
- `/pages/admin1.html` — Giao diện quản trị
- `/pages/cart.html` — Giỏ hàng
- `/pages/checkout.html` — Thanh toán
- `/pages/checkout-review.html` — Xác nhận đơn
- `/pages/order-status.html` — Đơn hàng của tôi
