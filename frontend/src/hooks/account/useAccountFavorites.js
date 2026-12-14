import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";

export function useAccountFavorites() {
    const queryClient = useQueryClient();

    const favorites = useQuery({
        queryKey: ["account-favorites"],
        queryFn: accountApi.favorites.list,
    });

    const removeFavorite = useMutation({
        mutationFn: accountApi.favorites.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-favorites"] });
            toast.success("Đã xóa khỏi tủ phim yêu thích.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    return {
        favorites,
        favoriteItems: favorites.data || [],
        removeFavorite,
    };
}
