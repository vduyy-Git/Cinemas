import { Link } from "react-router";
import { Clock3, Play, Trash2 } from "lucide-react";
import { AccountEmptyState } from "./AccountEmptyState";
import { formatAccountDate } from "../../utils/account";

export function HistoryTab({ historyItems, removeHistory }) {
    return (
        <div>
            <div className="mb-6 border-b border-white/10 pb-4">
                <h2 className="text-xl font-bold text-white">Lịch sử đã xem</h2>
                <p className="mt-1 text-sm text-zinc-400">
                    Tiếp tục xem dở các tập phim gần đây của bạn ({historyItems.length} phim).
                </p>
            </div>

            {historyItems.length === 0 ? (
                <AccountEmptyState
                    icon={Clock3}
                    title="Chưa có lịch sử xem phim"
                    description="Mỗi khi bạn xem phim lúc đang đăng nhập, hệ thống sẽ tự động ghi nhớ tập và số phút bạn đang xem dở."
                />
            ) : (
                <div className="grid gap-3.5 sm:grid-cols-2">
                    {historyItems.map((item) => {
                        const percent =
                            item.durationSeconds > 0
                                ? Math.min(
                                    100,
                                    Math.max(
                                        4,
                                        Math.round(
                                            (item.progressSeconds / item.durationSeconds) * 100
                                        )
                                    )
                                )
                                : 0;
                        const watchLink = `/watch/${item.movieSlug}?tap=${encodeURIComponent(
                            item.episodeSlug || "full"
                        )}`;

                        return (
                            <div
                                key={item.id}
                                className="group relative flex gap-3.5 rounded-2xl border border-white/10 bg-zinc-950/70 p-3 transition hover:border-sky-400/40"
                            >
                                <Link
                                    to={watchLink}
                                    className="relative h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-800"
                                >
                                    <img
                                        src={item.posterUrl || "/placeholder-movie.svg"}
                                        alt={item.movieTitle}
                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                                        <Play className="h-6 w-6 fill-white text-white" />
                                    </div>
                                </Link>

                                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <Link
                                                to={watchLink}
                                                className="line-clamp-1 font-bold text-zinc-100 transition group-hover:text-sky-300"
                                            >
                                                {item.movieTitle}
                                            </Link>
                                            <button
                                                onClick={() => removeHistory.mutate(item.movieSlug)}
                                                title="Xóa khỏi lịch sử"
                                                className="rounded-lg p-1 text-zinc-500 transition hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <span className="mt-1 inline-block rounded-md bg-sky-400/10 px-2 py-0.5 text-xs font-semibold text-sky-300">
                                            {item.episodeName || item.episodeSlug || "Tập Full"}
                                        </span>
                                    </div>

                                    <div className="mt-2">
                                        {item.durationSeconds > 0 && (
                                            <div className="mb-1.5">
                                                <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                                                    <span>
                                                        Đã xem {Math.floor(item.progressSeconds / 60)}/
                                                        {Math.floor(item.durationSeconds / 60)} phút
                                                    </span>
                                                    <span>{percent}%</span>
                                                </div>
                                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        <p className="text-[11px] text-zinc-500">
                                            Xem lúc {formatAccountDate(item.lastWatchedAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
