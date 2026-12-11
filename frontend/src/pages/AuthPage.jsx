import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "../layouts/AuthLayout";
import { supabase } from "../lib/supabase";

const createAuthSchema = (mode) =>
    z.object({
        fullName:
            mode === "register"
                ? z.string().min(2, "Vui lòng nhập tên hiển thị (ít nhất 2 ký tự)")
                : z.string().optional(),
        email: z.string().min(1, "Vui lòng nhập email").email("Email không hợp lệ"),
        password:
            mode === "forgot"
                ? z.string().optional()
                : z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
    });

const INPUT_CLASS =
    "w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none [&:-webkit-autofill]:shadow-[0_0_0_1000px_#1c1c1e_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff]";

export function AuthPage() {
    // mode: "login" | "register" | "forgot"
    const [mode, setMode] = useState("login");
    const [showPassword, setShowPassword] = useState(false);
    const [resetSentEmail, setResetSentEmail] = useState("");
    const navigate = useNavigate();
    const location = useLocation();

    const isRegister = mode === "register";
    const isForgot = mode === "forgot";

    const {
        register,
        handleSubmit,
        getValues,
        reset,
        formState: { errors, isSubmitting, isValid },
    } = useForm({
        resolver: zodResolver(createAuthSchema(mode)),
        mode: "onChange",
    });

    const switchMode = (nextMode) => {
        const currentEmail = getValues("email") || "";
        setMode(nextMode);
        setResetSentEmail("");
        reset({ fullName: "", email: currentEmail, password: "" });
    };

    const onSubmit = async ({ fullName, email, password }) => {
        if (!supabase) {
            toast.error("Hãy cấu hình VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY.");
            return;
        }

        try {
            // 1. Xử lý Quên mật khẩu
            if (isForgot) {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/reset-password`,
                });
                if (error) {
                    toast.error(error.message);
                    return;
                }
                setResetSentEmail(email);
                toast.success("Đã gửi liên kết đặt lại mật khẩu tới email của bạn!");
                return;
            }

            // 2. Xử lý Đăng ký / Đăng nhập
            const result = isRegister
                ? await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { full_name: fullName } },
                })
                : await supabase.auth.signInWithPassword({ email, password });

            if (result.error) {
                toast.error(result.error.message);
                return;
            }

            if (isRegister && !result.data.session) {
                toast.success("Kiểm tra email để xác nhận tài khoản.");
                return;
            }

            toast.success(isRegister ? "Đăng ký thành công!" : "Đăng nhập thành công!");
            navigate(location.state?.from || "/", { replace: true });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Không thể kết nối Supabase.");
        }
    };

    const handleGoogleLogin = async () => {
        if (!supabase) {
            toast.error("Hãy cấu hình thông tin Supabase trước.");
            return;
        }
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/`,
                    queryParams: {
                        prompt: "select_account",
                    },
                },
            });
            if (error) toast.error(error.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Không thể kết nối Supabase.");
        }
    };

    return (
        <AuthLayout>
            <div className="bg-[#1c1c1e]/95 backdrop-blur-xl border border-white/10 rounded-xl p-8 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
                {/* GIAO DIỆN QUÊN MẬT KHẨU */}
                {isForgot ? (
                    <div>
                        <button
                            type="button"
                            onClick={() => switchMode("login")}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-emerald-400 transition mb-6 cursor-pointer"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Quay lại </span>
                        </button>

                        {resetSentEmail ? (
                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                                    <CheckCircle2 className="h-6 w-6" />
                                </div>
                                <h2 className="text-xl font-bold text-white">
                                    Đã gửi email khôi phục!
                                </h2>
                                <p className="text-sm text-zinc-300 leading-relaxed">
                                    Chúng tôi đã gửi liên kết đặt lại mật khẩu đến{" "}
                                    <span className="font-semibold text-emerald-400">
                                        {resetSentEmail}
                                    </span>
                                    . Vui lòng kiểm tra hộp thư đến (hoặc mục Spam).
                                </p>
                                <div className="pt-3 flex flex-col sm:flex-row gap-2.5 justify-center">
                                    <button
                                        type="button"
                                        onClick={() => setResetSentEmail("")}
                                        className="px-4 py-2.5 rounded-md border border-white/15 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition cursor-pointer"
                                    >
                                        Gửi lại email khác
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => switchMode("login")}
                                        className="px-5 py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-black transition cursor-pointer"
                                    >
                                        Về trang đăng nhập
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>

                                <h1 className="text-2xl sm:text-[26px] font-bold text-white leading-snug tracking-tight text-center">
                                    Khôi phục mật khẩu
                                </h1>
                                <p className="text-sm text-zinc-400 mt-2.5 mb-8">
                                    Nhập địa chỉ email đã đăng ký tài khoản, chúng tôi sẽ gửi liên kết để bạn đặt lại mật khẩu mới.
                                </p>

                                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-400 mb-2">
                                            Email đăng ký
                                        </label>
                                        <div className="relative flex items-center border-b border-zinc-700 focus-within:border-emerald-400 transition-colors pb-2.5">
                                            <Mail className="w-4 h-4 text-zinc-400 mr-3 shrink-0" />
                                            <input
                                                type="email"
                                                autoFocus
                                                placeholder="Ví dụ: cineon@gmail.com"
                                                {...register("email")}
                                                className={INPUT_CLASS}
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="text-xs text-red-400 mt-1.5">
                                                {errors.email.message}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className={`w-full py-3.5 rounded-md font-semibold text-sm transition cursor-pointer ${isValid
                                            ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20"
                                            : "bg-zinc-700/70 hover:bg-zinc-600/80 text-zinc-300"
                                            }`}
                                    >
                                        {isSubmitting
                                            ? "Đang gửi liên kết..."
                                            : "Gửi liên kết đặt lại mật khẩu"}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                ) : (
                    /* GIAO DIỆN ĐĂNG NHẬP / ĐĂNG KÝ */
                    <>
                        <h1 className="text-2xl sm:text-[26px] font-bold text-white leading-snug tracking-tight">
                            {isRegister ? "Đăng ký tài khoản" : "Đăng nhập"} CineON để tận hưởng kho
                            Phim, Show, Thể thao, Truyền hình cực đỉnh
                        </h1>
                        <p className="text-sm text-zinc-400 mt-2.5 mb-8">
                            {isRegister
                                ? "Vui lòng điền thông tin bên dưới để tạo tài khoản mới"
                                : "Vui lòng nhập email và mật khẩu của bạn để tiếp tục"}
                        </p>

                        {/* Form Email + Mật khẩu */}
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            {isRegister && (
                                <div>
                                    <label className="block text-xs font-medium text-zinc-400 mb-2">
                                        Tên hiển thị
                                    </label>
                                    <div className="relative flex items-center border-b border-zinc-700 focus-within:border-emerald-400 transition-colors pb-2.5">
                                        <User className="w-4 h-4 text-zinc-400 mr-3 shrink-0" />
                                        <input
                                            type="text"
                                            placeholder="Ví dụ: Nguyễn Văn A"
                                            {...register("fullName")}
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                    {errors.fullName && (
                                        <p className="text-xs text-red-400 mt-1.5">
                                            {errors.fullName.message}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Ô nhập Email */}
                            <div>
                                <label className="block text-xs font-medium text-zinc-400 mb-2">
                                    Email
                                </label>
                                <div className="relative flex items-center border-b border-zinc-700 focus-within:border-emerald-400 transition-colors pb-2.5">
                                    <Mail className="w-4 h-4 text-zinc-400 mr-3 shrink-0" />
                                    <input
                                        type="email"
                                        placeholder="Ví dụ: cineon@gmail.com"
                                        {...register("email")}
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-400 mt-1.5">{errors.email.message}</p>
                                )}
                            </div>

                            {/* Ô nhập Mật khẩu */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-xs font-medium text-zinc-400">
                                        Mật khẩu
                                    </label>
                                    {!isRegister && (
                                        <button
                                            type="button"
                                            onClick={() => switchMode("forgot")}
                                            className="text-xs text-zinc-400 hover:text-emerald-400 transition cursor-pointer"
                                        >
                                            Quên mật khẩu?
                                        </button>
                                    )}
                                </div>
                                <div className="relative flex items-center border-b border-zinc-700 focus-within:border-emerald-400 transition-colors pb-2.5">
                                    <Lock className="w-4 h-4 text-zinc-400 mr-3 shrink-0" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                                        {...register("password")}
                                        className={`${INPUT_CLASS} pr-8`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-0 text-zinc-400 hover:text-white transition cursor-pointer"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-xs text-red-400 mt-1.5">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            {/* Nút Submit chính ("Bắt đầu") */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full mt-2 py-3.5 rounded-md font-semibold text-sm transition cursor-pointer ${isValid
                                    ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20"
                                    : "bg-zinc-700/70 hover:bg-zinc-600/80 text-zinc-300"
                                    }`}
                            >
                                {isSubmitting
                                    ? "Đang xử lý..."
                                    : isRegister
                                        ? "Đăng ký ngay"
                                        : "Bắt đầu"}
                            </button>
                        </form>

                        {/* Đường kẻ phân cách */}
                        <div className="relative my-7 flex items-center justify-center">
                            <div className="border-t border-zinc-700/80 w-full" />
                            <span className="bg-[#1c1c1e] px-3 text-xs text-zinc-400 whitespace-nowrap">
                                Hoặc bắt đầu với
                            </span>
                            <div className="border-t border-zinc-700/80 w-full" />
                        </div>

                        {/* Nút Đăng nhập bằng Google */}
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center gap-3 bg-[#2c2c2e] hover:bg-[#3a3a3c] border border-white/10 text-white text-sm font-medium py-3.5 rounded-md transition cursor-pointer"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    fill="#EA4335"
                                    d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                                />
                                <path
                                    fill="#4285F4"
                                    d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.9 7.4 23 12 23z"
                                />
                            </svg>
                            <span>
                                {isRegister ? "Đăng ký bằng Google" : "Đăng nhập bằng Google"}
                            </span>
                        </button>

                        {/* Chuyển đổi Đăng nhập / Đăng ký */}
                        <p className="text-center text-sm text-zinc-400 mt-7">
                            {isRegister ? "Đã có tài khoản CineON?" : "Chưa có tài khoản?"}{" "}
                            <button
                                type="button"
                                onClick={() => switchMode(isRegister ? "login" : "register")}
                                className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                            >
                                {isRegister ? "Đăng nhập ngay" : "Đăng ký tài khoản"}
                            </button>
                        </p>

                        {/* Điều khoản sử dụng */}
                        <p className="text-center text-[11px] text-zinc-500 mt-6 leading-relaxed">
                            Bằng cách tiếp tục, bạn xác nhận đồng ý với{" "}
                            <a href="#" className="text-zinc-300 underline hover:text-white">
                                Điều khoản sử dụng
                            </a>{" "}
                            và{" "}
                            <a href="#" className="text-zinc-300 underline hover:text-white">
                                Chính sách bảo mật
                            </a>{" "}
                            của CineON.
                        </p>
                    </>
                )}
            </div>
        </AuthLayout>
    );
}