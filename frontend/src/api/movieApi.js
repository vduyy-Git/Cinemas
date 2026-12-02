import axios from "axios";

const BASE_URL = "https://phimapi.com";


function normalizeListing(payload, requestedPage = 1) {
    const result = payload?.data ?? payload;
    const rawItems = Array.isArray(result?.items) ? result.items : [];
    const imageBaseUrl = payload?.pathImage ?? result?.pathImage;
    const items = rawItems.map((item) => ({
        ...item,
        _imageBaseUrl: item._imageBaseUrl ?? imageBaseUrl,
    }));
    const pagination = result?.params?.pagination ?? result?.pagination ?? {};
    const totalItems = Number(pagination.totalItems ?? 0);
    const pageSize = Number(pagination.totalItemsPerPage ?? 24);

    return {
        items,
        pagination: {
            currentPage: Number(pagination.currentPage ?? requestedPage),
            totalItems,
            totalPages: Number(pagination.totalPages ?? Math.max(1, Math.ceil(totalItems / pageSize))),
            totalItemsPerPage: pageSize,
        },
    };
}

export const movieApi = {
    // Lấy danh sách phim mới cập nhật theo trang
    getLatestMovies: async (page = 1) => {
        const response = await axios.get(
            `${BASE_URL}/danh-sach/phim-moi-cap-nhat?page=${page}`
        );
        return response.data; // Trả về { items: [...], pagination: {...} }
    },

    // Endpoint /phim trả trực tiếp { movie, episodes }, đúng cấu trúc WatchPage cần.
    // Dùng API v1 làm dự phòng cho phim chưa có hoặc lỗi trên endpoint cũ.
    getMovieDetail: async (slug) => {
        try {
            const response = await axios.get(`${BASE_URL}/phim/${encodeURIComponent(slug)}`);
            const payload = response.data;
            const movie = payload?.movie ?? payload?.data?.item ?? payload?.item;
            if (movie) {
                return {
                    movie,
                    episodes: payload?.episodes ?? payload?.data?.episodes ?? movie.episodes ?? [],
                };
            }
        } catch {
            // Try the v1 endpoint below if the compatible endpoint is unavailable.
        }

        const response = await axios.get(`${BASE_URL}/v1/api/phim/${encodeURIComponent(slug)}`);
        const payload = response.data;
        const movie = payload?.data?.item ?? payload?.item ?? payload?.movie;
        return {
            ...payload,
            movie,
            episodes: payload?.episodes ?? payload?.data?.episodes ?? movie?.episodes ?? [],
        };
    },

    searchMovies: async (keyword, page = 1, limit = 24) => {
        const response = await axios.get(`${BASE_URL}/v1/api/tim-kiem`, {
            params: { keyword, page, limit },
        });
        return normalizeListing(response.data, page);
    },

    getGenres: async () => {
        const response = await axios.get(`${BASE_URL}/the-loai`);
        const payload = response.data?.data ?? response.data;
        return Array.isArray(payload?.items) ? payload.items : [];
    },

    getMoviesByGenre: async (slug, page = 1, limit = 24) => {
        const response = await axios.get(`${BASE_URL}/v1/api/the-loai/${encodeURIComponent(slug)}`, {
            params: { page, limit },
        });
        return normalizeListing(response.data, page);
    },

    getMoviesByType: async (type, page = 1, limit = 24) => {
        const response = await axios.get(`${BASE_URL}/danh-sach/${encodeURIComponent(type)}`, {
            params: { page },
        });
        return normalizeListing(response.data, page);
    },


};
