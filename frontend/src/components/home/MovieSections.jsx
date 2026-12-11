import { useState, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight, Star, Play, ArrowRight, Loader2, Crown } from "lucide-react";
import { useLatestMovies } from "../../hooks/useMovies";
import { movieApi } from "../../api/movieApi";
import { publicApi } from "../../api/publicApi";
import { vipApi } from "../../api/vipApi";

function MovieCard({ movie, isVip = false }) {
    return (
        <Link
            to={`/movies/${movie.slug}`}
            className="group relative block rounded-md overflow-hidden bg-zinc-900 aspect-[2/3]"
        >
            <img
                src={movie.poster_url}
                alt={movie.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />

            {/* Hiển thị năm, Season (góc trên trái) & nhãn VIP (góc trên phải) */}
            <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1.5 z-10">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-block bg-amber-900/90 text-amber-100 text-[11px] font-medium px-2 py-0.5 rounded shadow">
                        {movie.year}
                    </span>
                    {movie.tmdb?.season && (
                        <span className="inline-block bg-emerald-900/90 text-emerald-200 text-[11px] font-medium px-2 py-0.5 rounded shadow">
                            Phần {movie.tmdb.season}
                        </span>
                    )}
                </div>

                {isVip && (
                    <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded shadow-md shrink-0">
                        <Crown className="w-3 h-3 fill-current" />
                        <span>VIP</span>
                    </span>
                )}
            </div>

            {/* Nút Play khi hover */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-amber-500/90 flex items-center justify-center text-black shadow-lg transform scale-75 group-hover:scale-100 transition-transform">
                    <Play className="w-6 h-6 fill-black ml-0.5" />
                </div>
            </div>

            {/* Tên phim ở đáy */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/90 to-transparent pt-8 pb-2.5 px-2.5 text-center">
                <h3 className="text-sm font-medium text-white truncate group-hover:text-amber-400 transition-colors">
                    {movie.name}
                </h3>
                <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {movie.origin_name}
                </p>
            </div>
        </Link>
    );
}

export function MovieSections() {
    const [currentPage, setCurrentPage] = useState(1);
    const sliderRef = useRef(null);
    const listSectionRef = useRef(null);

    // Lấy danh sách phim VIP từ Backend để gắn nhãn VIP
    const vipMoviesQuery = useQuery({
        queryKey: ["public-vip-movies"],
        queryFn: vipApi.listMovies,
        staleTime: 60_000,
    });

    const vipSlugs = useMemo(() => {
        const list = vipMoviesQuery.data?.data || vipMoviesQuery.data || [];
        return new Set(list.map((item) => item.movieSlug));
    }, [vipMoviesQuery.data]);

    // Luôn giữ trang 1 cho Slider Đề Xuất & Bảng Xếp Hạng cố định
    const { data: page1Data, isLoading: isLoadingPage1 } = useLatestMovies(1);
    // Dữ liệu theo trang đang chọn cho khu vực Phim Mới Cập Nhật
    const { data: currentData, isFetching } = useLatestMovies(currentPage);
    const rankingQuery = useQuery({
        queryKey: ["top-rated-movies"],
        queryFn: async () => {
            const ratedMovies = await publicApi.topRatedMovies(8);
            const details = await Promise.allSettled(
                ratedMovies.map((movie) => movieApi.getMovieDetail(movie.slug))
            );

            return ratedMovies.map((ratedMovie, index) => {
                const detailResult = details[index];
                const movie = detailResult.status === "fulfilled" ? detailResult.value.movie : null;

                return {
                    ...movie,
                    _id: ratedMovie.id,
                    slug: ratedMovie.slug,
                    name: movie?.name || ratedMovie.title || ratedMovie.slug,
                    origin_name: movie?.origin_name || ratedMovie.originalTitle || "",
                    poster_url: movie?.poster_url || ratedMovie.posterUrl || "/placeholder-movie.svg",
                    year: movie?.year || "",
                    averageScore: Number(ratedMovie.ratingAvg) || 0,
                    ratingCount: ratedMovie.ratingCount || 0,
                    metadataLoadFailed: detailResult.status === "rejected",
                };
            });
        },
        staleTime: 60_000,
    });

    const page1Movies = page1Data?.items || [];
    const recommendedMovies = page1Movies.slice(0, 12);
    const rankingMovies = rankingQuery.data || [];

    // Trang 1 thì lấy 12 phim sau của page 1; từ trang 2 trở đi lấy trọn vẹn 24 phim của trang đó
    const displayedMovies =
        currentPage === 1
            ? page1Movies.slice(12, 24)
            : currentData?.items || [];

    const totalPages = currentData?.pagination?.totalPages || 50;

    // Hàm chuyển trang + cuộn mượt lên đầu khu vực danh sách phim
    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
        setCurrentPage(newPage);
        if (listSectionRef.current) {
            const topPos =
                listSectionRef.current.getBoundingClientRect().top + window.scrollY - 90;
            window.scrollTo({ top: topPos, behavior: "smooth" });
        }
    };

    // Tính dãy số trang hiển thị thông minh (ví dụ: 1 ... 3 4 5 ... 50)
    const getPageNumbers = () => {
        const pages = [];
        const start = Math.max(1, currentPage - 2);
        const end = Math.min(totalPages, currentPage + 2);

        if (start > 1) {
            pages.push(1);
            if (start > 2) pages.push("...");
        }
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        if (end < totalPages) {
            if (end < totalPages - 1) pages.push("...");
            pages.push(totalPages);
        }
        return pages;
    };

    const scrollSlider = (direction) => {
        if (!sliderRef.current) return;
        const scrollAmount = direction === "left" ? -600 : 600;
        sliderRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    };

    if (isLoadingPage1) {
        return (
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12 text-zinc-400 flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                <span>Đang tải danh sách phim mới nhất...</span>
            </div>
        );
    }

    return (
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-8 space-y-12">
            {/* PHẦN 1: SLIDER PHIM ĐỀ XUẤT */}
            <section>
                <h2 className="text-xl font-normal tracking-wide text-amber-200/90 uppercase mb-4">
                    PHIM ĐỀ XUẤT
                </h2>

                <div className="relative group/slider">
                    <button
                        onClick={() => scrollSlider("left")}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-16 bg-black/60 hover:bg-black/90 text-white flex items-center justify-center rounded-r transition cursor-pointer"
                    >
                        <ChevronLeft className="w-7 h-7" />
                    </button>

                    <div
                        ref={sliderRef}
                        className="grid grid-flow-col auto-cols-[calc(50%-8px)] sm:auto-cols-[calc(33.333%-11px)] md:auto-cols-[calc(25%-12px)] lg:auto-cols-[calc(20%-13px)] gap-4 overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                    >
                        {recommendedMovies.map((movie) => (
                            <MovieCard
                                key={movie._id}
                                movie={movie}
                                isVip={vipSlugs.has(movie.slug)}
                            />
                        ))}
                    </div>

                    <button
                        onClick={() => scrollSlider("right")}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-16 bg-black/60 hover:bg-black/90 text-white flex items-center justify-center rounded-l transition cursor-pointer"
                    >
                        <ChevronRight className="w-7 h-7" />
                    </button>
                </div>
            </section>

            {/* PHẦN 2: CHIA 2 CỘT (PHIM MỚI CẬP NHẬT + BẢNG XẾP HẠNG) */}
            <section
                ref={listSectionRef}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
                <div className="lg:col-span-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-normal tracking-wide text-amber-200/90 uppercase">
                            PHIM MỚI CẬP NHẬT
                        </h2>
                        <span className="text-xs text-zinc-400">
                            Trang <strong className="text-emerald-400">{currentPage}</strong> / {totalPages}
                        </span>
                    </div>

                    {/* Lưới phim (hiển thị skeleton mờ nhẹ khi đang chuyển trang) */}
                    <div
                        className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 transition-opacity duration-200 ${isFetching ? "opacity-50 pointer-events-none" : "opacity-100"
                            }`}
                    >
                        {displayedMovies.map((movie) => (
                            <MovieCard
                                key={movie._id}
                                movie={movie}
                                isVip={vipSlugs.has(movie.slug)}
                            />
                        ))}
                    </div>

                    {/* KHU VỰC ĐIỀU HƯỚNG TRANG */}
                    <div className="mt-8 flex justify-center">
                        {currentPage === 1 ? (
                            <button
                                onClick={() => handlePageChange(2)}
                                className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/15 hover:border-emerald-400 text-zinc-100 hover:text-emerald-400 font-semibold text-sm px-8 py-3 rounded-full shadow-lg transition cursor-pointer"
                            >
                                <span>Xem thêm</span>
                                <ArrowRight className="w-4 h-4 text-emerald-400" />
                            </button>
                        ) : (
                            <nav
                                aria-label="Phân trang phim"
                                className="flex flex-wrap items-center justify-center gap-1.5"
                            >
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="w-9 h-9 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white disabled:opacity-40 transition cursor-pointer"
                                    title="Trang trước"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>

                                {getPageNumbers().map((page, idx) =>
                                    page === "..." ? (
                                        <span
                                            key={`dots-${idx}`}
                                            className="px-2 text-zinc-500 text-sm select-none"
                                        >
                                            ...
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            onClick={() => handlePageChange(page)}
                                            className={`min-w-[36px] h-9 px-2.5 rounded-md text-xs font-bold border transition cursor-pointer ${currentPage === page
                                                    ? "bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20"
                                                    : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border-white/10"
                                                }`}
                                        >
                                            {page}
                                        </button>
                                    )
                                )}

                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="w-9 h-9 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white disabled:opacity-40 transition cursor-pointer"
                                    title="Trang sau"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </nav>
                        )}
                    </div>
                </div>

                {/* Cột phải: Bảng xếp hạng */}
                <div className="lg:col-span-4 lg:sticky lg:top-24">
                    <h2 className="text-xl font-normal tracking-wide text-amber-200/90 uppercase mb-4">
                        BẢNG XẾP HẠNG
                    </h2>

                    <div className="space-y-3">
                        {rankingQuery.isPending ? (
                            <div className="flex items-center gap-2 text-sm text-zinc-400">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Đang tải bảng xếp hạng...</span>
                            </div>
                        ) : rankingQuery.isError ? (
                            <p className="text-sm text-red-400">Không thể tải bảng xếp hạng.</p>
                        ) : rankingMovies.length === 0 ? (
                            <p className="text-sm text-zinc-400">Chưa có phim được đánh giá.</p>
                        ) : rankingMovies.map((movie, idx) => {
                            const starCount = Math.round(movie.averageScore / 2);
                            const isVip = vipSlugs.has(movie.slug);
                            return (
                                <Link
                                    key={movie._id}
                                    to={`/movies/${movie.slug}`}
                                    className={`flex items-center gap-3.5 p-2 rounded-md transition ${idx % 2 === 1
                                            ? "bg-zinc-900/90"
                                            : "bg-transparent hover:bg-zinc-900/50"
                                        }`}
                                >
                                    <div className="relative shrink-0">
                                        <img
                                            src={movie.poster_url}
                                            alt={movie.name}
                                            className="w-16 h-20 object-cover rounded"
                                        />
                                        {isVip && (
                                            <span className="absolute top-1 right-1 inline-flex items-center gap-0.5 bg-red-600 text-white text-[9px] font-extrabold px-1 py-0.5 rounded shadow">
                                                <Crown className="w-2.5 h-2.5 fill-current" />
                                                VIP
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h4 className="text-sm font-semibold text-zinc-100 truncate hover:text-amber-400 transition">
                                            {movie.name}
                                        </h4>
                                        <p className="text-xs text-zinc-400 mt-1">
                                            {movie.year ? `${movie.year} · ` : ""}
                                            {movie.averageScore.toFixed(1)}/10 · {movie.ratingCount} lượt
                                        </p>
                                        {movie.metadataLoadFailed && (
                                            <p className="text-[10px] text-amber-500 mt-1">
                                                Chưa tải được thông tin phim
                                            </p>
                                        )}
                                        <div className="flex items-center gap-0.5 mt-1.5">
                                            {Array.from({ length: 5 }).map((_, starIdx) => (
                                                <Star
                                                    key={starIdx}
                                                    className={`w-3.5 h-3.5 ${starIdx < starCount
                                                            ? "text-amber-400 fill-amber-400"
                                                            : "text-zinc-600"
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
}