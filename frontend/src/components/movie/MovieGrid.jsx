import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Crown } from "lucide-react";
import { vipApi } from "../../api/vipApi";

function getPosterCandidates(movie) {
    const candidates = new Set();

    for (const value of [movie.poster_url, movie.thumb_url]) {
        if (!value) continue;

        const path = String(value).trim();
        if (!path) continue;
        if (/^https?:\/\//i.test(path)) {
            candidates.add(path);
            continue;
        }
        if (path.startsWith("//")) {
            candidates.add(`https:${path}`);
            continue;
        }

        const relativePath = path.replace(/^\/+/, "");
        const movieUploadPath = relativePath.startsWith("uploads/movies/");
        const imagePath = movieUploadPath
            ? relativePath.slice("uploads/movies/".length)
            : relativePath;
        const bases = relativePath.startsWith("upload/vod/")
            ? ["https://phimimg.com/"]
            : [movie._imageBaseUrl, "https://phimapi.com/uploads/movies/"];

        for (const baseUrl of bases.filter(Boolean)) {
            try {
                candidates.add(new URL(imagePath, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`).toString());
            } catch {
                // Ignore malformed provider image URLs and try the next candidate.
            }
        }
    }

    return [...candidates, "/placeholder-movie.svg"];
}

function MovieCard({ movie, isVip = false }) {
    const posters = getPosterCandidates(movie);
    const [posterIndex, setPosterIndex] = useState(0);
    const title = movie.name || movie.title || "Phim chưa có tên";

    return (
        <Link to={`/movies/${movie.slug}`} className="group relative block aspect-[2/3] overflow-hidden rounded-md bg-zinc-900">
            <img
                src={posters[Math.min(posterIndex, posters.length - 1)]}
                alt={title}
                loading="lazy"
                onError={() => setPosterIndex((current) => Math.min(current + 1, posters.length - 1))}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute left-2 right-2 top-2 z-10 flex items-start justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                    {movie.year && <span className="rounded bg-amber-900/90 px-2 py-0.5 text-[11px] text-amber-100">{movie.year}</span>}
                    {movie.tmdb?.season && <span className="rounded bg-emerald-900/90 px-2 py-0.5 text-[11px] text-emerald-200">Phần {movie.tmdb.season}</span>}
                </div>

                {isVip && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-md">
                        <Crown className="h-3 w-3 fill-current" />
                        <span>VIP</span>
                    </span>
                )}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent px-2.5 pb-2.5 pt-8">
                <h2 className="truncate text-sm font-medium text-white transition-colors group-hover:text-emerald-300">{title}</h2>
                <p className="mt-0.5 truncate text-[11px] text-zinc-400">{movie.origin_name}</p>
            </div>
        </Link>
    );
}

export function MovieGrid({ movies = [] }) {
    const vipMoviesQuery = useQuery({
        queryKey: ["public-vip-movies"],
        queryFn: vipApi.listMovies,
        staleTime: 60_000,
    });

    const vipSlugs = useMemo(() => {
        const list = vipMoviesQuery.data?.data || vipMoviesQuery.data || [];
        return new Set(list.map((item) => item.movieSlug));
    }, [vipMoviesQuery.data]);

    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
                <MovieCard
                    key={movie._id || movie.slug}
                    movie={movie}
                    isVip={vipSlugs.has(movie.slug)}
                />
            ))}
        </div>
    );
}