import { Send } from "lucide-react";
import { ADMIN_INPUT_CLASS } from "../../constants/admin";

export function NotificationsTab({ notificationsState }) {
    const { notice, setNotice, sendNotification } = notificationsState;

    const updateField = (field, value) =>
        setNotice((previous) => ({ ...previous, [field]: value }));

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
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
                    onChange={(event) => updateField("title", event.target.value)}
                    placeholder="VD: Tin quan trọng · Cập nhật server mới siêu mượt!"
                    className={ADMIN_INPUT_CLASS}
                />
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                <span>Nội dung thông báo *</span>
                <textarea
                    required
                    value={notice.body}
                    onChange={(event) => updateField("body", event.target.value)}
                    placeholder="Nhập nội dung lời nhắn gửi tới toàn bộ người xem..."
                    className={`${ADMIN_INPUT_CLASS} min-h-28`}
                />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>Áp dụng cho phim (Để trống = Tất cả phim)</span>
                    <input
                        value={notice.movieSlug || ""}
                        onChange={(event) => updateField("movieSlug", event.target.value)}
                        placeholder="VD: dao-pho-va-piano"
                        className={ADMIN_INPUT_CLASS}
                    />
                </label>

                <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>Đường dẫn đính kèm (Tùy chọn)</span>
                    <input
                        value={notice.link}
                        onChange={(event) => updateField("link", event.target.value)}
                        placeholder="https://... hoặc /movies/... "
                        className={ADMIN_INPUT_CLASS}
                    />
                </label>
            </div>

            <button
                type="submit"
                disabled={sendNotification.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
            >
                <Send className="h-4 w-4" />
                <span>
                    {sendNotification.isPending
                        ? "Đang đăng..."
                        : "Đăng thông báo lên bình luận"}
                </span>
            </button>
        </form>
    );
}
