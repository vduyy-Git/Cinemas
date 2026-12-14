import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ProfileHero } from "../components/account/ProfileHero";
import { AccountSidebar } from "../components/account/AccountSidebar";
import { AccountContent } from "../components/account/AccountContent";
import { useAccountProfile } from "../hooks/account/useAccountProfile";
import { useAccountFavorites } from "../hooks/account/useAccountFavorites";
import { useAccountHistory } from "../hooks/account/useAccountHistory";
import { useAccountSignOut } from "../hooks/account/useAccountSignOut";

export function AccountPage() {
    const [activeTab, setActiveTab] = useState("profile");
    const { user, role, signOut } = useAuth();

    const profileState = useAccountProfile({ email: user?.email });
    const favoritesState = useAccountFavorites();
    const historyState = useAccountHistory();
    const { handleSignOut } = useAccountSignOut({ signOut });

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#0a0d12] pb-20 pt-24 text-white">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14),_transparent_65%)]" />

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <ProfileHero
                    role={role}
                    email={user?.email}
                    currentName={profileState.currentName}
                    initialLetter={profileState.initialLetter}
                    avatarUrl={profileState.avatarUrl}
                    avatarBroken={profileState.avatarBroken}
                    setAvatarBroken={profileState.setAvatarBroken}
                    favoriteCount={favoritesState.favoriteItems.length}
                    historyCount={historyState.historyItems.length}
                    setActiveTab={setActiveTab}
                    handleSignOut={handleSignOut}
                />

                <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                    <AccountSidebar
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        favoriteCount={favoritesState.favoriteItems.length}
                        historyCount={historyState.historyItems.length}
                    />

                    <AccountContent
                        activeTab={activeTab}
                        profileState={profileState}
                        favoritesState={favoritesState}
                        historyState={historyState}
                        email={user?.email}
                    />
                </div>
            </div>
        </div>
    );
}
