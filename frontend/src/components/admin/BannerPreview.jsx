import { Eye } from "lucide-react";

export function BannerPreview({ bannerForm }) {
    if (!bannerForm.backdropUrl) return null;

    return (
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/60">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-400">
                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                <span>Xem trước hiển thị Banner</span>
            </div>
            <div className="relative h-44 w-full overflow-hidden">
                <img
                    src={bannerForm.backdropUrl}
                    alt="Preview"
                    className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                    <p className="truncate text-base font-extrabold uppercase text-amber-200">
                        {bannerForm.title || "Tên phim"}
                    </p>
                    <p className="truncate text-[11px] uppercase tracking-wider text-zinc-300">
                        {bannerForm.subtitle}
                    </p>
                </div>
            </div>
        </div>
    );
}
