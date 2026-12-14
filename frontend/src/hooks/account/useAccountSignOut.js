import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { getApiErrorMessage } from "../../api/accountApi";

export function useAccountSignOut({ signOut }) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        try {
            await signOut();
            queryClient.clear();
            navigate("/");
            toast.success("Đã đăng xuất.");
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Không thể đăng xuất."));
        }
    };

    return { handleSignOut };
}
