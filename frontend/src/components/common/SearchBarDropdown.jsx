import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, Play, Loader2, X, ArrowRight, Check } from "lucide-react";
import { movieApi } from "../../api/movieApi";

export function SearchBarDropdown({
    onSelectMovie,
    placeholder = "Tên phim, diễn viên, thể loại...",
    className = "",
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [debouncedKeyword, setDebouncedKeyword] = useState("");
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    const isPickerMode = typeof onSelectMovie === "function";

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedKeyword(input.trim());
        }, 350);
        return () => clearTimeout(timer);
    }, [input]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Chỉ tải gợi ý mặc định khi dùng ở Navbar (không bật ở Admin)
    const trendingQuery = useQuery({
        queryKey: ["search-trending-movies"],
        queryFn: () => movieApi.getLatestMovies(1),
        staleTime: 10 * 60_000,
        enabled: !isPickerMode && isOpen && debouncedKeyword.length < 2,
    });

    const searchQuery = useQuery({
        queryKey: ["navbar-live-search", debouncedKeyword],
        queryFn: () => movieApi.searchMovies(debouncedKeyword, 1),
        enabled: isOpen && debouncedKeyword.length >= 2,
        staleTime: 60_000,
    });

    const isSearchingMode = debouncedKeyword.length >= 2;
    const rawItems = isSearchingMode
        ? searchQuery.data?.items || []
        : trendingQuery.data?.items || [];
    const previewMovies = rawItems.slice(0, 5);
    const totalItems = searchQuery.data?.pagination?.totalItems || 0;

    // Ở Admin (isPickerMode): chỉ mở dropdown khi đã gõ từ 2 ký tự trở lên
    const shouldShowDropdown = isOpen && (!isPickerMode || isSearchingMode);

    const handleGoToFullSearch = (e) => {
        e?.preventDefault();
        if (isPickerMode) return;
        const kw = input.trim();
        setIsOpen(false);
        if (kw.length >= 2) {
            navigate(`/tim-kiem?keyword=${encodeURIComponent(kw)}&page=1`);
        } else {
            navigate("/tim-kiem");
        }
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {/* Ô nhập tìm kiếm */}
            <form
                onSubmit={handleGoToFullSearch}
                className={`flex items-center rounded-lg border transition-all duration-200 ${isPickerMode
                    ? "w-full bg-zinc-950 border-white/10 focus-within:border-emerald-400"
                    : isOpen
                        ? "w-64 sm:w-80 md:w-96 bg-zinc-900 border-emerald-400/60 shadow-lg"
                        : "w-44 sm:w-64 md:w-72 bg-white/10 hover:bg-white/15 border-white/15"
                    }`}
            >
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onFocus={() => setIsOpen(true)}
                    onChange={(e) => {
                        setInput(e.target.value);
                        if (!isOpen) setIsOpen(true);
                    }}
                    placeholder={placeholder}
                    className="w-full bg-transparent px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-400 outline-none"
                />

                {input && (
                    <button
                        type="button"
                        onClick={() => {
                            setInput("");
                            setDebouncedKeyword("");
                            inputRef.current?.focus();
                        }}
                        className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                        title="Xóa từ khóa"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}

                <button
                    type="submit"
                    className="p-2 text-zinc-300 hover:text-emerald-400 transition cursor-pointer"
                    title="Tìm kiếm"
                >
                    <Search className="w-4 h-4" />
                </button>
            </form>

            {/* Dropdown kết quả */}
            {shouldShowDropdown && (
                <div
                    className={`absolute mt-2 rounded-xl bg-zinc-900/98 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden z-50 ${isPickerMode ? "left-0 right-0 w-full" : "right-0 w-[340px] sm:w-[420px]"
                        }`}
                >
                    <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-zinc-950/60">
                        <span className="text-xs sm:text-sm font-bold text-white">
                            {isSearchingMode
                                ? `Kết quả cho “${debouncedKeyword}”`
                                : "Tìm kiếm nhiều nhất"}
                        </span>
                        {(searchQuery.isFetching || trendingQuery.isFetching) && (
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        )}
                    </div>

                    <div className="divide-y divide-white/5 max-h-[380px] overflow-y-auto">
                        {previewMovies.length > 0 ? (
                            previewMovies.map((movie) =>
                                isPickerMode ? (
                                    <button
                                        key={movie._id || movie.slug}
                                        type="button"
                                        onClick={() => {
                                            onSelectMovie(movie);
                                            setInput("");
                                            setDebouncedKeyword("");
                                            setIsOpen(false);
                                        }}
                                        className="group flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-emerald-400/15 transition cursor-pointer"
                                    >
                                        <img
                                            src={movie.thumb_url || movie.poster_url}
                                            alt={movie.name}
                                            className="w-20 h-12 object-cover rounded bg-zinc-800 shrink-0"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <h4 className="text-sm font-semibold text-zinc-100 truncate group-hover:text-emerald-400 transition">
                                                {movie.name}
                                            </h4>
                                            <p className="text-xs text-zinc-400 truncate mt-0.5">
                                                {movie.origin_name} {movie.year ? `(${movie.year})` : ""}
                                            </p>
                                        </div>

                                    </button>
                                ) : (
                                    <Link
                                        key={movie._id}
                                        to={`/movies/${movie.slug}`}
                                        onClick={() => setIsOpen(false)}
                                        className="group flex items-center gap-3.5 px-4 py-2.5 hover:bg-white/10 transition"
                                    >
                                        <img
                                            src={movie.thumb_url || movie.poster_url}
                                            alt={movie.name}
                                            className="w-24 h-14 object-cover rounded bg-zinc-800 shrink-0"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <h4 className="text-sm font-semibold text-zinc-100 truncate group-hover:text-emerald-400 transition">
                                                {movie.name}
                                            </h4>
                                            <p className="text-xs text-zinc-400 truncate mt-0.5">
                                                {movie.origin_name} {movie.year ? `(${movie.year})` : ""}
                                            </p>
                                        </div>
                                        <Play className="w-4 h-4 text-zinc-300 fill-zinc-300 group-hover:text-emerald-400 group-hover:fill-emerald-400 shrink-0 transition" />
                                    </Link>
                                )
                            )
                        ) : !searchQuery.isFetching && !trendingQuery.isFetching ? (
                            <div className="px-4 py-8 text-center text-xs text-zinc-400">
                                Không tìm thấy phim nào khớp với từ khóa này.
                            </div>
                        ) : null}
                    </div>

                    {!isPickerMode && isSearchingMode && previewMovies.length > 0 && (
                        <button
                            type="button"
                            onClick={handleGoToFullSearch}
                            className="w-full py-3 px-4 bg-zinc-950/80 hover:bg-emerald-500/15 border-t border-white/10 flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-400 transition cursor-pointer"
                        >
                            <span>
                                Xem tất cả {totalItems > 0 ? `${totalItems} ` : ""}kết quả
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}