import { Link } from "react-router";
import { Bookmark, Play, Trash2 } from "lucide-react";
import { AccountEmptyState } from "./AccountEmptyState";
import { formatAccountDate } from "../../utils/account";

export function FavoritesTab({ favoriteItems, removeFavorite }) {
    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                    <h2 className="text-xl font-bold text-white">Tủ phim yêu thích</h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Bạn đang lưu {favoriteItems.length} bộ phim để xem sau.
                    </p>
                </div>
            </div>

            {favoriteItems.length === 0 ? (
                <AccountEmptyState
                    icon={Bookmark}
                    title="Tủ phim của bạn đang trống"
                    description="Hãy bấm nút Theo dõi / Yêu thích ở trang chi tiết phim để lưu lại những bộ phim bạn muốn cày nhé."
                />
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                    {favoriteItems.map((item) => (
                        <div
                            key={item.movieSlug}
                            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 transition hover:border-emerald-400/50"
                        >
                            <Link
                                to={`/movies/${item.movieSlug}`}
                                className="relative aspect-[2/3] overflow-hidden bg-zinc-800"
                            >
                                <img
                                    src={item.posterUrl || "/placeholder-movie.svg"}
                                    alt={item.movieTitle}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80" />

                                {item.releaseYear && (
                                    <span className="absolute left-2.5 top-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-bold text-emerald-300 backdrop-blur-sm">
                                        {item.releaseYear}
                                    </span>
                                )}

                                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400 text-zinc-950 shadow-xl">
                                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                                    </span>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={() => removeFavorite.mutate(item.movieSlug)}
                                title="Bỏ khỏi yêu thích"
                                className="absolute right-2.5 top-2.5 rounded-lg bg-black/70 p-1.5 text-zinc-300 backdrop-blur-sm transition hover:bg-red-500 hover:text-white cursor-pointer"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>

                            <div className="flex flex-1 flex-col justify-between p-3">
                                <Link
                                    to={`/movies/${item.movieSlug}`}
                                    className="line-clamp-2 text-sm font-bold text-zinc-100 transition group-hover:text-emerald-300"
                                >
                                    {item.movieTitle}
                                </Link>
                                <p className="mt-2 text-[11px] text-zinc-500">
                                    Lưu ngày {formatAccountDate(item.createdAt)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
