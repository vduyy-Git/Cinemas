# CineON

CineON là ứng dụng xem phim trực tuyến gồm giao diện React và API Spring Boot. Dữ liệu danh mục, chi tiết phim và nguồn phát được lấy từ [KKPhim (PhimAPI)](https://phimapi.com/), trong khi Supabase PostgreSQL lưu trữ hồ sơ, yêu thích, đánh giá, bình luận, lịch sử xem, báo cáo, banner, thông báo và nội dung VIP.

## Tính năng

- Tìm kiếm, duyệt phim theo thể loại, danh sách phim và xem chi tiết/tập phim.
- Xem nguồn phát HLS, lưu tiến trình xem và lịch sử xem của tài khoản.
- Đăng nhập, đăng ký, khôi phục mật khẩu và quản lý hồ sơ bằng Supabase Auth.
- Yêu thích phim, đánh giá phim, bình luận và trả lời bình luận.
- Thích bình luận, báo lỗi phim/bình luận và thông báo trong ứng dụng.
- Trợ lý AI gợi ý phim bằng Groq, sau đó đối chiếu kết quả với dữ liệu KKPhim.
- Gói VIP thử nghiệm 30 ngày miễn phí và danh sách phim VIP do quản trị viên quản lý.
- Trang quản trị cho quản lý báo cáo, banner, thông báo và phim VIP.
- Phân quyền `user`, `moderator`, `admin` thông qua Supabase access token.

## Công nghệ

### Frontend

- React 19
- Vite 8
- React Router 8
- TanStack React Query
- Axios
- Supabase JS
- Zustand
- React Hook Form và Zod
- Tailwind CSS 4
- Vidstack và HLS.js

### Backend

- Java 17
- Spring Boot 4.0.9
- Spring Web MVC
- Spring Data JPA
- Spring Security và OAuth2 Resource Server
- PostgreSQL/Supabase
- Lombok
- Maven Wrapper
- Groq OpenAI-compatible API

## Cấu trúc dự án

```text
cinemas/
├── frontend/
│   ├── src/
│   │   ├── api/          # Các module gọi API backend và KKPhim
│   │   ├── components/   # Thành phần giao diện theo từng miền
│   │   ├── context/      # Supabase authentication context
│   │   ├── hooks/        # Hook quản lý dữ liệu và thao tác người dùng
│   │   ├── layouts/      # Layout chính và layout xác thực
│   │   ├── lib/          # Axios và Supabase client
│   │   ├── pages/        # Trang ứng dụng
│   │   └── utils/        # Hàm tiện ích
│   └── package.json
├── backend/
│   ├── src/main/java/com/cinemas/
│   │   ├── config/       # CORS, JWT và Spring Security
│   │   ├── controller/   # REST controllers
│   │   ├── service/      # Nghiệp vụ
│   │   ├── repository/   # JPA repositories
│   │   ├── model/        # Entity
│   │   ├── dtorequest/   # Request DTO
│   │   ├── dtoresponse/  # Response DTO
│   │   └── exception/    # Xử lý lỗi chung
│   └── pom.xml
├── datasql/
│   ├── table.sql         # Khởi tạo schema và dữ liệu cho Supabase
│   └── fix-auth-profiles.sql
└── README.md
```

## Yêu cầu môi trường

- Node.js và npm
- Java 17 hoặc mới hơn
- Maven không bắt buộc nếu chạy qua Maven Wrapper
- Tài khoản Supabase với PostgreSQL Database
- Groq API key nếu sử dụng tính năng AI

## Cài đặt Supabase

1. Mở **Supabase Dashboard > SQL Editor**.
2. Chạy toàn bộ `datasql/table.sql`.
3. SQL trong file sẽ tạo các bảng, enum, index, trigger, RLS và hàm tạo profile cho tài khoản mới.
4. Nếu tài khoản cũ chưa có profile, chạy `datasql/fix-auth-profiles.sql`.
5. Trong **Supabase Auth > URL Configuration**, thêm redirect URL:

   ```text
   http://localhost:5173/reset-password
   ```

6. Để sử dụng phân quyền quản trị, cấu hình **Custom Access Token Hook**:
   - Chọn hook `custom_access_token_hook`.
   - Đảm bảo bảng `profiles.role` đã có giá trị `admin` hoặc `moderator`.

## Cấu hình backend

Tạo `backend/.env` từ `backend/.env.example`:

```dotenv
DB_URL=jdbc:postgresql://<host>:5432/postgres?sslmode=require
DB_USERNAME=<database-username>
DB_PASSWORD=<database-password>
JWT_SECRET=<supabase-hs256-signing-secret>
SUPABASE_JWKS_URI=
CORS_ALLOWED_ORIGINS=http://localhost:5173
GROQ_API_KEY=
```

Khi Supabase ký access token bằng:

- **HS256**: đặt `JWT_SECRET` có ít nhất 32 byte.
- **ES256/RS256**: đặt `SUPABASE_JWKS_URI` tới JWKS, ví dụ:

  ```text
  https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json
  ```

Có thể cấu hình cả hai để backend tự chọn theo thuật toán trong JWT.

Không commit file `.env` hoặc khóa bí mật. `GROQ_API_KEY` chỉ bắt buộc với chức năng AI.

## Cấu hình frontend

Tạo `frontend/.env.local` từ `frontend/.env.example`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Chỉ dùng publishable/anon key ở frontend; không đặt secret database hoặc signing secret trong biến `VITE_*`.

## Chạy dự án

Mở hai terminal tại thư mục gốc dự án.

### Backend

```powershell
./backend/mvnw.cmd -f ./backend/pom.xml spring-boot:run
```

Backend chạy mặc định tại `http://localhost:8080`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend chạy mặc định tại `http://localhost:5173`. Khởi động lại Vite sau khi thay đổi biến môi trường `VITE_*`.

## Các trang chính

| Đường dẫn | Chức năng |
|---|---|
| `/` | Trang chủ, banner và danh sách phim |
| `/phim-le`, `/phim-bo`, `/hoat-hinh`, `/tv-shows` | Danh sách theo loại phim |
| `/the-loai/:slug` | Danh sách theo thể loại |
| `/tim-kiem` | Tìm kiếm phim |
| `/movies/:slug` | Trang chi tiết phim |
| `/watch/:slug` | Xem phim và lưu tiến trình |
| `/login` | Đăng nhập/đăng ký |
| `/reset-password` | Khôi phục mật khẩu |
| `/account` | Hồ sơ, yêu thích, lịch sử và thông báo |
| `/admin` | Quản trị cho tài khoản admin/moderator |

## API chính

Backend trả response dạng:

```json
{
  "success": true,
  "message": "Thông báo",
  "data": {},
  "timestamp": "2026-01-01T00:00:00"
}
```

Axios frontend đã gắn Supabase access token vào header `Authorization: Bearer <token>` và tự lấy `data` từ `ApiResponse`.

| Nhóm | Endpoint |
|---|---|
| Phim | `GET /movies`, `GET /movies/ranking`, `GET /movies/{slug}` |
| Banner | `GET /banners`, `GET/POST/PUT/DELETE /banners` |
| Hồ sơ | `GET/PATCH /me/profile` |
| Yêu thích | `GET/POST/DELETE /me/favorites/{movieSlug}` |
| Đánh giá | `GET/PUT /movies/{movieSlug}/rating` |
| Bình luận | `GET/POST /movies/{movieSlug}/comments`, `GET /comments/{parentId}/replies`, `DELETE /comments/{id}` |
| Thích bình luận | `GET/PUT/DELETE /comments/{id}/likes` |
| Lịch sử xem | `GET/PUT/DELETE /me/watch-history` |
| Thông báo | `GET/PATCH/DELETE /me/notifications`, `GET /me/notifications/unread-count` |
| Báo cáo | `POST /reports`, `GET/PATCH/POST /reports/admin...` |
| VIP | `GET /vip/movies`, `GET /vip/check/{movieSlug}`, `POST /me/vip/subscribe` |
| AI | `POST /api/ai/recommend` |
| Quản trị | `/admin/notifications`, `/reports/admin`, `/admin/vip/movies` |

Các route quản trị vẫn được Spring Security bảo vệ ở backend. Việc ẩn nút hoặc trang quản trị ở frontend không thay thế việc kiểm tra quyền phía server.

## Kiểm tra

### Backend

```powershell
cd backend
./mvnw.cmd test
```

Hoặc chỉ biên dịch:

```powershell
cd backend
./mvnw.cmd -DskipTests compile
```

### Frontend

```powershell
cd frontend
npm run lint
npm run build
```

## Xử lý lỗi thường gặp

- **Backend không khởi động**: kiểm tra `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, cùng biến JWT trong `backend/.env`.
- **JWT không hợp lệ**: kiểm tra Supabase đang dùng HS256 hay ES256/RS256, sau đó cấu hình khóa tương ứng.
- **Supabase không khởi tạo**: kiểm tra `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Không nhận được profile**: chạy lại trigger/schema trong `datasql/table.sql` hoặc chạy `datasql/fix-auth-profiles.sql`.
- **Khôi phục mật khẩu không hoạt động**: kiểm tra redirect URL của Supabase và route `/reset-password`.
- **AI không phản hồi**: kiểm tra `GROQ_API_KEY` và kết nối Internet.
- **CORS bị từ chối**: thêm origin frontend đang dùng vào `CORS_ALLOWED_ORIGINS`, ví dụ `http://localhost:5173`.
