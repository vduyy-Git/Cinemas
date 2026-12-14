import { Link } from "react-router";
import {
    Bookmark,
    Clock3,
    LogOut,
    Mail,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

export function ProfileHero({
    role,
    email,
    currentName,
    initialLetter,
    avatarUrl,
    avatarBroken,
    setAvatarBroken,
    favoriteCount,
    historyCount,
    setActiveTab,
    handleSignOut,
}) {
    return (
        <div className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 shadow-2xl backdrop-blur-xl">
            <div className="h-28 bg-gradient-to-r from-emerald-600/30 via-teal-500/20 to-amber-500/25 sm:h-32" />

            <div className="px-6 pb-6 sm:px-8">
                <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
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
                                {email}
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

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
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
                            {favoriteCount}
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
                            {historyCount}
                        </p>
                    </button>
                </div>
            </div>
        </div>
    );
}
