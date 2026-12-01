import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { AuthLayout } from "../layouts/AuthLayout";
import { supabase } from "../lib/supabase";

export function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!supabase) {
            toast.error("Chưa cấu hình Supabase cho frontend.");
            return;
        }
        if (password.length < 6) {
            toast.error("Mật khẩu cần có ít nhất 6 ký tự.");
            return;
        }
        if (password !== confirmPassword) {
            toast.error("Hai mật khẩu chưa khớp.");
            return;
        }

        setIsSaving(true);
        try {
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            toast.success("Đã đổi mật khẩu.");
            navigate("/account", { replace: true });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Liên kết đặt lại mật khẩu không còn hợp lệ.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AuthLayout>
            <div className="rounded-xl border border-white/10 bg-[#1c1c1e]/95 p-8 shadow-2xl sm:p-12">
                <h1 className="text-2xl font-bold text-white">Đặt mật khẩu mới</h1>
                <p className="mb-8 mt-2 text-sm text-zinc-400">Tạo mật khẩu mới cho tài khoản CineON.</p>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <label className="block space-y-2 text-sm text-zinc-300">
                        Mật khẩu mới
                        <input type="password" autoComplete="new-password" minLength={6} required value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-400" />
                    </label>
                    <label className="block space-y-2 text-sm text-zinc-300">
                        Nhập lại mật khẩu
                        <input type="password" autoComplete="new-password" minLength={6} required value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-400" />
                    </label>
                    <button disabled={isSaving} className="w-full rounded-lg bg-emerald-400 px-5 py-3 font-bold text-zinc-950 disabled:opacity-50">
                        {isSaving ? "Đang lưu..." : "Cập nhật mật khẩu"}
                    </button>
                </form>
            </div>
        </AuthLayout>
    );
}
