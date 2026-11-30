import axios from "axios";

const BASE_URL = "https://phimapi.com";

export const movieApi = {
    // Lấy danh sách phim mới cập nhật theo trang
    getLatestMovies: async (page = 1) => {
        const response = await axios.get(
            `${BASE_URL}/danh-sach/phim-moi-cap-nhat?page=${page}`
        );
        return response.data; // Trả về { items: [...], pagination: {...} }
    },

    // Lấy chi tiết phim + danh sách tập + link .m3u8 + trailer_url theo slug
    getMovieDetail: async (slug) => {
        const response = await axios.get(`${BASE_URL}/phim/${slug}`);
        return response.data; // Trả về { movie: {...}, episodes: [...] }

    },
};