import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminApi, getAdminErrorMessage } from "../../api/adminApi";
import { EMPTY_BANNER } from "../../constants/admin";

function stripHtml(html = "") {
    return html.replace(/<[^>]*>?/gm, "").trim();
}

export function useAdminBanners({ enabled }) {
    const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
    const [editingBannerId, setEditingBannerId] = useState(null);
    const [isFillingDetail, setIsFillingDetail] = useState(false);
    const queryClient = useQueryClient();

    const banners = useQuery({
        queryKey: ["admin-banners"],
        queryFn: adminApi.banners.list,
        enabled,
    });

    const saveBanner = useMutation({
        mutationFn: () =>
            editingBannerId
                ? adminApi.banners.update(editingBannerId, bannerForm)
                : adminApi.banners.create(bannerForm),
        onSuccess: () => {
            setBannerForm(EMPTY_BANNER);
            setEditingBannerId(null);
            queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
            queryClient.invalidateQueries({ queryKey: ["public-banners"] });
            toast.success(editingBannerId ? "Đã cập nhật banner." : "Đã tạo banner mới.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const removeBanner = useMutation({
        mutationFn: adminApi.banners.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
            queryClient.invalidateQueries({ queryKey: ["public-banners"] });
            toast.success("Đã xóa banner.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const handleSelectKkMovie = async (slug) => {
        if (!slug) return;
        setIsFillingDetail(true);
        try {
            const response = await fetch(`https://phimapi.com/phim/${slug}`);
            const data = await response.json();
            const movie = data?.movie;
            if (!movie) throw new Error("Không lấy được chi tiết phim.");

            const genres = Array.isArray(movie.category)
                ? movie.category.slice(0, 3).map((category) => category.name).join(" • ")
                : "";

            setBannerForm((previous) => ({
                ...previous,
                movieSlug: movie.slug || slug,
                title: movie.name || previous.title,
                subtitle: movie.origin_name || "",
                genreText: genres || previous.genreText,
                ageRating: movie.chieurap ? "T13" : "T16",
                description: stripHtml(movie.content) || previous.description,
                backdropUrl: movie.thumb_url || movie.poster_url || "",
                trailerUrl: movie.trailer_url || "",
            }));

            if (movie.trailer_url) {
                toast.success(`Đã điền thông tin & trailer YouTube của "${movie.name}"!`);
            } else {
                toast.info(`Đã điền thông tin "${movie.name}" (Phim chưa có sẵn trailer trên KKPhim, bạn có thể dán thêm link YouTube).`);
            }
        } catch (error) {
            toast.error(error.message || "Lỗi khi lấy dữ liệu từ KKPhim.");
        } finally {
            setIsFillingDetail(false);
        }
    };

    const sortedBanners = [...(banners.data || [])].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
    );

    const startCreatingBanner = () => {
        setEditingBannerId(null);
        setBannerForm({ ...EMPTY_BANNER, sortOrder: sortedBanners.length + 1 });
    };

    const startEditingBanner = (banner) => {
        const { id, ...values } = banner;
        setBannerForm({ ...EMPTY_BANNER, ...values });
        setEditingBannerId(id);
    };

    const cancelEditingBanner = () => {
        setBannerForm(EMPTY_BANNER);
        setEditingBannerId(null);
    };

    return {
        banners,
        bannerForm,
        setBannerForm,
        editingBannerId,
        isFillingDetail,
        sortedBanners,
        activeBannersCount: sortedBanners.filter((banner) => banner.active).length,
        saveBanner,
        removeBanner,
        handleSelectKkMovie,
        startCreatingBanner,
        startEditingBanner,
        cancelEditingBanner,
    };
}
