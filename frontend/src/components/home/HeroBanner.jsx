import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Play, Info, Volume2, VolumeX, ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_MOVIES } from "../../constants/moviesData";
import { publicApi } from "../../api/publicApi";

function getYouTubeId(url) {
    if (!url) return null;
    const match = url.match(
        /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
}

export function HeroBanner({ movies = HERO_MOVIES }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isMuted, setIsMuted] = useState(true);
    const iframeRef = useRef(null);

    const banners = useQuery({
        queryKey: ["public-banners"],
        queryFn: publicApi.activeBanners,
        staleTime: 1000 * 60 * 5,
    });

    const apiMovies = (banners.data || []).map((banner) => ({
        id: banner.id,
        slug: banner.movieSlug,
        title: banner.title,
        subtitle: banner.subtitle,
        genre: banner.genreText,
        rank: banner.rankText,
        ageRating: banner.ageRating,
        description: banner.description,
        backdrop: banner.backdropUrl,
        videoUrl: banner.trailerUrl,
    }));

    const displayMovies = apiMovies.length ? apiMovies : movies;
    const currentMovie = displayMovies[currentIndex];
    const ytId = getYouTubeId(currentMovie?.videoUrl);

    useEffect(() => {
        if (currentIndex >= displayMovies.length) setCurrentIndex(0);
    }, [currentIndex, displayMovies.length]);

    // Gửi lệnh bật/tắt tiếng tới YouTube iframe qua postMessage mà không reload video
    const syncMuteState = (muted) => {
        const win = iframeRef.current?.contentWindow;
        if (!win) return;
        win.postMessage(
            JSON.stringify({
                event: "command",
                func: muted ? "mute" : "unMute",
                args: [],
            }),
            "*"
        );
        if (!muted) {
            win.postMessage(
                JSON.stringify({
                    event: "command",
                    func: "setVolume",
                    args: [100],
                }),
                "*"
            );
        }
    };

    const handleToggleMute = () => {
        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        syncMuteState(nextMuted);
    };

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev === 0 ? displayMovies.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % displayMovies.length);
    };

    if (!currentMovie) return null;

    return (
        <section className="relative w-full h-[85vh] min-h-[580px] overflow-hidden bg-zinc-950 select-none">
            {/* Ảnh bìa làm nền dự phòng */}
            <img
                src={currentMovie.backdrop}
                alt={currentMovie.title}
                className="absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* Video YouTube trailer tự động chạy */}
            {ytId && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <iframe
                        ref={iframeRef}
                        key={ytId}
                        onLoad={() => syncMuteState(isMuted)}
                        src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&enablejsapi=1&loop=1&playlist=${ytId}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&start=10`}
                        title={currentMovie.title}
                        allow="autoplay; encrypted-media"
                        className="absolute top-1/2 left-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 object-cover"
                    />
                </div>
            )}

            {/* Lớp phủ Gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/120 via-zinc-950/25 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/20" />

            {/* Nội dung thông tin phim góc trái dưới */}
            <div className="relative z-20 h-full flex flex-col justify-end pb-14 px-6 lg:px-12 max-w-2xl">
                <h1 className="text-3xl sm:text-5xl font-extrabold text-amber-200 tracking-wide uppercase drop-shadow-md">
                    {currentMovie.title}
                </h1>
                <p className="text-xs sm:text-sm tracking-[0.25em] text-amber-100/80 uppercase mt-1 mb-4">
                    {currentMovie.subtitle}
                </p>

                <div className="flex items-center gap-3 text-sm font-medium text-zinc-200 mb-3">
                    <span>{currentMovie.genre}</span>
                    {currentMovie.rank && (
                        <>
                            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-bold px-1.5 py-0.5 rounded">
                                TOP 10
                            </span>
                            <span className="text-zinc-300">{currentMovie.rank}</span>
                        </>
                    )}
                </div>

                <p className="text-sm text-zinc-300 line-clamp-3 leading-relaxed mb-6">
                    {currentMovie.description}
                </p>

                <div className="flex items-center gap-3">
                    <Link
                        to={`/movies/${currentMovie.slug}`}
                        className="flex items-center gap-2 bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-md transition"
                    >
                        <Play className="w-5 h-5 fill-black" />
                        <span>Xem ngay</span>
                    </Link>
                    <Link
                        to={`/movies/${currentMovie.slug}`}
                        className="flex items-center gap-2 bg-zinc-800/80 hover:bg-zinc-700/80 text-white border border-zinc-600 font-medium px-6 py-3 rounded-md backdrop-blur-sm transition"
                    >
                        <Info className="w-5 h-5" />
                        <span>Chi tiết</span>
                    </Link>
                </div>
            </div>

            {/* Cụm điều khiển góc phải dưới */}
            <div className="absolute bottom-14 right-6 lg:right-12 z-20 flex flex-col items-end gap-5">
                {currentMovie.ageRating && (
                    <div className="bg-black/60 backdrop-blur-md border-l-2 border-amber-400 text-white text-xs font-bold px-3 py-1">
                        {currentMovie.ageRating}
                    </div>
                )}

                {ytId && (
                    <button
                        onClick={handleToggleMute}
                        title={isMuted ? "Bật tiếng" : "Tắt tiếng"}
                        className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 border border-zinc-600 flex items-center justify-center text-white transition cursor-pointer"
                    >
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                )}

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                        {displayMovies.map((movie, idx) => (
                            <button
                                key={movie.id}
                                onClick={() => setCurrentIndex(idx)}
                                aria-label={`Slide ${idx + 1}`}
                                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${idx === currentIndex
                                        ? "w-8 bg-white"
                                        : "w-2.5 bg-zinc-500/70 hover:bg-zinc-400"
                                    }`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrev}
                            className="w-9 h-9 rounded-full border border-zinc-500/80 hover:border-white bg-black/40 hover:bg-black/70 flex items-center justify-center text-white transition cursor-pointer"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleNext}
                            className="w-9 h-9 rounded-full border border-zinc-500/80 hover:border-white bg-black/40 hover:bg-black/70 flex items-center justify-center text-white transition cursor-pointer"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}