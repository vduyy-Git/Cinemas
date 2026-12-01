import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { toast } from "sonner";
import { adminApi, getAdminErrorMessage } from "../api/adminApi";
import { useAuth } from "../context/AuthContext";

const REPORT_STATUSES = ["pending", "reviewed", "resolved", "rejected"];
const EMPTY_BANNER = {
    movieSlug: "", title: "", subtitle: "", genreText: "", rankText: "", ageRating: "",
    description: "", backdropUrl: "", trailerUrl: "", sortOrder: 0, active: true,
};

export function AdminPage() {
    const { role } = useAuth();
    const isAdmin = role === "admin";
    const canModerate = isAdmin || role === "moderator";
    const [tab, setTab] = useState("reports");
    const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
    const [editingBannerId, setEditingBannerId] = useState(null);
    const [notice, setNotice] = useState({ userId: "", title: "", body: "", link: "" });
    const queryClient = useQueryClient();

    const reports = useQuery({
        queryKey: ["admin-reports"],
        queryFn: () => adminApi.reports.list({ size: 50 }),
        enabled: canModerate && tab === "reports",
    });
    const banners = useQuery({
        queryKey: ["admin-banners"],
        queryFn: adminApi.banners.list,
        enabled: isAdmin && tab === "banners",
    });

    const updateReport = useMutation({
        mutationFn: ({ id, status }) => adminApi.reports.updateStatus(id, status),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-reports"] }),
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });
    const saveBanner = useMutation({
        mutationFn: () => editingBannerId
            ? adminApi.banners.update(editingBannerId, bannerForm)
            : adminApi.banners.create(bannerForm),
        onSuccess: () => {
            setBannerForm(EMPTY_BANNER);
            setEditingBannerId(null);
            queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
            queryClient.invalidateQueries({ queryKey: ["public-banners"] });
            toast.success("Đã lưu banner.");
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
        mutationFn: () => adminApi.notifications.send({
            ...notice,
            userId: notice.userId.trim(),
            body: notice.body.trim() || null,
            link: notice.link.trim() || null,
        }),
        onSuccess: () => {
            setNotice({ userId: "", title: "", body: "", link: "" });
            toast.success("Đã gửi thông báo.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    if (!canModerate) {
        return <div className="mx-auto max-w-4xl px-4 pb-16 pt-32 text-red-200">Tài khoản chưa được cấp quyền quản trị.</div>;
    }

    const field = (key, label, required = false, type = "text") => (
        <label className="block space-y-1.5 text-sm text-zinc-300">
            {label}
            <input type={type} required={required} value={bannerForm[key] ?? ""}
                onChange={(event) => setBannerForm((value) => ({ ...value, [key]: type === "number" ? Number(event.target.value) : event.target.value }))}
                className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-emerald-400" />
        </label>
    );

    const inputClass = "w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400";
    const tabs = [
        { id: "reports", label: "Báo lỗi phim" },
        ...(isAdmin ? [{ id: "banners", label: "Banner trang chủ" }] : []),
        { id: "notifications", label: "Gửi thông báo" },
    ];

    return (
        <main className="min-h-screen bg-zinc-950 px-4 pb-16 pt-28 text-white sm:px-6 lg:px-10">
            <div className="mx-auto max-w-6xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">CineON</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-3xl font-bold">Quản trị</h1>
                    <Link to="/" className="text-sm text-emerald-300 hover:text-emerald-200">Về trang chủ</Link>
                </div>
                <nav className="mt-6 flex flex-wrap gap-2">
                    {tabs.map((item) => <button key={item.id} onClick={() => setTab(item.id)}
                        className={`rounded-lg px-4 py-2 text-sm ${tab === item.id ? "bg-emerald-400 font-bold text-zinc-950" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"}`}>
                        {item.label}
                    </button>)}
                </nav>

                {tab === "reports" && <section className="mt-5 rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                    <h2 className="text-lg font-semibold">Báo lỗi cần xử lý</h2>
                    {reports.isLoading ? <p className="mt-4 text-sm text-zinc-400">Đang tải...</p> : reports.error ?
                        <p className="mt-4 text-sm text-red-300">{getAdminErrorMessage(reports.error)}</p> :
                        <div className="mt-4 space-y-3">
                            {(reports.data?.content || []).map((report) => <article key={report.id} className="rounded-xl border border-white/10 bg-zinc-950/60 p-4">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <p className="font-semibold">{report.movieSlug}{report.episodeSlug ? ` · ${report.episodeSlug}` : ""}</p>
                                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-300">{report.reason}</p>
                                        <p className="mt-2 text-xs text-zinc-500">Mã báo cáo: {report.id} · {report.createdAt ? new Date(report.createdAt).toLocaleString("vi-VN") : ""}</p>
                                    </div>
                                    <select value={report.status} disabled={updateReport.isPending}
                                        onChange={(event) => updateReport.mutate({ id: report.id, status: event.target.value })}
                                        className={inputClass}>
                                        {REPORT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                                    </select>
                                </div>
                            </article>)}
                            {(reports.data?.content || []).length === 0 && <p className="text-sm text-zinc-400">Chưa có báo lỗi.</p>}
                        </div>}
                </section>}

                {tab === "banners" && isAdmin && <section className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
                    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                        <h2 className="text-lg font-semibold">Banner đang cấu hình</h2>
                        {banners.isLoading ? <p className="mt-4 text-sm text-zinc-400">Đang tải...</p> : banners.error ?
                            <p className="mt-4 text-sm text-red-300">{getAdminErrorMessage(banners.error)}</p> :
                            <div className="mt-4 space-y-3">
                                {(banners.data || []).map((banner) => <article key={banner.id} className="rounded-xl border border-white/10 bg-zinc-950/60 p-4">
                                    <div className="flex items-start gap-3">
                                        <img src={banner.backdropUrl} alt="" className="h-16 w-28 rounded object-cover" />
                                        <div className="min-w-0 flex-1"><p className="font-semibold">{banner.title}</p><p className="text-xs text-zinc-500">{banner.movieSlug} · {banner.active ? "Hiện" : "Ẩn"}</p></div>
                                    </div>
                                    <div className="mt-3 flex gap-3 text-sm">
                                        <button onClick={() => {
                                            const { id, ...values } = banner;
                                            setBannerForm({ ...EMPTY_BANNER, ...values });
                                            setEditingBannerId(id);
                                        }} className="text-emerald-300">Sửa</button>
                                        <button onClick={() => removeBanner.mutate(banner.id)} className="text-red-300">Xóa</button>
                                    </div>
                                </article>)}
                            </div>}
                    </div>
                    <form onSubmit={(event) => { event.preventDefault(); saveBanner.mutate(); }} className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                        <h2 className="text-lg font-semibold">{editingBannerId ? "Sửa banner" : "Tạo banner"}</h2>
                        {field("movieSlug", "Slug phim", true)}
                        {field("title", "Tiêu đề", true)}
                        {field("subtitle", "Phụ đề")}
                        {field("genreText", "Thể loại")}
                        {field("rankText", "Nhãn xếp hạng")}
                        {field("ageRating", "Nhãn độ tuổi")}
                        {field("backdropUrl", "URL ảnh nền", true)}
                        {field("trailerUrl", "URL trailer")}
                        {field("sortOrder", "Thứ tự", false, "number")}
                        <label className="block space-y-1.5 text-sm text-zinc-300">Mô tả<textarea value={bannerForm.description}
                            onChange={(event) => setBannerForm((value) => ({ ...value, description: event.target.value }))}
                            className={`${inputClass} min-h-20`} /></label>
                        <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={bannerForm.active}
                            onChange={(event) => setBannerForm((value) => ({ ...value, active: event.target.checked }))} />Hiển thị banner</label>
                        <div className="flex gap-2"><button disabled={saveBanner.isPending} className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-bold text-zinc-950 disabled:opacity-50">Lưu</button>
                            {editingBannerId && <button type="button" onClick={() => { setBannerForm(EMPTY_BANNER); setEditingBannerId(null); }} className="rounded-lg border border-white/10 px-4 py-2 text-sm">Hủy sửa</button>}</div>
                    </form>
                </section>}

                {tab === "notifications" && <form onSubmit={(event) => { event.preventDefault(); sendNotification.mutate(); }} className="mt-5 max-w-2xl space-y-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                    <h2 className="text-lg font-semibold">Gửi thông báo cho tài khoản</h2>
                    <p className="text-xs text-zinc-400">Nhập UUID hồ sơ người nhận.</p>
                    {[["userId", "UUID người nhận", true], ["title", "Tiêu đề", true], ["link", "Liên kết", false]].map(([key, label, required]) => <label key={key} className="block space-y-1.5 text-sm text-zinc-300">{label}
                        <input required={required} value={notice[key]} onChange={(event) => setNotice((value) => ({ ...value, [key]: event.target.value }))} className={inputClass} /></label>)}
                    <label className="block space-y-1.5 text-sm text-zinc-300">Nội dung<textarea value={notice.body} onChange={(event) => setNotice((value) => ({ ...value, body: event.target.value }))} className={`${inputClass} min-h-24`} /></label>
                    <button disabled={sendNotification.isPending} className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-bold text-zinc-950 disabled:opacity-50">Gửi thông báo</button>
                </form>}
            </div>
        </main>
    );
}
