# Cinemas

Backend xem phim dùng Spring Boot 4, Java 17, PostgreSQL và Supabase Auth. Frontend hiện vẫn là scaffold Vite và chưa được thay đổi.

## Yêu cầu

- Java 17+
- Maven (hoặc Maven Wrapper trong `backend/`)
- Supabase project đã chạy schema trong `datasql/table.sql`
- JDBC connection string, database credentials và JWT signing secret của Supabase

Schema SQL tham chiếu `auth.users`, `auth.uid()` và RLS của Supabase nên cần chạy trong SQL Editor của Supabase, không chạy trực tiếp trên PostgreSQL cài mới. Tài khoản DB của backend phải được giới hạn quyền theo môi trường triển khai; ứng dụng kiểm tra quyền ở Spring Security vì các kết nối server thường không mang JWT người dùng để thực thi RLS theo từng request.

## Cấu hình và chạy backend

PowerShell (thay các giá trị bằng thông tin dự án của bạn; không commit secrets):

```powershell
$env:DATABASE_URL = 'jdbc:postgresql://<host>:5432/postgres?sslmode=require'
$env:DATABASE_USERNAME = 'postgres.<project-ref>'
$env:DATABASE_PASSWORD = '<database-password>'
$env:SUPABASE_JWT_SECRET = '<legacy-HS256-JWT-secret>'
$env:CORS_ALLOWED_ORIGINS = 'http://localhost:5173'
cd backend
./mvnw.cmd spring-boot:run
```

`SUPABASE_JWT_SECRET` là signing secret HS256 của dự án; token phải có `app_metadata.role` bằng `admin`, `moderator` hoặc `user`. Schema cung cấp hàm Auth Hook `custom_access_token_hook`; bật hàm tại Authentication → Hooks → Custom Access Token trong Supabase. Không dùng `user_metadata` để cấp quyền vì người dùng có thể tự sửa metadata đó. Khi dùng Supabase signing keys bất đối xứng, cần cấu hình xác minh JWKS trước khi bật API ghi.

Hibernate chạy `ddl-auto=validate`: schema cần tồn tại và không bị ứng dụng tự ý sửa. `CORS_ALLOWED_ORIGINS` nhận danh sách origin phân tách bằng dấu phẩy. Cổng mặc định là `8080`.

## API đã có

- `GET /movies?q=&type=movie|series&year=&countryId=&page=0&size=20` — tìm kiếm, lọc và phân trang phim công khai.
- `GET /movies/{slug}` — chi tiết phim đang công khai hoặc sắp chiếu.
- `GET /genres`, `GET /countries` — danh mục.
- `GET /banners` — banner đang bật.
- `GET /collections`, `GET /collections/{slug}`, `GET /collections/{slug}/movies` — bộ sưu tập và phim trong bộ sưu tập.
- `GET /people`, `GET /people/{slug}`, `GET /movies/{movieId}/people`, `GET /movies/{movieId}/genres` — người và thông tin ê-kíp/thể loại của phim.
- `GET /movies/{movieId}/episodes`, `GET /episodes/{episodeId}/playback` — tập, nguồn phát đang hoạt động và phụ đề của phim đã phát hành.
- `GET /movies/{movieId}/comments/{commentId}/likes` — số lượt thích; `PUT/DELETE` cùng đường dẫn để thích/bỏ thích (cần đăng nhập).
- `GET /movies/{movieId}/comments`, `POST /movies/{movieId}/comments`, `DELETE /movies/{movieId}/comments/{commentId}` — bình luận phân trang; người dùng chỉ xóa bình luận của mình.
- `POST /reports`, `GET/PATCH /admin/reports` — gửi báo cáo, nhân viên xử lý trạng thái.
- `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/{id}/read` — thông báo riêng của tài khoản.
- `GET /me/favorites`, `POST/DELETE /me/favorites/{movieId}` — danh sách yêu thích.
- `PUT /me/ratings/{movieId}` với `{ "score": 1..10 }` — đánh giá (DB trigger cập nhật điểm trung bình).
- `GET /me/watch-history`, `PUT /me/watch-history/{episodeId}` — lưu tiến độ xem.
- `GET/PATCH /me/profile` — xem và cập nhật hồ sơ của tài khoản đang đăng nhập.
- `GET /actuator/health` — health check.
- `POST /movies`, `PUT /movies/{id}` — admin/moderator tạo và cập nhật phim.
- `DELETE /movies/{id}` — chỉ admin xóa phim.
- `POST/PUT/DELETE /genres`, `/countries`, `/people`, `/banners`, `/collections` — quản lý danh mục, người, banner và bộ sưu tập (admin/moderator; xóa chỉ admin).
- `/collections/{id}/movies` và `/movies/{id}/genres`, `/movies/{id}/people` — quản lý các quan hệ phim trong bộ sưu tập, thể loại và ê-kíp (admin/moderator).
- `/admin/movies/{id}/seasons`, `/admin/movies/{id}/episodes`, `/admin/episodes/{id}/sources`, `/admin/episodes/{id}/subtitles` — quản lý mùa, tập, nguồn phát và phụ đề (admin/moderator).

