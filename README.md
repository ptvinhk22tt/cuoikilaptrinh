<<<<<<< HEAD
# V Restaurant

Website đặt bàn và quản lý nhà hàng, gồm giao diện khách hàng và trang quản trị admin.

## Công Nghệ Sử Dụng

- Frontend: React, Vite, React Router DOM, Axios, Socket.IO Client
- Backend: Node.js, Express.js, MySQL2, Socket.IO, JWT, bcryptjs, CORS, dotenv
- Database: MySQL
- Công cụ database: MySQL Workbench

## Chức Năng Chính

### Khách hàng

- Xem trang chủ, giới thiệu, thực đơn và chi tiết món ăn.
- Đặt bàn online.
- Đăng ký, đăng nhập tài khoản khách hàng.
- Xem trạng thái đơn đặt bàn trong trang tài khoản.
- Nhận thông báo realtime khi admin xác nhận đặt bàn.
- Chat trực tiếp với admin.

### Admin

- Đăng nhập trang quản trị.
- Quản lý món ăn.
- Quản lý 30 bàn và trạng thái bàn thực tế.
- Quản lý đơn đặt bàn.
- Xác nhận hoặc hủy đơn đặt bàn.
- Quản lý tài khoản khách hàng.
- Chat realtime với khách hàng.
- Xem thống kê tổng quan.

## Cấu Trúc Thư Mục

```text
Restaurant_V/
├── client/              # Frontend React + Vite
├── server/              # Backend Node.js + Express
├── database/            # File SQL tạo database
│   └── restaurant.sql
├── package.json
└── README.md
```

## Cấu Hình Database

Backend đọc cấu hình database từ file `server/.env`.

Nếu chưa có file này, tạo file:

```text
server/.env
```

Nội dung mẫu:

```env
PORT=5002
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=restaurant
JWT_SECRET=restaurant_v_secret_key
```

Nếu MySQL Workbench của bạn kết nối MySQL bằng port hoặc mật khẩu khác, hãy sửa lại:

```env
DB_PORT=3306
DB_PASSWORD=mat_khau_mysql_cua_ban
```

Ví dụ nếu MySQL chạy ở port `3309`:

```env
DB_PORT=3309
```

## Import Cơ Sở Dữ Liệu Bằng MySQL Workbench

1. Mở **MySQL Workbench**.
2. Kết nối vào MySQL local của bạn.
3. Chọn **File > Open SQL Script**.
4. Mở file:

```text
database/restaurant.sql
```

5. Bấm biểu tượng tia sét **Execute** để chạy toàn bộ script.
6. Sau khi chạy xong, database `restaurant` sẽ được tạo cùng dữ liệu mẫu.

File SQL sẽ tạo các bảng chính:

- `users`: tài khoản admin và khách hàng.
- `menu_items`: danh sách món ăn.
- `restaurant_tables`: danh sách bàn.
- `reservations`: đơn đặt bàn.
- `contacts`: liên hệ khách hàng.

## Tài Khoản Admin Mẫu

```text
Email: admin@restaurantv.com
Password: password
```

## Cài Đặt Thư Viện

Cài thư viện backend:

```bash
cd server
npm install
```

Cài thư viện frontend:

```bash
cd client
npm install
```

Nếu đã có sẵn thư mục `node_modules`, có thể bỏ qua bước `npm install`.

## Chạy Backend

Mở terminal tại thư mục dự án, chạy:

```bash
cd server
npm run dev
```

Backend chạy tại:

```text
http://localhost:5002
```

Kiểm tra nhanh backend:

```text
http://localhost:5002
```

Nếu thấy thông báo API đang chạy là backend đã hoạt động.

## Chạy Frontend

Mở terminal khác, chạy:

```bash
cd client
npm run dev
```

Frontend chạy tại:

```text
http://localhost:5174
```

## Các Đường Dẫn Chính

```text
Trang khách hàng:     http://localhost:5174
Đặt bàn:              http://localhost:5174/reservation
Chat khách hàng:      http://localhost:5174/chat
Tài khoản khách hàng: http://localhost:5174/account

Admin login:          http://localhost:5174/admin/login
Admin dashboard:      http://localhost:5174/admin
Quản lý món ăn:       http://localhost:5174/admin/menu
Quản lý bàn:          http://localhost:5174/admin/tables
Quản lý đặt bàn:      http://localhost:5174/admin/reservations
Quản lý tài khoản:    http://localhost:5174/admin/customers
Chat admin:           http://localhost:5174/admin/chat
```

## API Chính

### Auth

```text
POST   /api/auth/login
POST   /api/auth/customer/login
POST   /api/auth/customer/register
GET    /api/auth/customers
DELETE /api/auth/customers/:id
```

### Menu

```text
GET    /api/menu
GET    /api/menu/:id
POST   /api/menu
PUT    /api/menu/:id
DELETE /api/menu/:id
```

### Bàn

```text
GET    /api/tables
POST   /api/tables
PUT    /api/tables/:id
DELETE /api/tables/:id
```

### Đặt Bàn

```text
GET    /api/reservations
GET    /api/reservations/my
POST   /api/reservations
PUT    /api/reservations/:id/status
DELETE /api/reservations/:id
```

### Liên Hệ Và Dashboard

```text
POST   /api/contact
GET    /api/dashboard/stats
```

## Kiểm Tra Build Frontend

```bash
cd client
npm run build
```

Nếu build thành công, frontend không có lỗi cú pháp nghiêm trọng.

## Ghi Chú Khi Chạy Dự Án

- Phải import database trước khi chạy backend.
- Phải chạy backend trước để frontend gọi API được.
- Nếu đổi port backend, cần sửa `baseURL` trong `client/src/services/api.js`.
- Nếu đổi port frontend, cần kiểm tra lại CORS trong `server/server.js`.
- Tính năng chat và thông báo xác nhận đặt bàn dùng Socket.IO, nên backend cần luôn chạy.

## Tóm Tắt Thuyết Trình

V Restaurant là hệ thống đặt bàn và quản lý nhà hàng. Frontend dùng React + Vite để xây dựng giao diện khách hàng và admin. Backend dùng Node.js + Express để cung cấp API, kết nối MySQL bằng mysql2. Hệ thống dùng JWT để xác thực, bcryptjs để mã hóa mật khẩu và Socket.IO để xử lý realtime như chat và thông báo xác nhận đặt bàn. Database được quản lý và import bằng MySQL Workbench thông qua file `database/restaurant.sql`.
=======
# cuoikilaptrinh
>>>>>>> bec779865440adeb371df5d2858d1351e531e623
