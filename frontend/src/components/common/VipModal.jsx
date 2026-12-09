import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { Crown, CheckCircle2, Sparkles, X, ShieldCheck, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { vipApi } from "../../api/vipApi";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";
import { useAuth } from "../../context/AuthContext";

export function VipModal({ open, onClose }) {
    const { user, role } = useAuth();
    const queryClient = useQueryClient();

    const profile = useQuery({
        queryKey: ["my-profile", user?.id],
        queryFn: accountApi.profile.get,
        enabled: Boolean(user && open),
    });

    const subscribeMutation = useMutation({
        mutationFn: vipApi.subscribe,
        onSuccess: (res) => {
            queryClient.setQueryData(["my-profile", user?.id], res);
            queryClient.invalidateQueries({ queryKey: ["vip-access"] });
            toast.success("Kích hoạt gói VIP 30 ngày (0đ) thành công!");
            onClose();
        },
        onError: (err) => toast.error(getApiErrorMessage(err, "Không thể kích hoạt VIP.")),
    });

    if (!open) return null;

    const isStaff = role === "admin" || role === "moderator";
    const profileData = profile.data?.data || profile.data;
    const isVip = isStaff || Boolean(profileData?.vip);
    const expiresAt = profileData?.vipExpiresAt
        ? new Date(profileData.vipExpiresAt).toLocaleDateString("vi-VN")
        : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
            <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-400/30 bg-zinc-950 p-6 sm:p-8 text-white shadow-2xl shadow-amber-500/10">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
                    aria-label="Đóng"
                >
                    <X className="h-5 w-5" />
                </button>

                {/* Header */}
                <div className="flex flex-col items-center text-center">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-zinc-950 shadow-lg shadow-amber-400/30">
                        <Crown className="h-8 w-8 fill-current" />
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        <Sparkles className="h-3 w-3" /> Đặc quyền thành viên
                    </span>
                    <h2 className="mt-2 text-2xl font-black tracking-tight">CINEON VIP 30 NGÀY</h2>
                    <p className="mt-1 text-xs text-zinc-400">
                        Mở khóa toàn bộ kho phim độc quyền &amp; bom tấn chiếu rạp
                    </p>
                </div>

                {/* Khung giá 0đ */}
                <div className="mt-5 rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-500/15 via-zinc-900 to-zinc-900 p-4 text-center">
                    <div className="flex items-baseline justify-center gap-2">
                        <span className="text-4xl font-black text-amber-300">0đ</span>
                        <span className="text-sm text-zinc-400 line-through">79.000đ</span>
                        <span className="text-xs font-semibold text-emerald-400">/ 30 ngày</span>
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-400">
                        Gói trải nghiệm miễn phí · Kích hoạt tức thì không cần thẻ
                    </p>
                </div>

                {/* Quyền lợi */}
                <ul className="mt-5 space-y-2.5 text-sm text-zinc-200">
                    <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                        <span>Xem không giới hạn toàn bộ phim gắn nhãn <b>VIP</b></span>
                    </li>
                    <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                        <span>Chất lượng Full HD / 4K tốc độ cao</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                        <span>Cộng dồn 30 ngày nếu gia hạn khi còn hạn VIP</span>
                    </li>
                </ul>

                {/* Trạng thái hiện tại của user */}
                {user && isStaff && (
                    <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>Tài khoản Quản trị viên được mở khóa sẵn toàn bộ phim VIP.</span>
                    </div>
                )}

                {user && !isStaff && isVip && expiresAt && (
                    <div className="mt-5 flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                        <CalendarClock className="h-4 w-4 shrink-0 text-amber-400" />
                        <span>Bạn đang là VIP · Hết hạn vào <b>{expiresAt}</b></span>
                    </div>
                )}

                {/* Nút hành động */}
                <div className="mt-6">
                    {!user ? (
                        <Link
                            to="/login"
                            onClick={onClose}
                            className="block w-full rounded-xl bg-amber-400 py-3 text-center text-sm font-extrabold text-zinc-950 transition hover:bg-amber-300"
                        >
                            Đăng nhập để kích hoạt VIP 0đ
                        </Link>
                    ) : isStaff ? (
                        <button
                            onClick={onClose}
                            className="w-full rounded-xl bg-zinc-800 py-3 text-sm font-bold text-white transition hover:bg-zinc-700 cursor-pointer"
                        >
                            Đã hiểu
                        </button>
                    ) : (
                        <button
                            disabled={subscribeMutation.isPending}
                            onClick={() => subscribeMutation.mutate()}
                            className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-300 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
                        >
                            {subscribeMutation.isPending
                                ? "Đang kích hoạt..."
                                : isVip
                                    ? "Gia hạn thêm 30 ngày (0đ)"
                                    : "Kích hoạt VIP 30 ngày ngay (0đ)"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}