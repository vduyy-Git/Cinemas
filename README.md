# CineON

Website gồm frontend React/Vite và backend Spring Boot 4, Java 17, PostgreSQL/Supabase. Frontend lấy danh sách, chi tiết phim và tập từ PhimAPI; backend phục vụ banner và các nghiệp vụ tài khoản.

## Chuẩn bị Supabase

1. Chạy `datasql/table.sql` trong SQL Editor của Supabase. Trigger trong schema sẽ tạo `profiles` cho người dùng mới.
   Nếu backend báo `Profile not found` cho tài khoản đã đăng nhập, chạy thêm `datasql/fix-auth-profiles.sql` trong Supabase SQL Editor để tạo profile còn thiếu và cài lại trigger.
2. Trong Supabase Auth, thêm redirect URL `http://localhost:5173/reset-password` để luồng quên mật khẩu hoạt động.
3. Nếu cần quyền quản trị, bật Custom Access Token Hook `custom_access_token_hook` được khai báo trong SQL. Hook đưa `profiles.role` vào `app_metadata.role` của access token.
4. Backend xác minh access token HS256 bằng `JWT_SECRET`, hoặc ES256/RS256 bằng `SUPABASE_JWKS_URI`. Có thể điền cả hai để backend tự chọn theo thuật toán ký của token.

## Cấu hình backend

Sao chép `backend/.env.example` thành `backend/.env` và điền thông tin database. Với signing key HS256, điền `JWT_SECRET`; với signing key ES256/RS256, điền JWKS URL dạng `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json` vào `SUPABASE_JWKS_URI`. Có thể điền cả hai để hỗ trợ token từ cả hai loại key. Không commit file `.env`.

```powershell
# Chạy từ thư mục gốc của dự án
./backend/mvnw.cmd -f ./backend/pom.xml spring-boot:run
```

Lệnh trên nạp `backend/.env`. Nếu chạy từ `backend/`, dùng `./mvnw.cmd spring-boot:run`; cấu hình cũng tìm file `../backend/.env`.

Backend mặc định chạy tại `http://localhost:8080`. `CORS_ALLOWED_ORIGINS` nhận origin phân cách bằng dấu phẩy; mặc định là `http://localhost:5173`.

## Cấu hình frontend

Sao chép `frontend/.env.example` thành `frontend/.env.local`. Điền URL và publishable key trong Supabase Dashboard. Giá trị `VITE_API_BASE_URL` mặc định là `http://localhost:8080`.

```powershell
cd frontend
npm install
npm run dev
```

Frontend dùng Supabase Auth để đăng nhập/đăng ký/khôi phục mật khẩu và tự gắn access token vào API backend. Trong Supabase Auth, cho phép redirect URL `http://localhost:5173/reset-password`. Cần khởi động lại Vite sau khi đổi biến `VITE_*`.

## API nghiệp vụ đã nối frontend

| Nghiệp vụ | Endpoint backend | Nơi gọi trong frontend |
|---|---|---|
| Hồ sơ | `GET/PATCH /me/profile` | `/account` |
| Yêu thích | `GET /me/favorites`, `POST/DELETE /me/favorites/{movieSlug}` | trang tài khoản và trang xem phim |
| Đánh giá | `GET/PUT /movies/{movieSlug}/rating` | trang xem phim |
| Bình luận/trả lời | `GET/POST /movies/{movieSlug}/comments`, `GET /comments/{parentId}/replies`, `DELETE /comments/{id}` | trang xem phim |
| Thích bình luận | `GET /comments/{id}/likes`, `GET /comments/{id}/likes/me`, `PUT/DELETE /comments/{id}/likes` | trang xem phim |
| Báo lỗi | `POST /reports` | trang xem phim |
| Lịch sử xem | `GET/PUT /me/watch-history`, `DELETE /me/watch-history/{movieSlug}` | player và trang tài khoản |
| Thông báo | `GET /me/notifications`, `GET /me/notifications/unread-count`, `PATCH /me/notifications/{id}/read`, `DELETE /me/notifications/{id}` | Navbar và trang tài khoản |
| Banner công khai | `GET /banners` | banner trang chủ; dùng dữ liệu dự phòng khi backend chưa có banner |

Các thao tác quản trị hiện có giao diện tại `/admin`: duyệt báo lỗi, quản lý banner và gửi thông báo. Quyền do backend xác minh; tài khoản admin/moderator cần role claim trong access token. API quản lý phim và catalog backend chưa được nối UI, vì phần danh mục phim hiện lấy từ PhimAPI.

Backend trả `{ success, message, data, timestamp }`; Axios client tự bóc `data` và gắn bearer token. API quản trị vẫn phải được bảo vệ bởi Spring Security, kể cả khi nút hoặc trang quản trị bị ẩn ở frontend.

## Kiểm tra

Để biên dịch backend, chạy `./mvnw.cmd -DskipTests compile` trong `backend/`. Frontend có thể kiểm tra bằng `npm run build` trong `frontend/`. Các lệnh này cần được chạy sau khi cài dependency và cấu hình môi trường phù hợp.
