import { Link } from "react-router";
import { ArrowUp, Film, Globe, Mail, ShieldAlert, Sparkles } from "lucide-react";

const QUICK_LINKS = [
    { label: "Trang chủ", to: "/" },
    { label: "Tìm kiếm phim", to: "/tim-kiem" },
    { label: "Tủ phim cá nhân", to: "/account" },
    { label: "Phim hành động", to: "/the-loai/hanh-dong" },
];

const POPULAR_GENRES = [
    { label: "Viễn tưởng", to: "/the-loai/vien-tuong" },
    { label: "Tình cảm", to: "/the-loai/tinh-cam" },
    { label: "Kinh dị", to: "/the-loai/kinh-di" },
    { label: "Cổ trang", to: "/the-loai/co-trang" },
    { label: "Tâm lý", to: "/the-loai/tam-ly" },
    { label: "Phiêu lưu", to: "/the-loai/phieu-luu" },
];

export function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="relative border-t border-white/10 bg-[#080b0f] text-zinc-400">
            {/* Dải ánh sáng xanh mờ ở viền trên */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

            <div className="mx-auto max-w-7xl px-6 py-12 lg:px-12">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                    {/* Cột 1: Thương hiệu CineON */}
                    <div className="space-y-4">
                        <Link to="/" className="inline-flex items-center gap-1 text-2xl font-black tracking-tight text-white">
                            <span>CINE</span>
                            <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-lg font-extrabold text-zinc-950">
                                ON
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-zinc-400">
                            Nền tảng xem phim trực tuyến chất lượng cao với tốc độ mượt mà, cập nhật liên tục phim bộ, phim lẻ và hoạt hình đặc sắc mỗi ngày.
                        </p>
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Hỗ trợ tìm phim thông minh với CineON AI</span>
                        </div>
                    </div>

                    {/* Cột 2: Khám phá */}
                    <div>
                        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
                            Khám phá
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            {QUICK_LINKS.map((item) => (
                                <li key={item.to}>
                                    <Link
                                        to={item.to}
                                        className="transition hover:text-emerald-400"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Cột 3: Thể loại nổi bật */}
                    <div>
                        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
                            Thể loại nổi bật
                        </h3>
                        <div className="grid grid-cols-2 gap-2.5 text-sm">
                            {POPULAR_GENRES.map((genre) => (
                                <Link
                                    key={genre.to}
                                    to={genre.to}
                                    className="transition hover:text-emerald-400"
                                >
                                    {genre.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Cột 4: Thông tin & Liên hệ */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                            Thông tin hệ thống
                        </h3>
                        <div className="space-y-2.5 text-sm">
                            <p className="flex items-center gap-2">
                                <Film className="h-4 w-4 shrink-0 text-emerald-400" />
                                <span>Chất lượng Full HD · Vietsub & Thuyết minh</span>
                            </p>
                            <p className="flex items-center gap-2">
                                <Globe className="h-4 w-4 shrink-0 text-sky-400" />
                                <span>Tương thích đa thiết bị (Web, Mobile, TV)</span>
                            </p>
                            <p className="flex items-center gap-2">
                                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                                <span>support@cineon.vn</span>
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={scrollToTop}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-emerald-400/40 hover:bg-emerald-400/10 hover:text-emerald-300 cursor-pointer"
                        >
                            <ArrowUp className="h-3.5 w-3.5" />
                            Lên đầu trang
                        </button>
                    </div>
                </div>

                {/* Dòng miễn trừ trách nhiệm & Bản quyền */}
                <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex items-start gap-2 max-w-3xl leading-relaxed">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                        <span>
                            Miễn trừ trách nhiệm: CineON không lưu trữ bất kỳ tệp video nào trên máy chủ của mình. Toàn bộ nội dung phim được tổng hợp và phát trực tiếp từ các nguồn chia sẻ công khai trên Internet.
                        </span>
                    </p>
                    <p className="shrink-0 font-medium text-zinc-400">
                        © {new Date().getFullYear()} CineON. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}