import { AlertTriangle, Bell, Clapperboard, Crown, ShieldCheck } from "lucide-react";

export function AdminHeader({
    tab,
    setTab,
    isAdmin,
    pendingMovieReportsCount,
    pendingCommentReportsCount,
    activeBannersCount,
    totalBanners,
    vipMovieCount,
}) {
    const tabs = [
        { id: "reports", label: "Báo lỗi phim", icon: AlertTriangle, count: pendingMovieReportsCount },
        {
            id: "comment-reports",
            label: "Báo cáo bình luận",
            icon: AlertTriangle,
            count: pendingCommentReportsCount,
        },
        ...(isAdmin
            ? [{ id: "banners", label: "Banner trang chủ", icon: Clapperboard, count: totalBanners }]
            : []),
        ...(isAdmin
            ? [{ id: "vip", label: "Phim VIP", icon: Crown, count: vipMovieCount }]
            : []),
        { id: "notifications", label: "Gửi thông báo", icon: Bell },
    ];

    return (
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/90 via-zinc-900/60 to-emerald-950/20 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{isAdmin ? "Quản trị viên cấp cao" : "Kiểm duyệt viên"}</span>
                    </div>
                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                        Trung tâm điều hành CineON
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Quản lý Hero Banner trang chủ, xử lý báo lỗi tập phim và gửi thông báo hệ thống
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-3">
                        <p className="text-xs text-zinc-400">Lỗi chờ xử lý</p>
                        <p className="mt-1 text-2xl font-extrabold text-amber-300">
                            {pendingMovieReportsCount}
                        </p>
                    </div>
                    {isAdmin && (
                        <div className="rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-3">
                            <p className="text-xs text-zinc-400">Banner đang hiện</p>
                            <p className="mt-1 text-2xl font-extrabold text-emerald-400">
                                {activeBannersCount}
                                <span className="text-sm font-normal text-zinc-500">/{totalBanners}</span>
                            </p>
                        </div>
                    )}
                    <div className="col-span-2 rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-3 sm:col-span-1">
                        <p className="text-xs text-zinc-400">Nguồn dữ liệu</p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-zinc-200">
                            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                            KKPhim + YouTube
                        </p>
                    </div>
                </div>
            </div>

            <nav className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
                {tabs.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setTab(item.id)}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${active
                                ? "bg-emerald-400 text-zinc-950 shadow-lg shadow-emerald-500/20"
                                : "border border-white/10 bg-zinc-950/60 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                                }`}
                        >
                            <Icon className="h-4 w-4" />
                            <span>{item.label}</span>
                            {typeof item.count === "number" && (
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${active
                                        ? "bg-zinc-950/20 text-zinc-950"
                                        : "bg-white/10 text-zinc-300"
                                        }`}
                                >
                                    {item.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
