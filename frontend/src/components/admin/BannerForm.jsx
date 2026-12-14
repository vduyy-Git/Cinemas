import { Loader2, Sparkles } from "lucide-react";
import { SearchBarDropdown } from "../common/SearchBarDropdown";
import { ADMIN_INPUT_CLASS } from "../../constants/admin";

export function BannerForm({
    bannerForm,
    setBannerForm,
    editingBannerId,
    isFillingDetail,
    handleSelectKkMovie,
    saveBanner,
    cancelEditingBanner,
}) {
    const updateField = (field, value) =>
        setBannerForm((previous) => ({ ...previous, [field]: value }));

    return (
        <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                    <h2 className="text-lg font-bold">
                        {editingBannerId
                            ? `Đang sửa Slide #${bannerForm.sortOrder || editingBannerId}`
                            : "Tạo Banner mới"}
                    </h2>
                    <p className="text-xs text-zinc-400">
                        Tìm phim từ KKPhim để tự động điền ảnh nền &amp; trailer YouTube
                    </p>
                </div>
                {editingBannerId && (
                    <button
                        type="button"
                        onClick={cancelEditingBanner}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 cursor-pointer"
                    >
                        Hủy sửa
                    </button>
                )}
            </div>

            <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-4">
                <div className="mb-2 flex items-center justify-between">
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Tìm &amp; tự điền từ kho phim</span>
                    </label>
                    {isFillingDetail && (
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                    )}
                </div>
                <SearchBarDropdown
                    placeholder="Gõ tên phim để tự động điền thông tin & trailer..."
                    onSelectMovie={(movie) => handleSelectKkMovie(movie.slug)}
                />
            </div>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    saveBanner.mutate();
                }}
                className="mt-4 space-y-3.5"
            >
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Tiêu đề hiển thị *</span>
                        <input
                            required
                            value={bannerForm.title}
                            onChange={(event) => updateField("title", event.target.value)}
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Slug phim *</span>
                        <input
                            required
                            value={bannerForm.movieSlug}
                            onChange={(event) => updateField("movieSlug", event.target.value)}
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Tên gốc / Phụ đề</span>
                        <input
                            value={bannerForm.subtitle}
                            onChange={(event) => updateField("subtitle", event.target.value)}
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Thể loại</span>
                        <input
                            value={bannerForm.genreText}
                            onChange={(event) => updateField("genreText", event.target.value)}
                            placeholder="Hành động • Viễn tưởng"
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Nhãn TOP</span>
                        <input
                            value={bannerForm.rankText}
                            onChange={(event) => updateField("rankText", event.target.value)}
                            placeholder="#1 Thịnh hành"
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Độ tuổi</span>
                        <input
                            value={bannerForm.ageRating}
                            onChange={(event) => updateField("ageRating", event.target.value)}
                            placeholder="T16"
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                        <span>Thứ tự Slide</span>
                        <input
                            type="number"
                            value={bannerForm.sortOrder}
                            onChange={(event) =>
                                updateField("sortOrder", Number(event.target.value))
                            }
                            className={ADMIN_INPUT_CLASS}
                        />
                    </label>
                </div>

                <label className="block space-y-1 text-xs font-medium text-zinc-300">
                    <span>URL Ảnh nền *</span>
                    <input
                        required
                        value={bannerForm.backdropUrl}
                        onChange={(event) => updateField("backdropUrl", event.target.value)}
                        placeholder="https://phimimg.com/... "
                        className={ADMIN_INPUT_CLASS}
                    />
                </label>

                <label className="block space-y-1 text-xs font-medium text-zinc-300">
                    <span>URL Trailer YouTube</span>
                    <input
                        value={bannerForm.trailerUrl}
                        onChange={(event) => updateField("trailerUrl", event.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className={ADMIN_INPUT_CLASS}
                    />
                </label>

                <label className="block space-y-1 text-xs font-medium text-zinc-300">
                    <span>Mô tả ngắn</span>
                    <textarea
                        value={bannerForm.description}
                        onChange={(event) => updateField("description", event.target.value)}
                        className={`${ADMIN_INPUT_CLASS} min-h-20`}
                    />
                </label>

                <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={bannerForm.active}
                        onChange={(event) => updateField("active", event.target.checked)}
                        className="h-4 w-4 accent-emerald-400"
                    />
                    <span>Hiển thị banner này ngoài trang chủ</span>
                </label>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={saveBanner.isPending}
                        className="w-full rounded-xl bg-emerald-400 px-4 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                    >
                        {saveBanner.isPending
                            ? "Đang lưu..."
                            : editingBannerId
                                ? "Cập nhật Banner"
                                : "Tạo Banner"}
                    </button>
                </div>
            </form>
        </div>
    );
}
