export const REPORT_STATUSES = [
    { value: "pending", label: "Chờ xử lý", color: "border-amber-500/30 bg-amber-500/10 text-amber-300" },
    { value: "reviewed", label: "Đang kiểm tra", color: "border-sky-500/30 bg-sky-500/10 text-sky-300" },
    { value: "resolved", label: "Đã khắc phục", color: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
    { value: "rejected", label: "Từ chối", color: "border-zinc-600/40 bg-zinc-800 text-zinc-400" },
];

export const EMPTY_BANNER = {
    movieSlug: "",
    title: "",
    subtitle: "",
    genreText: "",
    rankText: "",
    ageRating: "T16",
    description: "",
    backdropUrl: "",
    trailerUrl: "",
    sortOrder: 1,
    active: true,
};

export const EMPTY_NOTICE = {
    userId: "",
    title: "",
    body: "",
    link: "",
};

export const ADMIN_INPUT_CLASS =
    "w-full rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30";
