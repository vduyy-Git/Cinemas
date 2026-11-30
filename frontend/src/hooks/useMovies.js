import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { movieApi } from "../api/movieApi";

export function useLatestMovies(page = 1) {
    return useQuery({
        queryKey: ["latest-movies", page],
        queryFn: () => movieApi.getLatestMovies(page),
        staleTime: 1000 * 60 * 5,
    });
}

// Hook tải vô hạn để bấm "Xem thêm" lấy thêm nhiều trang phim mới
export function useInfiniteLatestMovies() {
    return useInfiniteQuery({
        queryKey: ["infinite-latest-movies"],
        queryFn: ({ pageParam = 1 }) => movieApi.getLatestMovies(pageParam),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            const totalPages = lastPage?.pagination?.totalPages || 100;
            const nextPage = allPages.length + 1;
            return nextPage <= totalPages ? nextPage : undefined;
        },
        staleTime: 1000 * 60 * 5,
    });
}

export function useMovieDetail(slug) {
    return useQuery({
        queryKey: ["movie-detail", slug],
        queryFn: () => movieApi.getMovieDetail(slug),
        enabled: !!slug,
    });
}