import { ImageIcon, Layers, Loader2, Pencil, Plus, Trash2, Video } from "lucide-react";
import { getAdminErrorMessage } from "../../api/adminApi";

export function BannerList({
    banners,
    sortedBanners,
    editingBannerId,
    startCreatingBanner,
    startEditingBanner,
    removeBanner,
}) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/60 px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
                        <Layers className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold">
                            Danh sách Hero Banner ({sortedBanners.length})
                        </h2>
                        <p className="text-xs text-zinc-400">
                            Chọn slide bên dưới để thay phim hoặc đổi trailer YouTube
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={startCreatingBanner}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-zinc-950 transition hover:bg-emerald-300 cursor-pointer"
                >
                    <Plus className="h-4 w-4" />
                    <span>Slide mới</span>
                </button>
            </div>

            {banners.isLoading ? (
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-zinc-900/50 p-8 text-sm text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                    <span>Đang tải cấu hình banner...</span>
                </div>
            ) : banners.error ? (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {getAdminErrorMessage(banners.error)}
                </p>
            ) : (
                <div className="space-y-3">
                    {sortedBanners.map((banner, index) => {
                        const isYoutube = /youtu\.?be/.test(banner.trailerUrl || "");
                        const isEditing = editingBannerId === banner.id;
                        return (
                            <article
                                key={banner.id}
                                className={`overflow-hidden rounded-2xl border transition ${isEditing
                                    ? "border-emerald-400 bg-emerald-950/20 shadow-lg shadow-emerald-500/10"
                                    : "border-white/10 bg-zinc-900/60 hover:border-white/20"
                                    }`}
                            >
                                <div className="flex flex-col gap-4 p-4 sm:flex-row">
                                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-zinc-800 sm:w-48">
                                        <img
                                            src={banner.backdropUrl}
                                            alt={banner.title}
                                            className="h-full w-full object-cover"
                                        />
                                        <span className="absolute left-2 top-2 rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-extrabold text-amber-300 backdrop-blur-sm">
                                            Slide #{banner.sortOrder ?? index + 1}
                                        </span>
                                    </div>

                                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="truncate text-base font-bold text-white">
                                                    {banner.title}
                                                </h3>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${banner.active
                                                        ? "bg-emerald-500/15 text-emerald-300"
                                                        : "bg-zinc-800 text-zinc-400"
                                                        }`}
                                                >
                                                    {banner.active ? "Đang hiện" : "Đang ẩn"}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-zinc-400">
                                                /{banner.movieSlug}
                                                {banner.subtitle ? ` · ${banner.subtitle}` : ""}
                                            </p>

                                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                                {banner.trailerUrl ? (
                                                    isYoutube ? (
                                                        <span className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-300">
                                                            <Video className="h-3.5 w-3.5" />
                                                            Trailer YouTube
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                                                            <Video className="h-3.5 w-3.5" />
                                                            Video Link
                                                        </span>
                                                    )
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
                                                        <ImageIcon className="h-3.5 w-3.5" />
                                                        Chỉ ảnh nền
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-3 flex items-center gap-2 border-t border-white/5 pt-2.5">
                                            <button
                                                type="button"
                                                onClick={() => startEditingBanner(banner)}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-400 hover:text-zinc-950 cursor-pointer"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                <span>Sửa slide này</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (window.confirm(`Xóa banner "${banner.title}"?`)) {
                                                        removeBanner.mutate(banner.id);
                                                    }
                                                }}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/25 cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                <span>Xóa</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
