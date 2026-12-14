import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";

export function useAccountHistory() {
    const queryClient = useQueryClient();

    const history = useQuery({
        queryKey: ["account-watch-history"],
        queryFn: accountApi.watchHistory.list,
    });

    const removeHistory = useMutation({
        mutationFn: accountApi.watchHistory.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-watch-history"] });
            toast.success("Đã xóa khỏi lịch sử xem.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    return {
        history,
        historyItems: history.data || [],
        removeHistory,
    };
}
