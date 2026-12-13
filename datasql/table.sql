-- =====================================================
-- WEB XEM PHIM ONLINE - PostgreSQL / Supabase
-- Dùng API KKPhim (phimapi.com), liên kết phim bằng SLUG
-- Gồm: bảng, hàm, trigger, index, RLS
-- Chạy 1 lần trong Supabase SQL Editor.
-- =====================================================

-- (TÙY CHỌN) Nếu trước đó đã chạy bản cũ, bỏ comment khối dưới để xóa sạch rồi chạy lại.
-- CẢNH BÁO: xóa toàn bộ dữ liệu.
-- drop trigger if exists on_auth_user_created on auth.users;
-- drop table if exists banners, notifications, reports, comment_likes, comments,
--   ratings, favorites, watch_history, movies, profiles cascade;
-- drop type if exists user_role, report_status cascade;

-- ============ ENUMS ============
create type user_role     as enum ('user', 'moderator', 'admin');
create type report_status as enum ('pending', 'reviewed', 'resolved', 'rejected');


-- =====================================================
-- 1. PROFILES
-- =====================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  role user_role not null default 'user',
  is_banned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

ALTER TABLE profiles
  ADD COLUMN vip_expires_at timestamptz;

CREATE INDEX idx_profiles_vip_expires ON profiles (vip_expires_at);

CREATE TABLE vip_movies (
  id bigserial PRIMARY KEY,
  movie_slug text NOT NULL UNIQUE,
  movie_title text NOT NULL,
  poster_url text,
  added_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_vip_movies_slug ON vip_movies (movie_slug);

-- RLS
ALTER TABLE vip_movies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view vip_movies"
  ON vip_movies FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage vip_movies"
  ON vip_movies FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'moderator')
    )
  );

  CREATE TABLE vip_subscriptions (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_name text NOT NULL DEFAULT 'VIP 30 Ngày (Miễn phí trải nghiệm)',
  price numeric(12, 2) NOT NULL DEFAULT 0,
  duration_days int NOT NULL DEFAULT 30,
  status text NOT NULL DEFAULT 'completed', -- completed | cancelled
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_vip_subscriptions_user ON vip_subscriptions (user_id, created_at DESC);

-- RLS
ALTER TABLE vip_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON vip_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own subscription"
  ON vip_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Tự tạo profile khi có người đăng ký
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function handle_new_user();

-- Supabase Auth Hook: đưa role vào app_metadata của access token.
-- Bật tại Authentication > Hooks > Custom Access Token trong Supabase.
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims jsonb;
  profile_role text;
begin
  select role::text into profile_role
  from public.profiles
  where id = (event->>'user_id')::uuid;

  claims := event->'claims';
  claims := jsonb_set(claims, '{app_metadata}', coalesce(claims->'app_metadata', '{}'::jsonb), true);
  claims := jsonb_set(claims, '{app_metadata,role}', to_jsonb(coalesce(profile_role, 'user')), true);
  return jsonb_set(event, '{claims}', claims, true);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant select on table public.profiles to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from public, anon, authenticated;


-- =====================================================
-- 2. HÀM KIỂM TRA QUYỀN & TIỆN ÍCH
-- =====================================================
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('admin','moderator'));
$$;

-- Chặn user tự đổi role / tự gỡ ban.
-- auth.uid() is null (SQL Editor / service_role) thì được phép, để tạo admin đầu tiên.
create or replace function prevent_role_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.is_banned is distinct from old.is_banned)
     and auth.uid() is not null
     and not is_admin() then
    raise exception 'Chỉ admin mới được đổi role / ban user';
  end if;
  return new;
end; $$;

create trigger protect_profile_role
before update on profiles
for each row execute function prevent_role_change();

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

create trigger trg_profiles_updated
before update on profiles
for each row execute function set_updated_at();


