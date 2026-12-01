import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useParams } from "react-router";
import { movieApi } from "../api/movieApi";
import { MovieGrid } from "../components/movie/MovieGrid";

const TYPE_LABELS = {
    "phim-bo": "Phim bộ",
    "phim-le": "Phim lẻ",
    "hoat-hinh": "Hoạt hình",
    "tv-shows": "TV Shows",
};

export function MovieListingPage({ typeSlug }) {
    const { slug: routeSlug } = useParams();
    const slug = typeSlug || routeSlug;
    const isType = Boolean(typeSlug);
    const [page, setPage] = useState(1);
    const genres = useQuery({
        queryKey: ["movie-genres"],
        queryFn: movieApi.getGenres,
        enabled: !isType,
        staleTime: 30 * 60_000,
    });
    const listing = useQuery({
        queryKey: [isType ? "movie-type" : "movie-genre", slug, page],
        queryFn: () => isType ? movieApi.getMoviesByType(slug, page) : movieApi.getMoviesByGenre(slug, page),
        enabled: Boolean(slug),
        staleTime: 60_000,
    });

    const genre = genres.data?.find((item) => item.slug === slug);
    const title = isType ? TYPE_LABELS[slug] || slug : genre?.name || slug.replaceAll("-", " ");
    const totalPages = listing.data?.pagination?.totalPages || 1;

    const changePage = (nextPage) => {
        setPage(nextPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="min-h-screen bg-zinc-950 px-4 pb-16 pt-28 text-white sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Danh mục phim</p>
                <h1 className="text-3xl font-bold">{title}</h1>
                {listing.isLoading && <div className="mt-10 flex items-center gap-2 text-zinc-400"><Loader2 className="h-5 w-5 animate-spin" /> Đang tải phim...</div>}
                {listing.isError && <p role="alert" className="mt-8 rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200">Không tải được danh sách phim. Vui lòng thử lại sau.</p>}
                {listing.isSuccess && (
                    <>
                        <div className="mb-5 mt-6 flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-sm text-zinc-400">{listing.data.pagination.totalItems} phim · Trang {page}/{totalPages}</p>
                        </div>
                        {listing.data.items.length ? <MovieGrid movies={listing.data.items} /> :
                            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-zinc-400">Danh mục chưa có phim.</p>}
                        {totalPages > 1 && (
                            <div className="mt-8 flex items-center justify-center gap-4">
                                <button onClick={() => changePage(page - 1)} disabled={page <= 1} className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-40">Trang trước</button>
                                <span className="text-sm text-zinc-400">{page} / {totalPages}</span>
                                <button onClick={() => changePage(page + 1)} disabled={page >= totalPages} className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-40">Trang sau</button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
