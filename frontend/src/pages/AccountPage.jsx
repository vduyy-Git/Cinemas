import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { Bell, Bookmark, Clock3, LogOut, UserRound, Trash2, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../api/accountApi";
import { useAuth } from "../context/AuthContext";

const TABS = [
    { id: "profile", label: "Hồ sơ", icon: UserRound },
    { id: "favorites", label: "Yêu thích", icon: Bookmark },
    { id: "history", label: "Đã xem", icon: Clock3 },
    { id: "notifications", label: "Thông báo", icon: Bell },
];

function formatDate(value) {
    if (!value) return "";
    return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" })
        .format(new Date(value));
}

function EmptyState({ children }) {
    return <p className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-zinc-400">{children}</p>;
}

export function AccountPage() {
    const [activeTab, setActiveTab] = useState("profile");
    const [displayName, setDisplayName] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { user, signOut } = useAuth();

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
    }, [profile.data]);

    const updateProfile = useMutation({
        mutationFn: () => accountApi.profile.update({ displayName, avatarUrl }),
        onSuccess: (data) => {
            queryClient.setQueryData(["account-profile"], data);
            toast.success("Đã cập nhật hồ sơ.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error, "Không thể cập nhật hồ sơ.")),
    });

    const removeFavorite = useMutation({
        mutationFn: accountApi.favorites.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-favorites"] });
            toast.success("Đã xóa khỏi yêu thích.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const removeHistory = useMutation({
        mutationFn: accountApi.watchHistory.remove,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["account-watch-history"] }),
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

    return (
        <div className="min-h-screen bg-zinc-950 px-4 pb-16 pt-28 text-white sm:px-6 lg:px-10">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-emerald-400">Tài khoản CineON</p>
                        <h1 className="text-3xl font-bold sm:text-4xl">Xin chào{profile.data?.displayName ? `, ${profile.data.displayName}` : ""}</h1>
                        <p className="mt-2 text-sm text-zinc-400">{user?.email}</p>
                    </div>
                    <button onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:border-red-400/40 hover:text-red-300">
                        <LogOut className="h-4 w-4" /> Đăng xuất
                    </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
                    <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-zinc-900/60 p-2 lg:flex-col lg:self-start">
                        {TABS.map(({ id, label, icon: Icon }) => (
                            <button key={id} onClick={() => setActiveTab(id)}
                                className={`inline-flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${activeTab === id ? "bg-emerald-400 font-semibold text-zinc-950" : "text-zinc-300 hover:bg-white/5 hover:text-white"}`}>
                                <Icon className="h-4 w-4" />{label}
                                {id === "notifications" && noticeItems.some((item) => !item.read) && (
                                    <span className="ml-auto h-2 w-2 rounded-full bg-amber-400" />
                                )}
                            </button>
                        ))}
                    </nav>

                    <section className="min-h-[520px] rounded-2xl border border-white/10 bg-zinc-900/50 p-5 sm:p-8">
                        {isLoading ? (
                            <div className="grid min-h-64 place-items-center text-zinc-400"><Loader2 className="h-6 w-6 animate-spin" /></div>
                        ) : loadError ? (
                            <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200">
                                {getApiErrorMessage(loadError, "Không tải được dữ liệu tài khoản. Kiểm tra đăng nhập và kết nối backend.")}
                            </div>
                        ) : activeTab === "profile" ? (
                            <div className="max-w-2xl">
                                <h2 className="text-xl font-semibold">Hồ sơ cá nhân</h2>
                                <p className="mt-1 text-sm text-zinc-400">Tên hiển thị và ảnh đại diện dùng trong bình luận.</p>
                                <div className="mt-7 flex items-center gap-4">
                                    {avatarUrl ? <img src={avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" /> :
                                        <div className="grid h-16 w-16 place-items-center rounded-full bg-emerald-400/15 text-xl font-bold text-emerald-300">{(displayName || user?.email || "U").slice(0, 1).toUpperCase()}</div>}
                                    <div className="text-xs text-zinc-500">Tài khoản: {user?.email}</div>
                                </div>
                                <form className="mt-7 space-y-5" onSubmit={(event) => { event.preventDefault(); updateProfile.mutate(); }}>
                                    <label className="block space-y-2 text-sm">
                                        <span className="text-zinc-300">Tên hiển thị</span>
                                        <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80}
                                            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-3 outline-none focus:border-emerald-400" placeholder="Tên của bạn" />
                                    </label>
                                    <label className="block space-y-2 text-sm">
                                        <span className="text-zinc-300">URL ảnh đại diện</span>
                                        <input value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} maxLength={2048} type="url"
                                            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-3 outline-none focus:border-emerald-400" placeholder="https://..." />
                                    </label>
                                    <button disabled={updateProfile.isPending} className="rounded-lg bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 disabled:opacity-50">
                                        {updateProfile.isPending ? "Đang lưu..." : "Lưu hồ sơ"}
                                    </button>
                                </form>
                            </div>
                        ) : activeTab === "favorites" ? (
                            <div>
                                <h2 className="text-xl font-semibold">Danh sách yêu thích</h2>
                                <p className="mb-6 mt-1 text-sm text-zinc-400">{favoriteItems.length} phim đã lưu</p>
                                {favoriteItems.length === 0 ? <EmptyState>Chưa có phim yêu thích.</EmptyState> :
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {favoriteItems.map((item) => (
                                            <div key={item.movieSlug} className="flex gap-3 rounded-xl border border-white/10 bg-zinc-950/60 p-3">
                                                <Link to={`/watch/${item.movieSlug}`} className="shrink-0">
                                                    <img src={item.posterUrl || "/placeholder-movie.svg"} alt="" className="h-28 w-20 rounded-lg bg-zinc-800 object-cover" />
                                                </Link>
                                                <div className="min-w-0 flex-1">
                                                    <Link to={`/watch/${item.movieSlug}`} className="line-clamp-2 font-semibold hover:text-emerald-300">{item.movieTitle}</Link>
                                                    <p className="mt-1 text-xs text-zinc-500">{item.releaseYear || "Đã lưu"} · {formatDate(item.createdAt)}</p>
                                                    <button onClick={() => removeFavorite.mutate(item.movieSlug)} className="mt-3 text-xs text-red-300 hover:text-red-200">Xóa khỏi danh sách</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>}
                            </div>
                        ) : activeTab === "history" ? (
                            <div>
                                <h2 className="text-xl font-semibold">Lịch sử xem</h2>
                                <p className="mb-6 mt-1 text-sm text-zinc-400">{historyItems.length} phim trong lịch sử</p>
                                {historyItems.length === 0 ? <EmptyState>Lịch sử sẽ xuất hiện khi bạn xem phim lúc đã đăng nhập.</EmptyState> :
                                    <div className="space-y-3">
                                        {historyItems.map((item) => (
                                            <div key={item.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-950/60 p-3">
                                                <Link to={`/watch/${item.movieSlug}?tap=${encodeURIComponent(item.episodeSlug || "full")}`} className="shrink-0">
                                                    <img src={item.posterUrl || "/placeholder-movie.svg"} alt="" className="h-20 w-14 rounded-lg bg-zinc-800 object-cover" />
                                                </Link>
                                                <div className="min-w-0 flex-1">
                                                    <Link to={`/watch/${item.movieSlug}?tap=${encodeURIComponent(item.episodeSlug || "full")}`} className="font-semibold hover:text-emerald-300">{item.movieTitle}</Link>
                                                    <p className="mt-1 text-xs text-zinc-500">{item.episodeName || item.episodeSlug} · {formatDate(item.lastWatchedAt)}</p>
                                                    {item.durationSeconds > 0 && <p className="mt-2 text-xs text-zinc-400">Đã xem {Math.floor(item.progressSeconds / 60)} / {Math.floor(item.durationSeconds / 60)} phút</p>}
                                                </div>
                                                <button onClick={() => removeHistory.mutate(item.movieSlug)} title="Xóa lịch sử" className="rounded-lg p-2 text-zinc-500 hover:bg-red-400/10 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
                                            </div>
                                        ))}
                                    </div>}
                            </div>
                        ) : (
                            <div>
                                <h2 className="text-xl font-semibold">Thông báo</h2>
                                <p className="mb-6 mt-1 text-sm text-zinc-400">Cập nhật mới nhất dành cho bạn.</p>
                                {noticeItems.length === 0 ? <EmptyState>Bạn chưa có thông báo.</EmptyState> :
                                    <div className="space-y-3">
                                        {noticeItems.map((item) => (
                                            <article key={item.id} className={`rounded-xl border p-4 ${item.read ? "border-white/10 bg-zinc-950/40" : "border-emerald-400/25 bg-emerald-400/5"}`}>
                                                <div className="flex items-start gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="font-semibold">{item.title}</h3>
                                                        {item.body && <p className="mt-1 text-sm text-zinc-300">{item.body}</p>}
                                                        <p className="mt-2 text-xs text-zinc-500">{formatDate(item.createdAt)}</p>
                                                        {item.link && <a href={item.link} className="mt-2 inline-block text-xs text-emerald-300 hover:text-emerald-200">Mở liên kết</a>}
                                                    </div>
                                                    {!item.read && <button onClick={() => markRead.mutate(item.id)} title="Đánh dấu đã đọc" className="rounded-lg p-2 text-emerald-300 hover:bg-emerald-400/10"><Check className="h-4 w-4" /></button>}
                                                    <button onClick={() => removeNotification.mutate(item.id)} title="Xóa thông báo" className="rounded-lg p-2 text-zinc-500 hover:bg-red-400/10 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
                                                </div>
                                            </article>
                                        ))}
                                    </div>}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