-- =====================================================
-- 3. MOVIES (thống kê + phim độc quyền admin thêm)
-- title để NULL được, vì trigger rating/view có thể tạo dòng chỉ với slug
-- =====================================================
create table movies (
  id bigserial primary key,
  slug text not null unique,           -- khớp slug của KKPhim
  title text,
  original_title text,
  poster_url text,
  backdrop_url text,
  trailer_url text,
  custom_m3u8_url text,                -- nguồn phát riêng do admin up (ưu tiên hơn KKPhim)
  is_featured boolean not null default false,
  view_count bigint not null default 0,
  rating_avg numeric(4,2) not null default 0,
  rating_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on movies (is_featured) where is_featured;
create index on movies (view_count desc);
create index on movies (rating_avg desc);

create trigger trg_movies_updated
before update on movies
for each row execute function set_updated_at();


-- =====================================================
-- 4. LỊCH SỬ XEM
-- =====================================================
create table watch_history (
  id bigserial primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  movie_slug text not null,
  movie_title text not null,
  poster_url text,
  episode_slug text not null default 'full',
  episode_name text,
  progress_seconds int not null default 0,
  duration_seconds int default 0,
  is_completed boolean not null default false,
  last_watched_at timestamptz not null default now(),
  unique (user_id, movie_slug)
);
create index on watch_history (user_id, last_watched_at desc);


-- =====================================================
-- 5. YÊU THÍCH
-- =====================================================
create table favorites (
  user_id uuid references profiles(id) on delete cascade,
  movie_slug text not null,
  movie_title text not null,
  poster_url text,
  release_year int,
  created_at timestamptz not null default now(),
  primary key (user_id, movie_slug)
);
create index on favorites (user_id, created_at desc);


-- =====================================================
-- 6. ĐÁNH GIÁ + TRIGGER CẬP NHẬT rating_avg / rating_count
-- =====================================================
create table ratings (
  user_id uuid references profiles(id) on delete cascade,
  movie_slug text not null,
  score smallint not null check (score between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (user_id, movie_slug)
);
create index on ratings (movie_slug);

create or replace function refresh_movie_rating() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_slug text := coalesce(new.movie_slug, old.movie_slug);
begin
  insert into movies (slug) values (v_slug) on conflict (slug) do nothing;

  update movies set
    rating_avg   = coalesce((select round(avg(score)::numeric, 2) from ratings where movie_slug = v_slug), 0),
    rating_count = (select count(*) from ratings where movie_slug = v_slug)
  where slug = v_slug;

  return null;
end; $$;

create trigger trg_rating_change
after insert or update or delete on ratings
for each row execute function refresh_movie_rating();


-- =====================================================
-- 7. BÌNH LUẬN
-- =====================================================
create table comments (
  id bigserial primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  movie_slug text not null,
  episode_slug text,
  parent_id bigint references comments(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on comments (movie_slug, created_at desc);
create index on comments (parent_id);
create index on comments (user_id);

-- User thường chỉ được sửa nội dung, không được tự bỏ ẩn / đổi chủ / đổi phim
create or replace function protect_comment_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_staff() then
    if new.is_hidden is distinct from old.is_hidden
       or new.user_id is distinct from old.user_id
       or new.movie_slug is distinct from old.movie_slug
       or new.episode_slug is distinct from old.episode_slug
       or new.parent_id is distinct from old.parent_id then
      raise exception 'Bạn chỉ được sửa nội dung bình luận';
    end if;
  end if;
  return new;
end; $$;

create trigger trg_protect_comment
before update on comments
for each row execute function protect_comment_fields();

create table comment_likes (
  user_id uuid references profiles(id) on delete cascade,
  comment_id bigint references comments(id) on delete cascade,
  primary key (user_id, comment_id)
);
create index on comment_likes (comment_id);


-- =====================================================
-- 8. BÁO LỖI
-- =====================================================
create table reports (
  id bigserial primary key,
  user_id uuid references profiles(id) on delete set null,
  movie_slug text,
  episode_slug text,
  comment_id bigint references comments(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 1000),
  status report_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index on reports (status, created_at desc);
create index on reports (user_id);


-- =====================================================
-- 9. THÔNG BÁO
-- =====================================================

CREATE TABLE notifications (
  id bigserial PRIMARY KEY,
  author_id uuid REFERENCES profiles(id) ON DELETE SET NULL, -- Admin đăng thông báo
  movie_slug text,                                           -- NULL = hiện ở TẤT CẢ phim; có giá trị = chỉ hiện ở phim đó
  title text NOT NULL,
  body text NOT NULL,
  link text,
  is_active boolean NOT NULL DEFAULT true,                   -- Bật/tắt hiển thị trên đầu bình luận
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index tối ưu tốc độ query khi load trang phim
CREATE INDEX idx_notifications_active_created
  ON notifications (is_active, created_at DESC);

-- Bật RLS (Row Level Security)
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Ai cũng đọc được thông báo đang bật (kể cả khách chưa đăng nhập)
CREATE POLICY "Public can read active notifications"
  ON notifications FOR SELECT
  USING (is_active = true);

-- Chỉ Admin/Moderator mới được thêm/sửa/xóa thông báo
CREATE POLICY "Admins can manage notifications"
  ON notifications FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'moderator')
    )
  );


-- =====================================================
-- 10. BANNERS TRANG CHỦ
-- =====================================================
create table banners (
  id serial primary key,
  movie_slug text not null,
  title text not null,
  subtitle text,
  genre_text text,
  rank_text text,
  age_rating text default 'T13',
  description text,
  backdrop_url text not null,
  trailer_url text,
  sort_order int default 0,
  is_active boolean not null default true
);
create index on banners (is_active, sort_order);


-- =====================================================
-- 11. RPC: TĂNG LƯỢT XEM (gọi từ client qua supabase.rpc)
-- =====================================================
create or replace function increment_view(p_slug text, p_title text default null)
returns void
language sql security definer set search_path = public as $$
  insert into movies (slug, title, view_count)
  values (p_slug, p_title, 1)
  on conflict (slug) do update
    set view_count = movies.view_count + 1,
        title = coalesce(movies.title, excluded.title);
$$;

revoke execute on function increment_view(text, text) from public;
grant execute on function increment_view(text, text) to anon, authenticated;


-- =====================================================
-- RLS (PHÂN QUYỀN)
-- =====================================================

-- ---- profiles ----
alter table profiles enable row level security;
create policy "read profiles" on profiles for select using (true);
create policy "update own profile" on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "admin update profiles" on profiles for update
  using (is_admin()) with check (is_admin());

-- ---- movies: ai cũng đọc, chỉ admin ghi ----
alter table movies enable row level security;
create policy "public read movies" on movies for select using (true);
create policy "admin write movies" on movies for all
  using (is_admin()) with check (is_admin());

-- ---- banners: chỉ banner đang bật mới công khai ----
alter table banners enable row level security;
create policy "public read banners" on banners for select
  using (is_active or is_admin());
create policy "admin write banners" on banners for all
  using (is_admin()) with check (is_admin());

-- ---- Dữ liệu cá nhân: chỉ chủ sở hữu ----
do $$
declare t text;
begin
  foreach t in array array['watch_history','favorites','ratings'] loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy "own %1$s" on %1$I for all using (user_id = auth.uid()) with check (user_id = auth.uid())',
      t
    );
  end loop;
end $$;

-- ---- notifications: chủ sở hữu đọc/sửa/xóa, chỉ staff được gửi ----
alter table notifications enable row level security;
create policy "own read notifications" on notifications
  for select using (user_id = auth.uid());
create policy "own update notifications" on notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own delete notifications" on notifications
  for delete using (user_id = auth.uid());
create policy "admin send notifications" on notifications
  for insert with check (is_staff());

-- ---- comments ----
alter table comments enable row level security;
create policy "read comments" on comments for select
  using (not is_hidden or is_staff() or user_id = auth.uid());
create policy "insert own comments" on comments for insert
  with check (
    user_id = auth.uid()
    and not exists (select 1 from profiles where id = auth.uid() and is_banned)
  );
create policy "update own comments" on comments for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "staff update comments" on comments for update
  using (is_staff()) with check (is_staff());
create policy "delete own or staff comments" on comments for delete
  using (user_id = auth.uid() or is_staff());

-- ---- comment_likes ----
alter table comment_likes enable row level security;
create policy "read comment likes" on comment_likes for select using (true);
create policy "own comment likes" on comment_likes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---- reports ----
alter table reports enable row level security;
create policy "user create report" on reports for insert
  with check (user_id = auth.uid() and status = 'pending');
create policy "own or staff read reports" on reports for select
  using (user_id = auth.uid() or is_staff());
create policy "staff update reports" on reports for update
  using (is_staff()) with check (is_staff());
create policy "staff delete reports" on reports for delete
  using (is_staff());


-- =====================================================
-- 1. TẠO BẢNG LƯU TRẠNG THÁI & LỊCH SỬ CẤM BÌNH LUẬN
-- =====================================================
CREATE TABLE IF NOT EXISTS user_comment_bans (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  banned_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  report_id bigint REFERENCES reports(id) ON DELETE SET NULL,
  reason text NOT NULL,
  expires_at timestamptz, -- NULL = cấm vĩnh viễn; có ngày = cấm tạm thời tới thời điểm đó
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index tối ưu khi kiểm tra user có đang bị cấm bình luận không
CREATE INDEX IF NOT EXISTS idx_user_comment_bans_active
  ON user_comment_bans (user_id, is_active, expires_at);

-- Bật RLS
ALTER TABLE user_comment_bans ENABLE ROW LEVEL SECURITY;

-- User tự xem được lý do mình bị cấm
DROP POLICY IF EXISTS "Users can view own comment bans" ON user_comment_bans;
CREATE POLICY "Users can view own comment bans"
  ON user_comment_bans FOR SELECT
  USING (auth.uid() = user_id);

-- Admin / Moderator quản lý toàn bộ lệnh cấm bình luận
DROP POLICY IF EXISTS "Staff can manage comment bans" ON user_comment_bans;
CREATE POLICY "Staff can manage comment bans"
  ON user_comment_bans FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'moderator')
    )
  );


-- =====================================================
-- 2. BỔ SUNG CỘT COMMENT_ID & INDEX CHO BẢNG REPORTS
-- =====================================================
ALTER TABLE reports
  ADD COLUMN IF NOT EXISTS comment_id bigint REFERENCES comments(id) ON DELETE SET NULL;

-- Chống 1 user spam báo cáo nhiều lần cho cùng 1 bình luận
CREATE UNIQUE INDEX IF NOT EXISTS uq_reports_user_comment
  ON reports (user_id, comment_id)
  WHERE comment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_reports_comment_id
  ON reports (comment_id)
  WHERE comment_id IS NOT NULL;