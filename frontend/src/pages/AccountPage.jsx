import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import {
    Bell,
    Bookmark,
    Check,
    CheckCheck,
    Clock3,
    ExternalLink,
    Film,
    Loader2,
    LogOut,
    Mail,
    Play,
    ShieldCheck,
    Sparkles,
    Trash2,
    UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../api/accountApi";
import { useAuth } from "../context/AuthContext";

const TABS = [
    { id: "profile", label: "Hồ sơ cá nhân", icon: UserRound },
    { id: "favorites", label: "Tủ phim yêu thích", icon: Bookmark },
    { id: "history", label: "Lịch sử đã xem", icon: Clock3 },
    { id: "notifications", label: "Hộp thư thông báo", icon: Bell },
];

function formatDate(value) {
    if (!value) return "";
    return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" })
        .format(new Date(value));
}

function EmptyState({ icon: Icon = Film, title, description, actionLabel = "Khám phá phim ngay", actionTo = "/" }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
                <Icon className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">{description}</p>
            <Link
                to={actionTo}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300"
            >
                <Play className="h-4 w-4 fill-current" />
                {actionLabel}
            </Link>
        </div>
    );
}

export function AccountPage() {
    const [activeTab, setActiveTab] = useState("profile");
    const [displayName, setDisplayName] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [avatarBroken, setAvatarBroken] = useState(false);

    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { user, role, signOut } = useAuth();

    const profile = useQuery({ queryKey: ["account-profile"], queryFn: accountApi.profile.get });
    const favorites = useQuery({ queryKey: ["account-favorites"], queryFn: accountApi.favorites.list });
    const history = useQuery({ queryKey: ["account-watch-history"], queryFn: accountApi.watchHistory.list });
    const notifications = useQuery({
        queryKey: ["account-notifications"],
        queryFn: () => accountApi.notifications.list({ size: 50 }),
    });

    useEffect(() => {
        if (!profile.data) return;
        setDisplayName(profile.data.displayName || "");
        setAvatarUrl(profile.data.avatarUrl || "");
        setAvatarBroken(false);
    }, [profile.data]);

    const updateProfile = useMutation({
        mutationFn: () => accountApi.profile.update({ displayName, avatarUrl }),
        onSuccess: (data) => {
            queryClient.setQueryData(["account-profile"], data);
            setAvatarBroken(false);
            toast.success("Đã cập nhật hồ sơ.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error, "Không thể cập nhật hồ sơ.")),
    });

    const removeFavorite = useMutation({
        mutationFn: accountApi.favorites.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-favorites"] });
            toast.success("Đã xóa khỏi tủ phim yêu thích.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const removeHistory = useMutation({
        mutationFn: accountApi.watchHistory.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-watch-history"] });
            toast.success("Đã xóa khỏi lịch sử xem.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const markRead = useMutation({
        mutationFn: accountApi.notifications.markRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-notifications"] });
            queryClient.invalidateQueries({ queryKey: ["notification-unread-count"] });
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const removeNotification = useMutation({
        mutationFn: accountApi.notifications.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-notifications"] });
            queryClient.invalidateQueries({ queryKey: ["notification-unread-count"] });
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const handleSignOut = async () => {
        try {
            await signOut();
            queryClient.clear();
            navigate("/");
            toast.success("Đã đăng xuất.");
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Không thể đăng xuất."));
        }
    };

    const isLoading = profile.isLoading || favorites.isLoading || history.isLoading || notifications.isLoading;
    const loadError = profile.error || favorites.error || history.error || notifications.error;
    const favoriteItems = favorites.data || [];
    const historyItems = history.data || [];
    const noticeItems = notifications.data?.content || [];
    const unreadNoticeCount = noticeItems.filter((item) => !item.read).length;

    const currentName = profile.data?.displayName || displayName || user?.email?.split("@")[0] || "Thành viên";
    const initialLetter = currentName.slice(0, 1).toUpperCase();

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#0a0d12] pb-20 pt-24 text-white">
            {/* Hiệu ứng ánh sáng nền nhẹ */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14),_transparent_65%)]" />

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* PROFILE HERO CARD PHÍA TRÊN */}
                <div className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 shadow-2xl backdrop-blur-xl">
                    {/* Dải cover trang trí */}
                    <div className="h-28 bg-gradient-to-r from-emerald-600/30 via-teal-500/20 to-amber-500/25 sm:h-32" />

                    <div className="px-6 pb-6 sm:px-8">
                        <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                                {/* Avatar lớn có viền sáng */}
                                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-[#12171f] bg-zinc-800 shadow-xl sm:h-28 sm:w-28">
                                    {avatarUrl && !avatarBroken ? (
                                        <img
                                            src={avatarUrl}
                                            alt={currentName}
                                            referrerPolicy="no-referrer"
                                            onError={() => setAvatarBroken(true)}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-emerald-400 to-teal-600 text-3xl font-black text-zinc-950">
                                            {initialLetter}
                                        </div>
                                    )}
                                </div>

                                <div className="pb-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                            {currentName}
                                        </h1>
                                        {role === "admin" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                                                <ShieldCheck className="h-3.5 w-3.5" /> Quản trị viên
                                            </span>
                                        ) : role === "moderator" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-400/15 px-2.5 py-0.5 text-xs font-bold text-sky-300">
                                                <ShieldCheck className="h-3.5 w-3.5" /> Điều hành viên
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                                                <Sparkles className="h-3 w-3" /> Thành viên CineON
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-400">
                                        <Mail className="h-3.5 w-3.5 text-zinc-500" />
                                        {user?.email}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                {(role === "admin" || role === "moderator") && (
                                    <Link
                                        to="/admin"
                                        className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/20"
                                    >
                                        <ShieldCheck className="h-4 w-4" /> Trang quản trị
                                    </Link>
                                )}
                                <button
                                    onClick={handleSignOut}
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" /> Đăng xuất
                                </button>
                            </div>
                        </div>

                        {/* 3 THẺ THỐNG KÊ NHANH */}
                        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                            <button
                                type="button"
                                onClick={() => setActiveTab("favorites")}
                                className="group rounded-2xl border border-white/5 bg-white/[0.03] p-3.5 text-left transition hover:border-emerald-400/40 hover:bg-emerald-400/5 cursor-pointer"
                            >
                                <div className="flex items-center justify-between text-xs text-zinc-400">
                                    <span>Phim yêu thích</span>
                                    <Bookmark className="h-4 w-4 text-emerald-400" />
                                </div>
                                <p className="mt-1.5 text-xl font-extrabold text-white group-hover:text-emerald-300 sm:text-2xl">
                                    {favoriteItems.length}
                                </p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab("history")}
                                className="group rounded-2xl border border-white/5 bg-white/[0.03] p-3.5 text-left transition hover:border-sky-400/40 hover:bg-sky-400/5 cursor-pointer"
                            >
                                <div className="flex items-center justify-between text-xs text-zinc-400">
                                    <span>Phim đã xem</span>
                                    <Clock3 className="h-4 w-4 text-sky-400" />
                                </div>
                                <p className="mt-1.5 text-xl font-extrabold text-white group-hover:text-sky-300 sm:text-2xl">
                                    {historyItems.length}
                                </p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab("notifications")}
                                className="group rounded-2xl border border-white/5 bg-white/[0.03] p-3.5 text-left transition hover:border-amber-400/40 hover:bg-amber-400/5 cursor-pointer"
                            >
                                <div className="flex items-center justify-between text-xs text-zinc-400">
                                    <span>Thông báo mới</span>
                                    <Bell className="h-4 w-4 text-amber-400" />
                                </div>
                                <p className="mt-1.5 text-xl font-extrabold text-white group-hover:text-amber-300 sm:text-2xl">
                                    {unreadNoticeCount}
                                </p>
                            </button>
                        </div>
                    </div>
                </div>

                {/* KHUNG NỘI DUNG CHÍNH: SIDEBAR TRÁI + PANEL PHẢI */}
                <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                    {/* Sidebar điều hướng */}
                    <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-zinc-900/60 p-2.5 backdrop-blur-md lg:flex-col lg:self-start">
                        {TABS.map(({ id, label, icon: Icon }) => {
                            const isActive = activeTab === id;
                            const badgeCount =
                                id === "favorites"
                                    ? favoriteItems.length
                                    : id === "history"
                                        ? historyItems.length
                                        : id === "notifications"
                                            ? unreadNoticeCount
                                            : 0;

                            return (
                                <button
                                    key={id}
                                    onClick={() => setActiveTab(id)}
                                    className={`inline-flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition cursor-pointer ${isActive
                                            ? "bg-gradient-to-r from-emerald-400 to-teal-400 font-bold text-zinc-950 shadow-lg shadow-emerald-500/20"
                                            : "text-zinc-300 hover:bg-white/5 hover:text-white"
                                        }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span className="flex-1">{label}</span>
                                    {badgeCount > 0 && (
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${isActive
                                                    ? "bg-zinc-950/20 text-zinc-950"
                                                    : id === "notifications"
                                                        ? "bg-amber-400 text-zinc-950"
                                                        : "bg-white/10 text-zinc-300"
                                                }`}
                                        >
                                            {badgeCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Khu vực hiển thị từng Tab */}
                    <section className="min-h-[480px] rounded-2xl border border-white/10 bg-zinc-900/60 p-6 shadow-xl backdrop-blur-md sm:p-8">
                        {isLoading ? (
                            <div className="grid min-h-72 place-items-center text-zinc-400">
                                <div className="flex flex-col items-center gap-3">
                                    <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
                                    <p className="text-sm">Đang đồng bộ dữ liệu tài khoản...</p>
                                </div>
                            </div>
                        ) : loadError ? (
                            <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-6 text-sm text-red-200">
                                {getApiErrorMessage(
                                    loadError,
                                    "Không tải được dữ liệu tài khoản. Kiểm tra đăng nhập và kết nối backend."
                                )}
                            </div>
                        ) : activeTab === "profile" ? (
                            <div className="max-w-2xl">
                                <div className="border-b border-white/10 pb-5">
                                    <h2 className="text-xl font-bold text-white">Hồ sơ cá nhân</h2>
                                    <p className="mt-1 text-sm text-zinc-400">
                                        Tên hiển thị và ảnh đại diện sẽ xuất hiện công khai khi bạn bình luận phim.
                                    </p>
                                </div>

                                <form
                                    className="mt-6 space-y-6"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        updateProfile.mutate();
                                    }}
                                >
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <label className="block space-y-2 text-sm">
                                            <span className="font-medium text-zinc-300">Tên hiển thị</span>
                                            <input
                                                value={displayName}
                                                onChange={(event) => setDisplayName(event.target.value)}
                                                maxLength={80}
                                                className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-white outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                                                placeholder="Nhập tên hiển thị..."
                                            />
                                        </label>

                                        <label className="block space-y-2 text-sm">
                                            <span className="font-medium text-zinc-300">Email đăng nhập</span>
                                            <input
                                                value={user?.email || ""}
                                                disabled
                                                className="w-full cursor-not-allowed rounded-xl border border-white/5 bg-zinc-950/40 px-4 py-3 text-zinc-500"
                                            />
                                        </label>
                                    </div>

                                    <label className="block space-y-2 text-sm">
                                        <span className="font-medium text-zinc-300">Liên kết ảnh đại diện (URL)</span>
                                        <input
                                            value={avatarUrl}
                                            onChange={(event) => {
                                                setAvatarUrl(event.target.value);
                                                setAvatarBroken(false);
                                            }}
                                            maxLength={2048}
                                            type="url"
                                            className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-white outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                                            placeholder="https://..."
                                        />
                                        <p className="text-xs text-zinc-500">
                                            Hỗ trợ ảnh trực tiếp từ Google Avatar hoặc liên kết ảnh công khai (JPG, PNG, WebP).
                                        </p>
                                    </label>

                                    <div className="pt-2">
                                        <button
                                            disabled={updateProfile.isPending}
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                                        >
                                            {updateProfile.isPending ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" /> Đang lưu...
                                                </>
                                            ) : (
                                                "Lưu thay đổi"
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        ) : activeTab === "favorites" ? (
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
                                    <EmptyState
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
                                                        Lưu ngày {formatDate(item.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : activeTab === "history" ? (
                            <div>
                                <div className="mb-6 border-b border-white/10 pb-4">
                                    <h2 className="text-xl font-bold text-white">Lịch sử đã xem</h2>
                                    <p className="mt-1 text-sm text-zinc-400">
                                        Tiếp tục xem dở các tập phim gần đây của bạn ({historyItems.length} phim).
                                    </p>
                                </div>

                                {historyItems.length === 0 ? (
                                    <EmptyState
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
                                                                Xem lúc {formatDate(item.lastWatchedAt)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                                    <div>
                                        <h2 className="text-xl font-bold text-white">Hộp thư thông báo</h2>
                                        <p className="mt-1 text-sm text-zinc-400">
                                            Cập nhật tập phim mới và thông báo từ hệ thống CineON.
                                        </p>
                                    </div>
                                    {unreadNoticeCount > 0 && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                                            <CheckCheck className="h-3.5 w-3.5" /> {unreadNoticeCount} chưa đọc
                                        </span>
                                    )}
                                </div>

                                {noticeItems.length === 0 ? (
                                    <EmptyState
                                        icon={Bell}
                                        title="Không có thông báo mới"
                                        description="Khi phim bạn theo dõi có tập mới hoặc quản trị viên gửi thông báo, tin nhắn sẽ hiện tại đây."
                                    />
                                ) : (
                                    <div className="space-y-3">
                                        {noticeItems.map((item) => (
                                            <article
                                                key={item.id}
                                                className={`rounded-2xl border p-4 transition ${item.read
                                                        ? "border-white/10 bg-zinc-950/40"
                                                        : "border-emerald-400/35 bg-gradient-to-r from-emerald-500/10 to-transparent"
                                                    }`}
                                            >
                                                <div className="flex items-start gap-3.5">
                                                    <div
                                                        className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.read
                                                                ? "bg-white/5 text-zinc-400"
                                                                : "bg-emerald-400/20 text-emerald-300"
                                                            }`}
                                                    >
                                                        <Bell className="h-4 w-4" />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-bold text-white">{item.title}</h3>
                                                            {!item.read && (
                                                                <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold text-zinc-950">
                                                                    MỚI
                                                                </span>
                                                            )}
                                                        </div>
                                                        {item.body && (
                                                            <p className="mt-1 text-sm leading-relaxed text-zinc-300">
                                                                {item.body}
                                                            </p>
                                                        )}
                                                        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                                                            <span>{formatDate(item.createdAt)}</span>
                                                            {item.link && (
                                                                <Link
                                                                    to={item.link}
                                                                    className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:underline"
                                                                >
                                                                    Xem ngay <ExternalLink className="h-3 w-3" />
                                                                </Link>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-1">
                                                        {!item.read && (
                                                            <button
                                                                onClick={() => markRead.mutate(item.id)}
                                                                title="Đánh dấu đã đọc"
                                                                className="rounded-xl p-2 text-emerald-300 transition hover:bg-emerald-400/15 cursor-pointer"
                                                            >
                                                                <Check className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => removeNotification.mutate(item.id)}
                                                            title="Xóa thông báo"
                                                            className="rounded-xl p-2 text-zinc-500 transition hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}