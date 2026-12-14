import { Bookmark, Clock3, UserRound } from "lucide-react";

const TABS = [
    { id: "profile", label: "Hồ sơ cá nhân", icon: UserRound },
    { id: "favorites", label: "Tủ phim yêu thích", icon: Bookmark },
    { id: "history", label: "Lịch sử đã xem", icon: Clock3 },
];

export function AccountSidebar({
    activeTab,
    setActiveTab,
    favoriteCount,
    historyCount,
}) {
    return (
        <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-zinc-900/60 p-2.5 backdrop-blur-md lg:flex-col lg:self-start">
            {TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                const badgeCount =
                    id === "favorites"
                        ? favoriteCount
                        : id === "history"
                            ? historyCount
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
    );
}
