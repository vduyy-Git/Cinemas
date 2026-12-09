import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams, useNavigate, Link } from "react-router";
import { MediaPlayer, MediaProvider, Poster } from "@vidstack/react";
import { DefaultVideoLayout, defaultLayoutIcons } from "@vidstack/react/player/layouts/default";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import {
    ChevronLeft,
    Server,
    Calendar,
    Clock,
    Globe,
    Star,
    AlertCircle,
    Maximize2,
    Minimize2,
    ChevronDown,
    Crown,
    Lock,
} from "lucide-react";
import { useMovieDetail } from "../hooks/useMovies";
import { useAuth } from "../context/AuthContext";
import { accountApi } from "../api/accountApi";
import { vipApi } from "../api/vipApi";
import { VipModal } from "../components/common/VipModal";
import { MovieBusinessPanel } from "../components/watch/MovieBusinessPanel";

export function WatchPage() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data, isLoading, isError } = useMovieDetail(slug);

    const [selectedServerIdx, setSelectedServerIdx] = useState(0);
    const [isCropFill, setIsCropFill] = useState(true); // Phủ kín 100% khung hình, bỏ 2 dải đen trên dưới
    const [showOverlay, setShowOverlay] = useState(true);
    const [durationSeconds, setDurationSeconds] = useState(0);
    const [vipModalOpen, setVipModalOpen] = useState(false);

    const currentTimeRef = useRef(0);
    const lastSavedSecondRef = useRef(0);
    const { user, role } = useAuth();

    // Kiểm tra quyền truy cập phim VIP
    const vipAccess = useQuery({
        queryKey: ["vip-access", slug, user?.id],
        queryFn: () => vipApi.checkAccess(slug),
        enabled: Boolean(slug),
    });

    const accessData = vipAccess.data?.data || vipAccess.data;
    const isStaff = role === "admin" || role === "moderator";
    const isVipMovie = Boolean(accessData?.vipMovie);
    const canWatchVip = isStaff || (accessData ? Boolean(accessData.canWatch) : true);
    const isLockedByVip = isVipMovie && !canWatchVip;

    const movie = data?.movie;
    const episodes = data?.episodes || [];
    const currentServer = episodes[selectedServerIdx] || episodes[0];
    const serverEpisodes = currentServer?.server_data || [];

    const currentEpisodeSlug = searchParams.get("tap");
    const currentEpisode = useMemo(() => {
        if (!serverEpisodes.length) return null;
        if (!currentEpisodeSlug) return serverEpisodes[0];
        return (
            serverEpisodes.find((ep) => ep.slug === currentEpisodeSlug) ||
            serverEpisodes[0]
        );
    }, [serverEpisodes, currentEpisodeSlug]);

    const savedHistory = useQuery({
        queryKey: ["watch-history-resume", user?.id, movie?.slug],
        queryFn: accountApi.watchHistory.list,
        enabled: Boolean(user && movie?.slug && !isLockedByVip),
        staleTime: 1000 * 30,
    });
    const savedEntry = savedHistory.data?.find((entry) => entry.movieSlug === movie?.slug);
    const resumeSeconds =
        savedEntry &&
            currentEpisode &&
            savedEntry.episodeSlug === currentEpisode.slug &&
            !savedEntry.completed
            ? savedEntry.progressSeconds || 0
            : 0;

    const saveWatchHistory = useCallback(
        async (progressSeconds, duration = durationSeconds) => {
            if (!user || !movie || !currentEpisode || isLockedByVip || progressSeconds < 1) return;
            const seconds = Math.max(0, Math.floor(progressSeconds));
            try {
                await accountApi.watchHistory.save({
                    movieSlug: movie.slug,
                    movieTitle: movie.name || movie.origin_name || movie.slug,
                    posterUrl: movie.poster_url || movie.thumb_url || null,
                    episodeSlug: currentEpisode.slug || "full",
                    episodeName: currentEpisode.name || null,
                    progressSeconds: seconds,
                    durationSeconds: duration > 0 ? Math.floor(duration) : 0,
                });
            } catch {
                // Playback should keep running if history recording is unavailable.
            }
        },
        [user, movie, currentEpisode, durationSeconds, isLockedByVip]
    );

    const handleTimeUpdate = (detail) => {
        const seconds = Math.floor(detail?.currentTime || 0);
        currentTimeRef.current = seconds;
        if (user && seconds - lastSavedSecondRef.current >= 30) {
            lastSavedSecondRef.current = seconds;
            void saveWatchHistory(seconds);
        }
    };

    const saveOnPause = () => {
        const seconds = currentTimeRef.current;
        if (user && seconds > lastSavedSecondRef.current) {
            lastSavedSecondRef.current = seconds;
            void saveWatchHistory(seconds);
        }
    };

    useEffect(() => {
        setSelectedServerIdx(0);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [slug]);

    useEffect(() => {
        currentTimeRef.current = 0;
        lastSavedSecondRef.current = 0;
        setDurationSeconds(0);
    }, [slug, currentEpisode?.slug]);

    // Tự động ẩn thanh tiêu đề nổi sau 3.5s nếu không di chuột
    useEffect(() => {
        let timeout;
        const handleMouseMove = () => {
            setShowOverlay(true);
            clearTimeout(timeout);
            timeout = setTimeout(() => setShowOverlay(false), 3500);
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            clearTimeout(timeout);
        };
    }, []);

    const handleSelectEpisode = (epSlug) => {
        setSearchParams({ tap: epSlug });
    };

    if (isLoading) {
        return (
            <div className="w-screen h-screen bg-black text-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-zinc-400">Đang tải nguồn phát phim...</p>
                </div>
            </div>
        );
    }

    if (isError || !movie) {
        return (
            <div className="w-screen h-screen bg-zinc-950 text-white flex flex-col items-center justify-center px-4 text-center">
                <AlertCircle className="w-14 h-14 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Không tìm thấy nguồn phát phim</h2>
                <p className="text-zinc-400 text-sm max-w-md mb-6">
                    Bộ phim này có thể chưa được cập nhật trên hệ thống hoặc đường dẫn không tồn tại.
                </p>
                <Link
                    to="/"
                    className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-2.5 rounded-md transition"
                >
                    Quay lại trang chủ
                </Link>
            </div>
        );
    }

    const streamUrl = currentEpisode?.link_m3u8;
    const embedUrl = currentEpisode?.link_embed;
    const posterUrl = movie.thumb_url || movie.poster_url;

    return (
        <div className="min-h-screen bg-zinc-950 text-white">
            {/* PHẦN 1: KHUNG VIDEO TRÀN VIỀN 100% MÀN HÌNH GIỐNG VIEON */}
            <div className="relative w-screen h-screen bg-black overflow-hidden select-none">
                {/* Thanh Header nổi đè lên mép trên Video */}
                <div
                    className={`absolute top-0 inset-x-0 z-30 flex items-center justify-between px-5 sm:px-8 pt-5 pb-12 bg-gradient-to-b from-black/85 via-black/40 to-transparent transition-opacity duration-300 pointer-events-none ${showOverlay || isLockedByVip ? "opacity-100" : "opacity-0"
                        }`}
                >
                    {/* Góc trên trái: Nút quay lại + Tên phim */}
                    <div className="flex items-center gap-3 pointer-events-auto">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-1.5 rounded-full hover:bg-white/15 text-white transition cursor-pointer"
                            title="Quay lại"
                        >
                            <ChevronLeft className="w-7 h-7" />
                        </button>
                        <div>
                            <div className="flex items-center gap-2">
                                {isVipMovie && (
                                    <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-1.5 py-0.5 text-[11px] font-black text-zinc-950">
                                        <Crown className="h-3 w-3 fill-current" /> VIP
                                    </span>
                                )}
                                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-white/15 text-zinc-200">
                                    {movie.quality || "HD"}
                                </span>
                                {currentEpisode?.name && (
                                    <span className="text-xs text-emerald-400 font-semibold">
                                        {currentEpisode.name}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-lg sm:text-2xl font-bold text-white drop-shadow">
                                {movie.name}
                            </h1>
                        </div>
                    </div>

                    {/* Góc trên phải: Nút Zoom phủ kín + Logo CINEON */}
                    <div className="flex items-center gap-5 pointer-events-auto">
                        {!isLockedByVip && (
                            <button
                                onClick={() => setIsCropFill(!isCropFill)}
                                className="hidden sm:flex items-center gap-1.5 bg-black/50 hover:bg-black/80 border border-white/20 text-xs text-zinc-200 px-3 py-1.5 rounded-md backdrop-blur-sm transition cursor-pointer"
                                title="Chuyển đổi tỷ lệ khung hình"
                            >
                                {isCropFill ? (
                                    <>
                                        <Minimize2 className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>Tỷ lệ gốc</span>
                                    </>
                                ) : (
                                    <>
                                        <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>Phủ kín màn hình</span>
                                    </>
                                )}
                            </button>
                        )}

                        <Link
                            to="/"
                            className="flex items-center gap-1 text-2xl font-black tracking-tight text-white drop-shadow"
                        >
                            <span>CINE</span>
                            <span className="bg-emerald-500 text-black px-2 py-0.5 rounded-full text-xl font-extrabold">
                                ON
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Trình phát Video */}
                {vipAccess.isLoading ? (
                    <div className="grid h-full place-items-center text-sm text-zinc-400">
                        Đang kiểm tra quyền truy cập...
                    </div>
                ) : isLockedByVip ? (
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-4 text-center">
                        {posterUrl && (
                            <img
                                src={posterUrl}
                                alt={movie.name}
                                className="absolute inset-0 h-full w-full object-cover opacity-25 blur-md"
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/75 to-zinc-950/80" />

                        <div className="relative z-10 max-w-md rounded-3xl border border-amber-400/35 bg-zinc-950/90 p-7 shadow-2xl backdrop-blur-md">
                            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40">
                                <Lock className="h-7 w-7" />
                            </div>
                            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-black uppercase text-zinc-950">
                                <Crown className="h-3 w-3 fill-current" /> Nội dung dành riêng cho VIP
                            </div>
                            <h2 className="mt-3 text-xl font-extrabold text-white">
                                Phim yêu cầu gói CINEON VIP
                            </h2>
                            <p className="mt-2 text-sm text-zinc-400">
                                Kích hoạt gói <b className="text-amber-300">VIP 30 ngày (0đ)</b> ngay để mở khóa bộ phim này và toàn bộ kho phim độc quyền.
                            </p>
                            <button
                                onClick={() => setVipModalOpen(true)}
                                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-zinc-950 transition hover:bg-amber-300 cursor-pointer"
                            >
                                <Crown className="h-4 w-4 fill-current" />
                                <span>Kích hoạt VIP 0đ ngay</span>
                            </button>
                        </div>
                    </div>
                ) : streamUrl ? (
                    user && savedHistory.isLoading ? (
                        <div className="grid h-full place-items-center text-sm text-zinc-400">
                            Đang tải vị trí xem...
                        </div>
                    ) : (
                        <MediaPlayer
                            key={`${currentEpisode?.slug || "full"}:${streamUrl}`}
                            title={`${movie.name} - ${currentEpisode?.name || ""}`}
                            src={streamUrl}
                            currentTime={resumeSeconds}
                            autoPlay
                            playsInline
                            onTimeUpdate={handleTimeUpdate}
                            onDurationChange={(duration) => setDurationSeconds(Math.floor(duration || 0))}
                            onPause={saveOnPause}
                            onEnded={() =>
                                void saveWatchHistory(durationSeconds || currentTimeRef.current, durationSeconds)
                            }
                            className={`w-full h-full ${isCropFill ? "[&_video]:object-cover" : "[&_video]:object-contain"
                                }`}
                        >
                            <MediaProvider>
                                {posterUrl && (
                                    <Poster
                                        className="vds-poster object-cover"
                                        src={posterUrl}
                                        alt={movie.name}
                                    />
                                )}
                            </MediaProvider>
                            <DefaultVideoLayout icons={defaultLayoutIcons} />
                        </MediaPlayer>
                    )
                ) : embedUrl ? (
                    user && savedHistory.isLoading ? (
                        <div className="grid h-full place-items-center text-sm text-zinc-400">
                            Đang tải lịch sử xem...
                        </div>
                    ) : (
                        <iframe
                            src={embedUrl}
                            title={movie.name}
                            onLoad={() => {
                                if (!user) return;
                                const savedSeconds =
                                    savedEntry?.episodeSlug === currentEpisode?.slug
                                        ? savedEntry.progressSeconds
                                        : 0;
                                void saveWatchHistory(
                                    Math.max(1, savedSeconds || 0),
                                    savedEntry?.durationSeconds || 0
                                );
                            }}
                            allowFullScreen
                            className="w-full h-full border-0"
                        />
                    )
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400">
                        <AlertCircle className="w-10 h-10 mb-2 text-amber-400" />
                        <p>Tập phim này hiện chưa có link phát.</p>
                    </div>
                )}

                {/* Gợi ý cuộn xuống xem danh sách tập */}
                <div
                    className={`absolute bottom-16 right-6 z-20 pointer-events-none transition-opacity duration-300 ${showOverlay ? "opacity-80" : "opacity-0"
                        }`}
                >
                    <div className="flex items-center gap-1 text-[11px] text-zinc-300 bg-black/60 px-2.5 py-1 rounded-full border border-white/10">
                        <span>Cuộn xuống để chọn tập</span>
                        <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
                    </div>
                </div>
            </div>

            {/* PHẦN 2: CHỌN SERVER, DANH SÁCH TẬP & THÔNG TIN PHIM (CUỘN XUỐNG ĐỂ XEM) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
                {/* Chọn Server & Danh sách tập */}
                <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-5 sm:p-6">
                    {episodes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-3 pb-5 border-b border-white/10">
                            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-300 mr-2">
                                <Server className="w-4 h-4 text-emerald-400" />
                                <span>Nguồn phát:</span>
                            </div>
                            {episodes.map((srv, idx) => (
                                <button
                                    key={srv.server_name}
                                    onClick={() => setSelectedServerIdx(idx)}
                                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${selectedServerIdx === idx
                                            ? "bg-emerald-500 text-black"
                                            : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                        }`}
                                >
                                    {srv.server_name}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="mt-5">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 mb-3">
                            Danh sách tập ({serverEpisodes.length} tập)
                        </h3>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 lg:grid-cols-12 gap-2.5 max-h-64 overflow-y-auto pr-1">
                            {serverEpisodes.map((ep) => {
                                const isCurrent = currentEpisode?.slug === ep.slug;
                                return (
                                    <button
                                        key={ep.slug}
                                        onClick={() => handleSelectEpisode(ep.slug)}
                                        className={`py-2 px-2 rounded-md text-xs font-semibold truncate transition cursor-pointer border ${isCurrent
                                                ? "bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20"
                                                : "bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 border-white/5"
                                            }`}
                                        title={ep.name}
                                    >
                                        {ep.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Thông tin chi tiết bộ phim */}
                <div className="bg-zinc-900/50 border border-white/10 rounded-xl p-6 flex flex-col md:flex-row gap-6">
                    <img
                        src={movie.poster_url}
                        alt={movie.name}
                        className="w-36 sm:w-44 aspect-[2/3] object-cover rounded-lg shrink-0 shadow-lg self-start"
                    />

                    <div className="flex-1 space-y-3">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                                    {movie.name}
                                </h2>
                                {isVipMovie && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-xs font-black text-zinc-950">
                                        <Crown className="h-3.5 w-3.5 fill-current" /> PHIM VIP
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-emerald-400 font-medium mt-0.5">
                                {movie.origin_name}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 pt-1">
                            {movie.tmdb?.vote_average > 0 && (
                                <span className="inline-flex items-center gap-1 bg-amber-400/15 text-amber-400 border border-amber-400/30 px-2 py-0.5 rounded font-bold">
                                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                                    {movie.tmdb.vote_average.toFixed(1)}
                                </span>
                            )}
                            {movie.quality && (
                                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                                    {movie.quality}
                                </span>
                            )}
                            {movie.lang && (
                                <span className="bg-zinc-800 px-2 py-0.5 rounded">
                                    {movie.lang}
                                </span>
                            )}
                            {movie.year && (
                                <span className="inline-flex items-center gap-1 text-zinc-400">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {movie.year}
                                </span>
                            )}
                            {movie.time && (
                                <span className="inline-flex items-center gap-1 text-zinc-400">
                                    <Clock className="w-3.5 h-3.5" />
                                    {movie.time}
                                </span>
                            )}
                            {movie.country?.[0]?.name && (
                                <span className="inline-flex items-center gap-1 text-zinc-400">
                                    <Globe className="w-3.5 h-3.5" />
                                    {movie.country[0].name}
                                </span>
                            )}
                        </div>

                        {movie.category?.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {movie.category.map((cat) => (
                                    <Link
                                        key={cat.id || cat.slug}
                                        to={`/the-loai/${cat.slug}`}
                                        className="text-xs bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 px-2.5 py-1 rounded-full transition"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        )}

                        <p
                            className="text-sm text-zinc-300 leading-relaxed pt-2"
                            dangerouslySetInnerHTML={{
                                __html: movie.content || "Đang cập nhật nội dung phim...",
                            }}
                        />
                    </div>
                </div>
            </div>

            <MovieBusinessPanel movie={movie} currentEpisode={currentEpisode} />

            {/* Modal Kích hoạt VIP 0đ */}
            <VipModal open={vipModalOpen} onClose={() => setVipModalOpen(false)} />
        </div>
    );
}