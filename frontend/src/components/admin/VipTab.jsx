import { Crown, Trash2 } from "lucide-react";
import { SearchBarDropdown } from "../common/SearchBarDropdown";

export function VipTab({ vipState }) {
    const { vipMovieList, addVipMovie, removeVipMovie } = vipState;

    return (
        <section className="mt-6 space-y-6 rounded-3xl border border-white/10 bg-zinc-900/50 p-6">
            <div className="border-b border-white/10 pb-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-amber-300">
                    <Crown className="h-5 w-5 fill-current" />
                    <span>Quản lý danh sách Phim VIP ({vipMovieList.length})</span>
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                    Tìm phim từ kho dữ liệu và bấm chọn để gắn nhãn VIP (người dùng cần gói VIP để xem, Admin được xem miễn phí)
                </p>
            </div>

            <div className="max-w-xl rounded-2xl border border-amber-400/30 bg-amber-950/15 p-4">
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-amber-300">
                    Thêm phim vào danh sách VIP
                </label>
                <SearchBarDropdown
                    placeholder="Gõ tên phim cần gắn nhãn VIP..."
                    onSelectMovie={(movie) => addVipMovie.mutate(movie)}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {vipMovieList.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center gap-3.5 rounded-2xl border border-amber-400/20 bg-zinc-950/70 p-3.5"
                    >
                        <img
                            src={item.posterUrl}
                            alt={item.movieTitle}
                            className="h-20 w-14 shrink-0 rounded-lg object-cover bg-zinc-800"
                        />
                        <div className="min-w-0 flex-1">
                            <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-zinc-950">
                                <Crown className="h-2.5 w-2.5 fill-current" /> VIP
                            </span>
                            <h3 className="mt-1 truncate text-sm font-bold text-white">
                                {item.movieTitle}
                            </h3>
                            <p className="truncate text-xs text-zinc-500">/{item.movieSlug}</p>
                            <button
                                onClick={() => removeVipMovie.mutate(item.id)}
                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 cursor-pointer"
                            >
                                <Trash2 className="h-3.5 w-3.5" /> Gỡ VIP
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
