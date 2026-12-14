import { Loader2 } from "lucide-react";

export function ProfileTab({
    profileState,
    email,
}) {
    const {
        displayName,
        setDisplayName,
        avatarUrl,
        setAvatarUrl,
        setAvatarBroken,
        updateProfile,
    } = profileState;

    return (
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
                            value={email || ""}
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
    );
}
