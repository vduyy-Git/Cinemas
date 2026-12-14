import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "../components/common/Navbar";
import { AdminHeader } from "../components/admin/AdminHeader";
import { ReportsTab } from "../components/admin/ReportsTab";
import { BannersTab } from "../components/admin/BannersTab";
import { VipTab } from "../components/admin/VipTab";
import { NotificationsTab } from "../components/admin/NotificationsTab";
import { useAdminReports } from "../hooks/admin/useAdminReports";
import { useAdminBanners } from "../hooks/admin/useAdminBanners";
import { useAdminVip } from "../hooks/admin/useAdminVip";
import { useAdminNotifications } from "../hooks/admin/useAdminNotifications";

export function AdminPage() {
    const { role } = useAuth();
    const isAdmin = role === "admin";
    const canModerate = isAdmin || role === "moderator";
    const [tab, setTab] = useState("reports");

    const reportsState = useAdminReports({ tab, enabled: canModerate });
    const bannersState = useAdminBanners({ enabled: isAdmin });
    const vipState = useAdminVip({ enabled: canModerate });
    const notificationsState = useAdminNotifications();

    if (!canModerate) {
        return (
            <div className="min-h-screen bg-[#07090d] text-white">
                <Navbar />
                <div className="mx-auto max-w-4xl px-4 pb-16 pt-36 text-center">
                    <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-red-200">
                        Tài khoản của bạn chưa được cấp quyền quản trị viên.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#07090d] text-white">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-10">
                <AdminHeader
                    tab={tab}
                    setTab={setTab}
                    isAdmin={isAdmin}
                    pendingMovieReportsCount={reportsState.pendingMovieReportsCount}
                    pendingCommentReportsCount={reportsState.pendingCommentReportsCount}
                    activeBannersCount={bannersState.activeBannersCount}
                    totalBanners={bannersState.sortedBanners.length}
                    vipMovieCount={vipState.vipMovieList.length}
                />

                {(tab === "reports" || tab === "comment-reports") && (
                    <ReportsTab tab={tab} reportsState={reportsState} />
                )}

                {tab === "banners" && isAdmin && (
                    <BannersTab bannersState={bannersState} />
                )}

                {tab === "vip" && isAdmin && (
                    <VipTab vipState={vipState} />
                )}

                {tab === "notifications" && (
                    <NotificationsTab notificationsState={notificationsState} />
                )}
            </main>
        </div>
    );
}
