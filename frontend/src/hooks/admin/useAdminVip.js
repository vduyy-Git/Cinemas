import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getAdminErrorMessage } from "../../api/adminApi";
import { vipApi } from "../../api/vipApi";

export function useAdminVip({ enabled }) {
    const queryClient = useQueryClient();

    const vipMovies = useQuery({
        queryKey: ["admin-vip-movies"],
        queryFn: vipApi.listMovies,
        enabled,
    });

    const addVipMovie = useMutation({
        mutationFn: (movie) =>
            vipApi.addMovie({
                movieSlug: movie.slug,
                movieTitle: movie.name || movie.origin_name || movie.slug,
                posterUrl: movie.poster_url || movie.thumb_url || null,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-vip-movies"] });
            queryClient.invalidateQueries({ queryKey: ["vip-access"] });
            toast.success("Đã gắn nhãn VIP cho phim!");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const removeVipMovie = useMutation({
        mutationFn: vipApi.removeMovie,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-vip-movies"] });
            queryClient.invalidateQueries({ queryKey: ["vip-access"] });
            toast.success("Đã gỡ phim khỏi danh sách VIP.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    return {
        vipMovies,
        vipMovieList: vipMovies.data?.data || vipMovies.data || [],
        addVipMovie,
        removeVipMovie,
    };
}
