import { Loader2 } from "lucide-react";
import { getApiErrorMessage } from "../../api/accountApi";
import { ProfileTab } from "./ProfileTab";
import { FavoritesTab } from "./FavoritesTab";
import { HistoryTab } from "./HistoryTab";

export function AccountContent({
    activeTab,
    profileState,
    favoritesState,
    historyState,
    email,
}) {
    const isLoading =
        profileState.profile.isLoading ||
        favoritesState.favorites.isLoading ||
        historyState.history.isLoading;
    const loadError =
        profileState.profile.error ||
        favoritesState.favorites.error ||
        historyState.history.error;

    return (
        <section className="min-h-[480px] rounded-2xl border border-white/10 bg-zinc-900/60 p-6 shadow-xl backdrop-blur-md sm:p-8">
            {isLoading ? (
                <div className="grid min-h-72 place-items-center text-zinc-400">
                    <div className="flex flex-col items-center gap-3">
                        <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
                        <p className="text-sm">Đang đồng bộ dữ liệu tài khoản...</p>
                    </div>
                </div>
            ) : loadError ? (
                <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-6 text-sm text-red-200">
                    {getApiErrorMessage(
                        loadError,
                        "Không tải được dữ liệu tài khoản. Kiểm tra đăng nhập và kết nối backend."
                    )}
                </div>
            ) : activeTab === "profile" ? (
                <ProfileTab profileState={profileState} email={email} />
            ) : activeTab === "favorites" ? (
                <FavoritesTab
                    favoriteItems={favoritesState.favoriteItems}
                    removeFavorite={favoritesState.removeFavorite}
                />
            ) : activeTab === "history" ? (
                <HistoryTab
                    historyItems={historyState.historyItems}
                    removeHistory={historyState.removeHistory}
                />
            ) : null}
        </section>
    );
}