API trả dữ liệu theo dạng `{ success, message, data, timestamp }`; danh sách phim dùng `Page` của Spring Data. Gửi access token Supabase qua `Authorization: Bearer <access-token>` cho thao tác quản trị.

## Database và model

`datasql/table.sql` là nguồn schema PostgreSQL/Supabase (21 bảng, enum, trigger, index và RLS). Các entity JPA ánh xạ vào schema đó. Backend hiện có API cho catalog, banner, bộ sưu tập, người/ê-kíp, mùa/tập/video/phụ đề, bình luận và lượt thích, báo cáo, thông báo, hồ sơ, yêu thích, đánh giá và lịch sử xem. Các controller chỉ nhận HTTP request, gọi service tương ứng; service xử lý nghiệp vụ rồi truy cập repository.

## Kiểm tra

Từ thư mục `backend`, dùng `./mvnw.cmd -DskipTests compile` để biên dịch. Khởi chạy ứng dụng cần database đã cài schema và đủ biến môi trường ở trên.


## FRONTEND

frontend/
├── public/                     # Tài nguyên tĩnh (favicon, logo, ảnh mặc định khi lỗi)
│   └── favicon.ico
├── src/
│   ├── api/                    # Cấu hình gọi API (Axios) & định nghĩa các endpoint
│   │   ├── axiosClient.js      # Cấu hình baseURL, interceptor gắn token đăng nhập
│   │   ├── movieApi.js         # Các hàm gọi API phim (lấy danh sách, chi tiết, tìm kiếm)
│   │   └── authApi.js          # Các hàm gọi API đăng nhập, đăng ký, Google OAuth
│   │
│   ├── assets/                 # Hình ảnh, icon SVG cục bộ được import trực tiếp vào code
│   │
│   ├── components/             # Các thành phần giao diện tái sử dụng
│   │   ├── ui/                 # Các component gốc của Shadcn UI (Button, Dialog, Input...)
│   │   ├── common/             # Thành phần dùng chung toàn web (Navbar, Footer, Loading, Pagination)
│   │   ├── home/               # Thành phần riêng của trang chủ (HeroBanner, MovieRowSlider, RankingList)
│   │   └── movie/              # Thành phần liên quan tới phim (MovieCard, VideoPlayer, EpisodeList, CommentBox)
│   │
│   ├── constants/              # Các hằng số cố định (thể loại phim, quốc gia, năm phát hành, key localStorage)
│   │
│   ├── hooks/                  # Custom Hooks (kết hợp React Query để lấy và cache dữ liệu)
│   │   ├── useMovies.js        # Hook lấy danh sách phim, chi tiết phim
│   │   └── useDebounce.js      # Hook trì hoãn gõ tìm kiếm (tránh gọi API liên tục khi đang gõ)
│   │
│   ├── layouts/                # Khung bố cục (Layout) bao bọc các trang
│   │   ├── MainLayout.jsx      # Layout chính (có Navbar ở trên, nội dung ở giữa, Footer ở dưới)
│   │   └── AuthLayout.jsx      # Layout gọn cho trang Đăng nhập / Đăng ký (không cần Navbar/Footer)
│   │
│   ├── lib/                    # Cấu hình thư viện bên thứ 3
│   │   ├── utils.js            # Chứa hàm cn() của Shadcn
│   │   └── queryClient.js      # Cấu hình mặc định cho @tanstack/react-query
│   │
│   ├── pages/                  # Các trang (màn hình) chính của website
│   │   ├── HomePage.jsx        # Trang chủ (chứa HeroBanner + MovieSections)
│   │   ├── MovieDetailPage.jsx # Trang thông tin chi tiết phim (tổng quan, diễn viên, nút Xem phim)
│   │   ├── WatchPage.jsx       # Trang xem phim chính (chứa VideoPlayer .m3u8, chọn tập, bình luận)
│   │   ├── FilterPage.jsx      # Trang lọc phim theo thể loại / quốc gia / tìm kiếm
│   │   ├── ProfilePage.jsx     # Trang cá nhân (tủ phim yêu thích, lịch sử đã xem)
│   │   └── NotFoundPage.jsx    # Trang báo lỗi 404
│   │
│   ├── routes/                 # Cấu hình định tuyến (React Router)
│   │   └── AppRoutes.jsx       # Khai báo đường dẫn URL (/, /phim/:slug, /xem-phim/:slug...)
│   │
│   ├── store/                  # Quản lý State toàn cục bằng Zustand
│   │   ├── useAuthStore.js     # Lưu thông tin user đang đăng nhập, token
│   │   └── usePlayerStore.js   # Lưu trạng thái trình phát (tập đang xem, lịch sử xem dở)
│   │
│   ├── utils/                  # Các hàm xử lý logic nhỏ (format thời lượng phim, xử lý link ảnh)
│   │
│   ├── App.jsx                 # Component gốc (bọc QueryClientProvider, Toaster thông báo, AppRoutes)
│   ├── index.css               # File CSS gốc cấu hình Tailwind v4 & biến màu Dark Mode
│   └── main.jsx                # Điểm khởi chạy của ứng dụng React
│
├── .env                        # Lưu biến môi trường (VD: VITE_API_URL, VITE_GOOGLE_CLIENT_ID)
├── index.html                  # File HTML gốc (gắn class="dark")
├── package.json
└── vite.config.js