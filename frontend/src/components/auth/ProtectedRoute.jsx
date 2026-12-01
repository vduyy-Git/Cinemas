import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-[50vh] grid place-items-center text-zinc-400">
                Đang kiểm tra phiên đăng nhập...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return children;
}
