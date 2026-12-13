import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { toast } from "sonner";
import {
    AlertTriangle, Bell, CheckCircle2, Clapperboard, Eye, Image as ImageIcon, Layers, Loader2, Pencil, Plus, Send, ShieldCheck, Sparkles, Trash2, Video, Crown,
} from "lucide-react";
import { adminApi, getAdminErrorMessage } from "../api/adminApi";
import { vipApi } from "../api/vipApi";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "../components/common/Navbar";
import { SearchBarDropdown } from "../components/common/SearchBarDropdown";

const REPORT_STATUSES = [
    { value: "pending", label: "Chờ xử lý", color: "border-amber-500/30 bg-amber-500/10 text-amber-300" },
    { value: "reviewed", label: "Đang kiểm tra", color: "border-sky-500/30 bg-sky-500/10 text-sky-300" },
    { value: "resolved", label: "Đã khắc phục", color: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
    { value: "rejected", label: "Từ chối", color: "border-zinc-600/40 bg-zinc-800 text-zinc-400" },
];

const EMPTY_BANNER = {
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

function stripHtml(html = "") {
    return html.replace(/<[^>]*>?/gm, "").trim();
}

export function AdminPage() {
    const { role } = useAuth();
    const isAdmin = role === "admin";
    const canModerate = isAdmin || role === "moderator";

    const [tab, setTab] = useState("reports");
    const [reportFilter, setReportFilter] = useState("all");
    const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
    const [editingBannerId, setEditingBannerId] = useState(null);
    const [notice, setNotice] = useState({ userId: "", title: "", body: "", link: "" });
    const [isFillingDetail, setIsFillingDetail] = useState(false);

    const queryClient = useQueryClient();

    const vipMovies = useQuery({
        queryKey: ["admin-vip-movies"],
        queryFn: vipApi.listMovies,
        enabled: canModerate,
    });

    const addVipMovie = useMutation({
        mutationFn: (movie) =>
            vipApi.addMovie({
                movieSlug: movie.slug,
                movieTitle: movie.name || movie.origin_name || movie.slug,
                posterUrl: movie.poster_url || movie.thumb_url || null,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-vip-movies"] });
            queryClient.invalidateQueries({ queryKey: ["vip-access"] });
            toast.success("Đã gắn nhãn VIP cho phim!");
        },
        onError: (err) => toast.error(getAdminErrorMessage(err)),
    });

    const removeVipMovie = useMutation({
        mutationFn: vipApi.removeMovie,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-vip-movies"] });
            queryClient.invalidateQueries({ queryKey: ["vip-access"] });
            toast.success("Đã gỡ phim khỏi danh sách VIP.");
        },
        onError: (err) => toast.error(getAdminErrorMessage(err)),
    });

    const vipMovieList = vipMovies.data?.data || vipMovies.data || [];


    const reports = useQuery({
        queryKey: ["admin-reports"],
        queryFn: () => adminApi.reports.list({ size: 50 }),
        enabled: canModerate,
    });

    const banners = useQuery({
        queryKey: ["admin-banners"],
        queryFn: adminApi.banners.list,
        enabled: isAdmin,
    });

    // Tự động lấy chi tiết phim từ KKPhim khi chọn từ SearchBarDropdown
    const handleSelectKkMovie = async (slug) => {
        if (!slug) return;
        setIsFillingDetail(true);
        try {
            const res = await fetch(`https://phimapi.com/phim/${slug}`);
            const data = await res.json();
            const movie = data?.movie;
            if (!movie) throw new Error("Không lấy được chi tiết phim.");

            const genres = Array.isArray(movie.category)
                ? movie.category.slice(0, 3).map((c) => c.name).join(" • ")
                : "";

            const backdrop = movie.thumb_url || movie.poster_url || "";
            const trailer = movie.trailer_url || "";

            setBannerForm((prev) => ({
                ...prev,
                movieSlug: movie.slug || slug,
                title: movie.name || prev.title,
                subtitle: movie.origin_name || "",
                genreText: genres || prev.genreText,
                ageRating: movie.chieurap ? "T13" : "T16",
                description: stripHtml(movie.content) || prev.description,
                backdropUrl: backdrop,
                trailerUrl: trailer,
            }));

            if (trailer) {
                toast.success(`Đã điền thông tin & trailer YouTube của "${movie.name}"!`);
            } else {
                toast.info(`Đã điền thông tin "${movie.name}" (Phim chưa có sẵn trailer trên KKPhim, bạn có thể dán thêm link YouTube).`);
            }
        } catch (error) {
            toast.error(error.message || "Lỗi khi lấy dữ liệu từ KKPhim.");
        } finally {
            setIsFillingDetail(false);
        }
    };

    const updateReport = useMutation({
        mutationFn: ({ id, status }) => adminApi.reports.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
            toast.success("Đã cập nhật trạng thái báo lỗi.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const deleteComment = useMutation({
        mutationFn: adminApi.comments.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
            queryClient.invalidateQueries({ queryKey: ["movie-comments"] });
            queryClient.invalidateQueries({ queryKey: ["comment-replies"] });
            toast.success("Đã xóa bình luận.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const banComment = useMutation({
        mutationFn: adminApi.reports.banComment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
            queryClient.invalidateQueries({ queryKey: ["movie-comments"] });
            toast.success("Đã chặn người này bình luận.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const saveBanner = useMutation({
        mutationFn: () =>
            editingBannerId
                ? adminApi.banners.update(editingBannerId, bannerForm)
                : adminApi.banners.create(bannerForm),
        onSuccess: () => {
            setBannerForm(EMPTY_BANNER);
            setEditingBannerId(null);
            queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
            queryClient.invalidateQueries({ queryKey: ["public-banners"] });
            toast.success(editingBannerId ? "Đã cập nhật banner." : "Đã tạo banner mới.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const removeBanner = useMutation({
        mutationFn: adminApi.banners.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
            queryClient.invalidateQueries({ queryKey: ["public-banners"] });
            toast.success("Đã xóa banner.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const sendNotification = useMutation({
        mutationFn: () =>
            adminApi.notifications.send({
                title: notice.title.trim(),
                body: notice.body.trim(),
                link: notice.link.trim() || null,
                movieSlug: notice.movieSlug?.trim() || null,
            }),
        onSuccess: () => {
            setNotice({ title: "", body: "", link: "", movieSlug: "" });
            queryClient.invalidateQueries({ queryKey: ["pinned-notifications"] });
            toast.success("Đã đăng thông báo lên đầu bình luận!");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    if (!canModerate) {
        return (
            <div className="min-h-screen bg-[#07090d] text-white">
                <Navbar />
                <div className="mx-auto max-w-4xl px-4 pb-16 pt-36 text-center">
                    <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-red-200">
                        Tài khoản của bạn chưa được cấp quyền quản trị viên.
                    </div>
                </div>
            </div>
        );
    }

    const allReports = reports.data?.content || [];
    const movieReports = allReports.filter((report) => !report.commentId);
    const commentReports = allReports.filter((report) => report.commentId);
    const pendingMovieReportsCount = movieReports.filter((r) => r.status === "pending").length;
    const pendingCommentReportsCount = commentReports.filter((r) => r.status === "pending").length;
    const activeReports = tab === "comment-reports" ? commentReports : movieReports;
    const filteredReports =
        reportFilter === "all"
            ? activeReports
            : activeReports.filter((r) => r.status === reportFilter);

    const sortedBanners = [...(banners.data || [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const activeBannersCount = sortedBanners.filter((b) => b.active).length;

    const inputClass =
        "w-full rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30";

    const tabs = [
        { id: "reports", label: "Báo lỗi phim", icon: AlertTriangle, count: pendingMovieReportsCount },
        {
            id: "comment-reports",
            label: "Báo cáo bình luận",
            icon: AlertTriangle,
            count: pendingCommentReportsCount,
        },
        ...(isAdmin
            ? [{ id: "banners", label: "Banner trang chủ", icon: Clapperboard, count: sortedBanners.length }]
            : []),
        ...(isAdmin
            ? [{ id: "vip", label: "Phim VIP", icon: Crown, count: vipMovieList.length }]
            : []),

        { id: "notifications", label: "Gửi thông báo", icon: Bell },
    ];
    return (
        <div className="min-h-screen bg-[#07090d] text-white">
            {/* Thanh Navbar chính của CineON */}
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-10">
                {/* Header & Thống kê nhanh */}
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

                        {/* 3 Thẻ KPI nhanh */}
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
                                        <span className="text-sm font-normal text-zinc-500">/{sortedBanners.length}</span>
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

                    {/* Thanh chuyển Tab */}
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
                                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${active ? "bg-zinc-950/20 text-zinc-950" : "bg-white/10 text-zinc-300"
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

                {/* TAB 1: BÁO LỖI PHIM */}
                {(tab === "reports" || tab === "comment-reports") && (
                    <section className="mt-6 rounded-3xl border border-white/10 bg-zinc-900/50 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                            <div>
                                <h2 className="text-lg font-bold">
                                    {tab === "comment-reports"
                                        ? "Danh sách báo cáo bình luận"
                                        : "Danh sách báo lỗi phim"}
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    {tab === "comment-reports"
                                        ? "Kiểm tra bình luận bị báo cáo và xử lý người bình luận"
                                        : "Kiểm tra tập phim hỏng và cập nhật trạng thái xử lý"}
                                </p>
                            </div>

                            {/* Bộ lọc trạng thái */}
                            <div className="flex flex-wrap gap-1.5">
                                {[{ value: "all", label: "Tất cả" }, ...REPORT_STATUSES].map((st) => (
                                    <button
                                        key={st.value}
                                        onClick={() => setReportFilter(st.value)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${reportFilter === st.value
                                            ? "bg-white text-zinc-950"
                                            : "bg-zinc-950/80 text-zinc-400 hover:text-white"
                                            }`}
                                    >
                                        {st.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {reports.isLoading ? (
                            <div className="flex items-center gap-2 py-12 text-sm text-zinc-400">
                                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                                <span>Đang tải danh sách báo lỗi...</span>
                            </div>
                        ) : reports.error ? (
                            <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                                {getAdminErrorMessage(reports.error)}
                            </p>
                        ) : (
                            <div className="mt-5 space-y-3">
                                {filteredReports.map((report) => {
                                    const currentStatus =
                                        REPORT_STATUSES.find((s) => s.value === report.status) || REPORT_STATUSES[0];
                                    return (
                                        <article
                                            key={report.id}
                                            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 transition hover:border-white/20 sm:flex-row sm:items-center"
                                        >
                                            <div className="min-w-0 space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link
                                                        to={`/movies/${report.movieSlug}`}
                                                        className="font-bold text-white hover:text-emerald-400"
                                                    >
                                                        {report.movieSlug}
                                                    </Link>
                                                    {report.episodeSlug && (
                                                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-zinc-300">
                                                            Tập: {report.episodeSlug}
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${currentStatus.color}`}
                                                    >
                                                        {currentStatus.label}
                                                    </span>
                                                </div>
                                                <p className="whitespace-pre-wrap text-sm text-zinc-300">{report.reason}</p>
                                                {report.commentId && (
                                                    <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
                                                        <p className="text-xs font-bold text-rose-300">
                                                            Bình luận của {report.commentAuthorName || "Thành viên"}
                                                        </p>
                                                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-200">
                                                            {report.commentContent}
                                                        </p>
                                                    </div>
                                                )}
                                                <p className="text-xs text-zinc-500">
                                                    ID: #{report.id} ·{" "}
                                                    {report.createdAt
                                                        ? new Date(report.createdAt).toLocaleString("vi-VN")
                                                        : ""}
                                                </p>
                                            </div>

                                            <div className="flex w-full flex-col gap-2 sm:w-44">
                                                {report.commentId && (
                                                    <>
                                                        <button
                                                            disabled={deleteComment.isPending}
                                                            onClick={() => deleteComment.mutate(report.commentId)}
                                                            className="rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-400/20 disabled:opacity-50 cursor-pointer"
                                                        >
                                                            Xóa bình luận
                                                        </button>
                                                        <button
                                                            disabled={banComment.isPending}
                                                            onClick={() => banComment.mutate(report.id)}
                                                            className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-50 cursor-pointer"
                                                        >
                                                            Chặn bình luận
                                                        </button>
                                                    </>
                                                )}
                                                <select
                                                    value={report.status}
                                                    disabled={updateReport.isPending}
                                                    onChange={(e) =>
                                                        updateReport.mutate({ id: report.id, status: e.target.value })
                                                    }
                                                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400 cursor-pointer"
                                                >
                                                    {REPORT_STATUSES.map((s) => (
                                                        <option key={s.value} value={s.value}>
                                                            {s.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </article>
                                    );
                                })}

                                {filteredReports.length === 0 && (
                                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-14 text-center">
                                        <CheckCircle2 className="h-9 w-9 text-emerald-400/70" />
                                        <p className="mt-2.5 text-sm font-medium text-zinc-300">
                                            Không có báo lỗi nào trong mục này
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}

                {/* TAB 2: QUẢN LÝ BANNER TRANG CHỦ */}
                {tab === "banners" && isAdmin && (
                    <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
                        {/* CỘT TRÁI: DANH SÁCH BANNER */}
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
                                    onClick={() => {
                                        setEditingBannerId(null);
                                        setBannerForm({ ...EMPTY_BANNER, sortOrder: sortedBanners.length + 1 });
                                    }}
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
                                                                onClick={() => {
                                                                    const { id, ...values } = banner;
                                                                    setBannerForm({ ...EMPTY_BANNER, ...values });
                                                                    setEditingBannerId(id);
                                                                }}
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

                        {/* CỘT PHẢI: FORM TẠO / SỬA BANNER + TÌM PHIM KKPHIM + LIVE PREVIEW */}
                        <div className="space-y-4">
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
                                            onClick={() => {
                                                setBannerForm(EMPTY_BANNER);
                                                setEditingBannerId(null);
                                            }}
                                            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 cursor-pointer"
                                        >
                                            Hủy sửa
                                        </button>
                                    )}
                                </div>

                                {/* Ô TÌM KIẾM THÔNG MINH DÙNG CHUNG SEARCHBARDROPDOWN */}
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

                                {/* FORM CHI TIẾT BANNER */}
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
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
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({ ...v, title: e.target.value }))
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                            <span>Slug phim *</span>
                                            <input
                                                required
                                                value={bannerForm.movieSlug}
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({ ...v, movieSlug: e.target.value }))
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                            <span>Tên gốc / Phụ đề</span>
                                            <input
                                                value={bannerForm.subtitle}
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({ ...v, subtitle: e.target.value }))
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                            <span>Thể loại</span>
                                            <input
                                                value={bannerForm.genreText}
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({ ...v, genreText: e.target.value }))
                                                }
                                                placeholder="Hành động • Viễn tưởng"
                                                className={inputClass}
                                            />
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                            <span>Nhãn TOP</span>
                                            <input
                                                value={bannerForm.rankText}
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({ ...v, rankText: e.target.value }))
                                                }
                                                placeholder="#1 Thịnh hành"
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                            <span>Độ tuổi</span>
                                            <input
                                                value={bannerForm.ageRating}
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({ ...v, ageRating: e.target.value }))
                                                }
                                                placeholder="T16"
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                            <span>Thứ tự Slide</span>
                                            <input
                                                type="number"
                                                value={bannerForm.sortOrder}
                                                onChange={(e) =>
                                                    setBannerForm((v) => ({
                                                        ...v,
                                                        sortOrder: Number(e.target.value),
                                                    }))
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                    </div>

                                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                        <span>URL Ảnh nền (Backdrop từ KKPhim) *</span>
                                        <input
                                            required
                                            value={bannerForm.backdropUrl}
                                            onChange={(e) =>
                                                setBannerForm((v) => ({ ...v, backdropUrl: e.target.value }))
                                            }
                                            placeholder="https://phimimg.com/..."
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                        <span>URL Trailer YouTube</span>
                                        <input
                                            value={bannerForm.trailerUrl}
                                            onChange={(e) =>
                                                setBannerForm((v) => ({ ...v, trailerUrl: e.target.value }))
                                            }
                                            placeholder="https://www.youtube.com/watch?v=..."
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className="block space-y-1 text-xs font-medium text-zinc-300">
                                        <span>Mô tả ngắn</span>
                                        <textarea
                                            value={bannerForm.description}
                                            onChange={(e) =>
                                                setBannerForm((v) => ({ ...v, description: e.target.value }))
                                            }
                                            className={`${inputClass} min-h-20`}
                                        />
                                    </label>

                                    <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={bannerForm.active}
                                            onChange={(e) =>
                                                setBannerForm((v) => ({ ...v, active: e.target.checked }))
                                            }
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

                            {/* LIVE PREVIEW MINI */}
                            {bannerForm.backdropUrl && (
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
                            )}
                        </div>
                    </section>
                )}

                {/* TAB: QUẢN LÝ PHIM VIP */}
                {tab === "vip" && isAdmin && (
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

                        {/* Ô tìm kiếm thêm phim VIP */}
                        <div className="max-w-xl rounded-2xl border border-amber-400/30 bg-amber-950/15 p-4">
                            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-amber-300">
                                Thêm phim vào danh sách VIP
                            </label>
                            <SearchBarDropdown
                                placeholder="Gõ tên phim cần gắn nhãn VIP..."
                                onSelectMovie={(movie) => addVipMovie.mutate(movie)}
                            />
                        </div>

                        {/* Danh sách phim đang là VIP */}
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
                                        <h3 className="mt-1 truncate text-sm font-bold text-white">{item.movieTitle}</h3>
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
                )}

                {/* TAB 3: ĐĂNG THÔNG BÁO GHIM TRÊN ĐẦU BÌNH LUẬN */}
                {tab === "notifications" && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            sendNotification.mutate();
                        }}
                        className="mt-6 max-w-2xl space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 sm:p-8"
                    >
                        <div className="border-b border-white/10 pb-4">
                            <h2 className="text-lg font-bold">Đăng thông báo ghim trên đầu bình luận</h2>
                            <p className="text-xs text-zinc-400">
                                Thông báo này sẽ hiển thị nổi bật trên cùng khu vực bình luận của toàn bộ phim
                            </p>
                        </div>

                        <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                            <span>Tiêu đề thông báo *</span>
                            <input
                                required
                                value={notice.title}
                                onChange={(e) => setNotice((v) => ({ ...v, title: e.target.value }))}
                                placeholder="VD: Tin quan trọng · Cập nhật server mới siêu mượt!"
                                className={inputClass}
                            />
                        </label>

                        <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                            <span>Nội dung thông báo *</span>
                            <textarea
                                required
                                value={notice.body}
                                onChange={(e) => setNotice((v) => ({ ...v, body: e.target.value }))}
                                placeholder="Nhập nội dung lời nhắn gửi tới toàn bộ người xem..."
                                className={`${inputClass} min-h-28`}
                            />
                        </label>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                                <span>Áp dụng cho phim (Để trống = Tất cả phim)</span>
                                <input
                                    value={notice.movieSlug || ""}
                                    onChange={(e) => setNotice((v) => ({ ...v, movieSlug: e.target.value }))}
                                    placeholder="VD: dao-pho-va-piano"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                                <span>Đường dẫn đính kèm (Tùy chọn)</span>
                                <input
                                    value={notice.link}
                                    onChange={(e) => setNotice((v) => ({ ...v, link: e.target.value }))}
                                    placeholder="https://... hoặc /movies/..."
                                    className={inputClass}
                                />
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={sendNotification.isPending}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                        >
                            <Send className="h-4 w-4" />
                            <span>{sendNotification.isPending ? "Đang đăng..." : "Đăng thông báo lên bình luận"}</span>
                        </button>
                    </form>
                )}
            </main>
        </div>
    );
}