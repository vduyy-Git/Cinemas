import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router";
import { User, Home, Tv, Baby, LogOut, Crown } from "lucide-react";
import { NAV_MAIN_LINKS, NAV_SUB_CATEGORIES } from "../../constants/moviesData";
import { useAuth } from "../../context/AuthContext";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { movieApi } from "../../api/movieApi";
import { SearchBarDropdown } from "./SearchBarDropdown";
import { VipModal } from "./VipModal";

const ICON_MAP = {
    Home: Home,
    Tv: Tv,
    Baby: Baby,
};

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [vipModalOpen, setVipModalOpen] = useState(false);
    const location = useLocation();
    const { user, role, signOut } = useAuth();
    const queryClient = useQueryClient();

    const profile = useQuery({
        queryKey: ["my-profile", user?.id],
        queryFn: accountApi.profile.get,
        enabled: Boolean(user),
        staleTime: 60_000,
    });

    const genres = useQuery({
        queryKey: ["movie-genres"],
        queryFn: movieApi.getGenres,
        staleTime: 30 * 60_000,
    });

    const availableGenres = new Map((genres.data || []).map((genre) => [genre.slug, genre.name]));
    const subCategories = NAV_SUB_CATEGORIES.map((category) => ({
        ...category,
        label: availableGenres.get(category.slug) || category.label,
    }));

    const profileData = profile.data?.data || profile.data;
    const isStaff = role === "admin" || role === "moderator";
    const isVip = isStaff || Boolean(profileData?.vip);

    const handleSignOut = async () => {
        try {
            await signOut();
            queryClient.clear();
            toast.success("Đã đăng xuất.");
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Không thể đăng xuất."));
        }
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 40);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 px-6 lg:px-12 py-3.5 ${isScrolled
                        ? "bg-zinc-950/90 backdrop-blur-md border-b border-white/10 shadow-lg"
                        : "bg-gradient-to-b from-black/90 via-black/50 to-transparent"
                    }`}
            >
                <div className="flex items-center justify-between">
                    {/* Logo & Menu chính */}
                    <div className="flex items-center gap-8">
                        <Link to="/" className="text-2xl font-black tracking-tight text-white">
                            CINE<span className="text-emerald-400">ON</span>
                        </Link>

                        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-200">
                            {NAV_MAIN_LINKS.map((item) => {
                                const IconComponent = ICON_MAP[item.icon];
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center gap-1.5 transition ${isActive ? "text-white font-semibold" : "text-zinc-300 hover:text-white"
                                            }`}
                                    >
                                        {IconComponent && <IconComponent className="w-4 h-4" />}
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Hành động bên phải */}
                    <div className="flex items-center gap-3 sm:gap-4">
                        <SearchBarDropdown />

                        <button
                            onClick={() => setVipModalOpen(true)}
                            className={`hidden sm:inline-flex items-center gap-1.5 font-extrabold text-xs px-3.5 py-2 rounded transition cursor-pointer shrink-0 ${isVip
                                    ? "border border-amber-400/50 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25"
                                    : "bg-amber-400 hover:bg-amber-300 text-black"
                                }`}
                        >
                            <Crown className="h-3.5 w-3.5 fill-current" />
                            <span>{isVip ? "THÀNH VIÊN VIP" : "ĐĂNG KÝ VIP"}</span>
                        </button>

                        {user ? (
                            <>
                                {isStaff && (
                                    <Link to="/admin" className="text-xs font-semibold text-amber-300 hover:text-amber-200">
                                        Quản trị
                                    </Link>
                                )}
                                <Link
                                    to="/account"
                                    className="relative inline-flex items-center gap-2 rounded-full border border-zinc-500 px-3 py-1.5 text-xs text-zinc-200 transition hover:border-emerald-400 hover:text-white"
                                    title="Tài khoản"
                                >
                                    <User className="h-4 w-4" />
                                    <span className="hidden sm:inline">Tài khoản</span>
                                </Link>
                                <button
                                    onClick={handleSignOut}
                                    className="p-2 text-zinc-400 transition hover:text-red-300 cursor-pointer"
                                    title="Đăng xuất"
                                    aria-label="Đăng xuất"
                                >
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                className="p-1.5 rounded-full border border-zinc-500 text-zinc-200 hover:text-white hover:border-white transition"
                                title="Tài khoản"
                            >
                                <User className="w-5 h-5" />
                            </Link>
                        )}
                    </div>
                </div>

                {/* Sub-menu thể loại */}
                {!isScrolled && (
                    <div className="hidden lg:flex items-center gap-4 mt-3 pl-28 text-xs text-zinc-300">
                        {subCategories.map((cat, idx) => (
                            <div key={cat.slug} className="flex items-center gap-4">
                                <Link to={`/the-loai/${cat.slug}`} className="hover:text-white transition">
                                    {cat.label}
                                </Link>
                                {idx < NAV_SUB_CATEGORIES.length - 1 && (
                                    <span className="text-zinc-600">|</span>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </header>

            <VipModal open={vipModalOpen} onClose={() => setVipModalOpen(false)} />
        </>
    );
}