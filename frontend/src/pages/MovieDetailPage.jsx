import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useMovieDetail } from "../hooks/useMovies";
import { MovieBusinessPanel } from "../components/watch/MovieBusinessPanel";
import { MainLayout } from "../layouts/MainLayout";
import {
    AlertCircle,
    Bookmark,
    Calendar,
    Clock,
    Disc,
    Eye,
    Film,
    Image as ImageIcon,
    Info,
    Play,
    Star,
    Users,
} from "lucide-react";

export function MovieDetailPage() {
    const { slug } = useParams();
    const { data, isLoading, isError } = useMovieDetail(slug);
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    const movie = data?.movie;
    const servers = Array.isArray(data?.episodes) ? data.episodes : [];
    const episodes = Array.isArray(servers[0]?.server_data) ? servers[0].server_data : [];

    const [activeTab, setActiveTab] = useState("info");
    const [episodeSelection, setEpisodeSelection] = useState({ slug: "", episode: "" });
    const selectedEpisode = episodeSelection.slug === slug ? episodeSelection.episode : "";

    if (isLoading) {
        return (
            <MainLayout>
                <div className="grid min-h-screen place-items-center bg-[#0f1419] pt-20 text-zinc-400">
                    <p>Đang tải thông tin phim...</p>
                </div>
            </MainLayout>
        );
    }

    if (isError || !movie) {
        return (
            <MainLayout>
                <div className="flex min-h-screen flex-col items-center justify-center bg-[#0f1419] px-4 pt-20 text-center text-white">
                    <AlertCircle className="mb-4 h-12 w-12 text-red-400" />
                    <h1 className="text-2xl font-bold">Không tìm thấy phim</h1>
                    <p className="mt-2 text-sm text-zinc-400">
                        Phim có thể chưa được cập nhật hoặc đường dẫn không tồn tại.
                    </p>
                    <Link
                        to="/"
                        className="mt-6 rounded-lg bg-lime-400 px-5 py-3 font-bold text-zinc-950 transition hover:bg-lime-300"
                    >
                        Về trang chủ
                    </Link>
                </div>
            </MainLayout>
        );
    }

    const poster = movie.poster_url || movie.thumb_url || "/placeholder-movie.svg";
    const backdrop = movie.thumb_url || movie.poster_url || poster;
    const watchUrl = selectedEpisode
        ? `/watch/${movie.slug || slug}?tap=${encodeURIComponent(selectedEpisode)}`
        : `/watch/${movie.slug || slug}`;

    const rawRating = Number(movie.tmdb?.vote_average || movie.imdb?.vote_average || 8.5);
    const voteCount = Number(movie.tmdb?.vote_count || movie.imdb?.vote_count || 128);
    const ratingPercent = Math.min(100, Math.max(10, Math.round(rawRating * 10)));
    const filledStars = Math.round(rawRating);

    // Chuyển link YouTube sang dạng embed nếu có trailer_url
    const getYoutubeEmbedUrl = (url) => {
        if (!url) return "";
        const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return match ? `https://www.youtube.com/embed/${match[1]}` : "";
    };
    const trailerEmbedUrl = getYoutubeEmbedUrl(movie.trailer_url);

    // 3 tập mới nhất hiển thị nhanh giống ảnh mẫu
    const latestEpisodes = [...episodes].slice(-3).reverse();

    const tabs = [
        { id: "info", label: "Thông tin phim", icon: Info },
        { id: "episodes", label: `Danh sách tập (${episodes.length})`, icon: Users },
        { id: "trailer", label: "Trailer", icon: Film },
        { id: "images", label: "Hình ảnh", icon: ImageIcon },
    ];

    return (
        <MainLayout>
            <div className="min-h-screen bg-[#0f1419] pb-14 pt-20 text-white">
                {/* KHỐI HERO BANNER PHÍA TRÊN */}
                <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
                    <section className="relative isolate overflow-hidden rounded-t-xl border border-white/10 bg-zinc-900 shadow-2xl">
                        {/* Ảnh nền Backdrop rõ nét (không blur mờ mịt) */}
                        <img
                            src={backdrop}
                            alt={movie.name}
                            className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-70 transition-transform duration-700 hover:scale-105"
                        />
                        {/* Lớp phủ tối vừa phải để chữ nổi bật mà vẫn nhìn rõ ảnh nền */}
                        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1015]/95 via-[#0b1015]/75 to-[#0b1015]/45" />
                        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b1015] via-transparent to-[#0b1015]/40" />

                        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
                            {/* Cột trái: Poster + Nút Theo dõi + Nút XEM PHIM đỏ */}
                            <div className="mx-auto w-48 sm:w-52 lg:mx-0 lg:w-full">
                                <div className="group relative aspect-[2/3] overflow-hidden rounded-lg border-2 border-white/15 bg-zinc-900 shadow-2xl">
                                    <img
                                        src={poster}
                                        alt={movie.name}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />

                                    {/* Nút Theo dõi góc trên trái */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const el = document.getElementById("movie-business-panel");
                                            el?.scrollIntoView({ behavior: "smooth" });
                                        }}
                                        className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded bg-black/75 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-amber-500 hover:text-black cursor-pointer"
                                    >
                                        <Bookmark className="h-3.5 w-3.5" />
                                        Theo dõi
                                    </button>

                                    {/* Nút Play tròn chính giữa poster */}
                                    <Link
                                        to={watchUrl}
                                        aria-label="Phát phim"
                                        className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40"
                                    >
                                        <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/80 bg-black/55 text-white shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:border-red-500 group-hover:bg-red-600">
                                            <Play className="ml-0.5 h-6 w-6 fill-current" />
                                        </span>
                                    </Link>

                                    {/* Thanh nút đỏ XEM PHIM ở đáy poster */}
                                    <Link
                                        to={watchUrl}
                                        className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-r from-red-700 via-red-600 to-red-700 py-2.5 text-sm font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:from-red-600 hover:to-red-500"
                                    >
                                        <Play className="h-4 w-4 fill-current" />
                                        XEM PHIM
                                    </Link>
                                </div>
                            </div>

                            {/* Cột phải: Tiêu đề vàng, Tóm tắt, Vòng tròn điểm & Dãy sao */}
                            <div className="flex min-w-0 flex-col justify-between">
                                <div>
                                    <h1 className="text-2xl font-extrabold leading-snug text-[#b5e745] drop-shadow sm:text-3xl lg:text-4xl">
                                        {movie.name || movie.origin_name || slug}
                                    </h1>

                                    {movie.origin_name && (
                                        <p className="mt-1 text-sm font-medium text-zinc-200 sm:text-base">
                                            {movie.origin_name}
                                        </p>
                                    )}

                                    <div
                                        className="mt-4 line-clamp-4 max-w-3xl text-sm leading-relaxed text-zinc-200/95"
                                        dangerouslySetInnerHTML={{
                                            __html: movie.content || "Nội dung phim đang được cập nhật.",
                                        }}
                                    />
                                </div>

                                {/* Thanh đánh giá tròn % + 10 ngôi sao + Metadata */}
                                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/15 pt-4">
                                    {/* Vòng tròn điểm % */}
                                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[#b5e745] bg-black/60 text-xs font-extrabold text-white shadow">
                                        {ratingPercent}%
                                    </div>

                                    {/* Dãy 10 ngôi sao vàng */}
                                    <div>
                                        <div className="flex items-center gap-0.5">
                                            {Array.from({ length: 10 }).map((_, idx) => (
                                                <Star
                                                    key={idx}
                                                    className={`h-4 w-4 ${idx < filledStars
                                                        ? "fill-amber-400 text-amber-400"
                                                        : "text-zinc-500"
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        <p className="mt-1 text-xs text-zinc-300">
                                            (Đánh giá <strong className="text-white">{rawRating.toFixed(1)}/10</strong> từ{" "}
                                            {voteCount.toLocaleString()} thành viên)
                                        </p>
                                    </div>

                                    <span className="hidden h-7 w-px bg-white/15 sm:inline-block" />

                                    {/* Thời lượng, Năm, Lượt xem */}
                                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-zinc-200">
                                        {movie.episode_current && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Clock className="h-4 w-4 text-[#b5e745]" />
                                                {movie.episode_current}
                                            </span>
                                        )}
                                        {movie.year && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Calendar className="h-4 w-4 text-sky-400" />
                                                {movie.year}
                                            </span>
                                        )}
                                        {movie.view > 0 && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Eye className="h-4 w-4 text-amber-400" />
                                                {Number(movie.view).toLocaleString()} Lượt Xem
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* THANH TAB ĐIỀU HƯỚNG (Giống thanh tab dưới banner) */}
                    <div className="flex flex-wrap items-center gap-1 border-x border-b border-white/10 bg-[#161d24] px-4 sm:px-6">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition cursor-pointer ${isActive
                                        ? "border-[#b5e745] text-[#b5e745]"
                                        : "border-transparent text-zinc-300 hover:text-white"
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* NỘI DUNG TỪNG TAB */}
                    <section className="mt-4 rounded-xl border border-white/10 bg-[#161d24] p-6 shadow-xl">
                        {activeTab === "info" && (
                            <div className="space-y-6">
                                {/* Lưới 2 cột thông tin chi tiết có chấm tròn xanh */}
                                <div className="grid gap-x-10 gap-y-4 md:grid-cols-2 text-sm">
                                    {/* Cột trái */}
                                    <div className="space-y-4">
                                        {latestEpisodes.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Disc className="h-4 w-4 shrink-0 text-[#b5e745]" />
                                                <span className="font-bold text-white">Tập mới:</span>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {latestEpisodes.map((ep) => (
                                                        <Link
                                                            key={ep.slug}
                                                            to={`/watch/${movie.slug || slug}?tap=${encodeURIComponent(ep.slug)}`}
                                                            className="rounded bg-[#26313c] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#b5e745] hover:text-zinc-950"
                                                        >
                                                            {ep.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-start gap-2">
                                            <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                            <div>
                                                <span className="font-bold text-white">Trạng thái: </span>
                                                <span className="text-zinc-300">
                                                    {movie.episode_current || movie.status || "Đang cập nhật"}
                                                </span>
                                            </div>
                                        </div>

                                        {Array.isArray(movie.category) && movie.category.length > 0 && (
                                            <div className="flex items-start gap-2">
                                                <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                                <div>
                                                    <span className="font-bold text-white">Thể loại: </span>
                                                    <span className="text-[#b5e745]">
                                                        {movie.category.map((cat, idx) => (
                                                            <span key={cat.id || cat.slug}>
                                                                <Link
                                                                    to={`/the-loai/${cat.slug}`}
                                                                    className="hover:underline"
                                                                >
                                                                    {cat.name}
                                                                </Link>
                                                                {idx < movie.category.length - 1 ? ", " : ""}
                                                            </span>
                                                        ))}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {movie.director?.length > 0 && (
                                            <div className="flex items-start gap-2">
                                                <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                                <div>
                                                    <span className="font-bold text-white">Đạo diễn: </span>
                                                    <span className="text-zinc-300">
                                                        {Array.isArray(movie.director)
                                                            ? movie.director.filter(Boolean).join(", ")
                                                            : movie.director}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {movie.country?.length > 0 && (
                                            <div className="flex items-start gap-2">
                                                <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                                <div>
                                                    <span className="font-bold text-white">Quốc gia: </span>
                                                    <span className="text-[#b5e745]">
                                                        {movie.country.map((c) => c.name).filter(Boolean).join(", ")}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Cột phải */}
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-2">
                                            <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                            <div>
                                                <span className="font-bold text-white">Thời lượng: </span>
                                                <span className="text-zinc-300">{movie.time || "Đang cập nhật"}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Disc className="h-4 w-4 shrink-0 text-[#b5e745]" />
                                            <span className="font-bold text-white">Chất lượng:</span>
                                            <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-extrabold text-white">
                                                {movie.quality || "HD"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Disc className="h-4 w-4 shrink-0 text-[#b5e745]" />
                                            <span className="font-bold text-white">Độ tuổi:</span>
                                            <span className="rounded bg-red-600/90 px-2.5 py-0.5 text-xs font-bold text-white">
                                                PG-13 - Phù hợp từ 13 tuổi trở lên
                                            </span>
                                        </div>

                                        <div className="flex items-start gap-2">
                                            <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                            <div>
                                                <span className="font-bold text-white">Ngôn ngữ: </span>
                                                <span className="text-zinc-300">{movie.lang || "Vietsub"}</span>
                                            </div>
                                        </div>

                                        {movie.actor?.length > 0 && (
                                            <div className="flex items-start gap-2">
                                                <Disc className="mt-0.5 h-4 w-4 shrink-0 text-[#b5e745]" />
                                                <div>
                                                    <span className="font-bold text-white">Diễn viên: </span>
                                                    <span className="text-zinc-300">
                                                        {Array.isArray(movie.actor)
                                                            ? movie.actor.filter(Boolean).slice(0, 8).join(", ")
                                                            : movie.actor}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Danh sách toàn bộ tập phim ngay bên dưới */}
                                {episodes.length > 0 && (
                                    <div className="border-t border-white/10 pt-5">
                                        <div className="mb-3 flex items-center justify-between">
                                            <h2 className="text-base font-bold text-white">
                                                Danh sách tập ({servers[0]?.server_name || "Vietsub"})
                                            </h2>
                                            {selectedEpisode && (
                                                <Link
                                                    to={watchUrl}
                                                    className="text-xs font-bold text-[#b5e745] hover:underline"
                                                >
                                                    Phát ngay tập đã chọn →
                                                </Link>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {episodes.map((ep) => (
                                                <Link
                                                    key={ep.slug}
                                                    to={`/watch/${movie.slug || slug}?tap=${encodeURIComponent(ep.slug)}`}
                                                    onClick={() =>
                                                        setEpisodeSelection({ slug, episode: ep.slug })
                                                    }
                                                    className={`min-w-14 rounded-md border px-3.5 py-2 text-center text-xs font-bold transition ${selectedEpisode === ep.slug
                                                        ? "border-[#b5e745] bg-[#b5e745] text-zinc-950"
                                                        : "border-white/10 bg-[#232d37] text-zinc-200 hover:border-[#b5e745] hover:bg-[#b5e745] hover:text-zinc-950"
                                                        }`}
                                                >
                                                    {ep.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "episodes" && (
                            <div>
                                <h2 className="mb-4 text-base font-bold text-white">
                                    Chọn tập muốn xem ({servers[0]?.server_name || "Server chính"})
                                </h2>
                                {episodes.length > 0 ? (
                                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
                                        {episodes.map((ep) => (
                                            <Link
                                                key={ep.slug}
                                                to={`/watch/${movie.slug || slug}?tap=${encodeURIComponent(ep.slug)}`}
                                                className="rounded-lg border border-white/10 bg-[#232d37] py-2.5 text-center text-xs font-bold text-white transition hover:border-[#b5e745] hover:bg-[#b5e745] hover:text-zinc-950"
                                            >
                                                {ep.name}
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-zinc-400">Phim chưa có danh sách tập.</p>
                                )}
                            </div>
                        )}

                        {activeTab === "trailer" && (
                            <div>
                                {trailerEmbedUrl ? (
                                    <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-black">
                                        <iframe
                                            src={trailerEmbedUrl}
                                            title={`Trailer ${movie.name}`}
                                            allowFullScreen
                                            className="h-full w-full"
                                        />
                                    </div>
                                ) : (
                                    <p className="py-8 text-center text-sm text-zinc-400">
                                        Phim này hiện chưa có video trailer.
                                    </p>
                                )}
                            </div>
                        )}

                        {activeTab === "images" && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="overflow-hidden rounded-lg border border-white/10">
                                    <img src={backdrop} alt="Backdrop" className="h-64 w-full object-cover" />
                                    <p className="bg-black/40 px-3 py-2 text-xs text-zinc-300">Ảnh bìa ngang (Backdrop)</p>
                                </div>
                                <div className="overflow-hidden rounded-lg border border-white/10">
                                    <img src={poster} alt="Poster" className="h-64 w-full object-cover" />
                                    <p className="bg-black/40 px-3 py-2 text-xs text-zinc-300">Poster chính thức</p>
                                </div>
                            </div>
                        )}
                    </section>
                </div>

                <div id="movie-business-panel" className="mt-6">
                    <MovieBusinessPanel movie={movie} />
                </div>
            </div>
        </MainLayout>
    );
}