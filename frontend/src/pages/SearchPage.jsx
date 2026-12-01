import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Loader2 } from "lucide-react";
import { useSearchParams } from "react-router";
import { movieApi } from "../api/movieApi";
import { MovieGrid } from "../components/movie/MovieGrid";

export function SearchPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const keyword = (searchParams.get("keyword") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const [input, setInput] = useState(keyword);

    useEffect(() => setInput(keyword), [keyword]);

    const search = useQuery({
        queryKey: ["movie-search", keyword, page],
        queryFn: () => movieApi.searchMovies(keyword, page),
        enabled: keyword.length >= 2,
        staleTime: 60_000,
    });

    const submit = (event) => {
        event.preventDefault();
        const value = input.trim();
        if (value.length < 2) return;
        setSearchParams({ keyword: value, page: "1" });
    };

    const changePage = (nextPage) => {
        setSearchParams({ keyword, page: String(nextPage) });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const totalPages = search.data?.pagination?.totalPages || 1;

    return (
        <div className="min-h-screen bg-zinc-950 px-4 pb-16 pt-28 text-white sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-3xl font-bold">Tìm kiếm phim</h1>
                <p className="mt-2 text-sm text-zinc-400">Tìm theo tên phim tiếng Việt hoặc tên gốc.</p>
                <form onSubmit={submit} className="mt-6 flex max-w-2xl gap-2">
                    <input
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        placeholder="Nhập tên phim..."
                        aria-label="Từ khóa tìm kiếm"
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-zinc-900 px-4 py-3 outline-none focus:border-emerald-400"
                    />
                    <button type="submit" disabled={input.trim().length < 2} className="inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50">
                        <Search className="h-4 w-4" /> Tìm
                    </button>
                </form>

                {!keyword && <p className="mt-8 text-sm text-zinc-500">Nhập ít nhất 2 ký tự để tìm phim.</p>}
                {keyword.length === 1 && <p className="mt-8 text-sm text-zinc-500">Từ khóa cần ít nhất 2 ký tự.</p>}
                {search.isLoading && <div className="mt-10 flex items-center gap-2 text-zinc-400"><Loader2 className="h-5 w-5 animate-spin" /> Đang tìm phim...</div>}
                {search.isError && <p role="alert" className="mt-8 rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200">Không tìm được phim. Vui lòng thử lại sau.</p>}
                {search.isSuccess && (
                    <>
                        <div className="mb-5 mt-8 flex flex-wrap items-baseline justify-between gap-2">
                            <h2 className="text-lg font-semibold">Kết quả cho “{keyword}”</h2>
                            <span className="text-sm text-zinc-400">{search.data.pagination.totalItems} phim · Trang {page}/{totalPages}</span>
                        </div>
                        {search.data.items.length ? <MovieGrid movies={search.data.items} /> :
                            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-zinc-400">Không tìm thấy phim phù hợp.</p>}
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
