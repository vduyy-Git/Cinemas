
import { backendApi } from "./backendApi";

export const vipApi = {
    // Lấy danh sách phim VIP (public)
    listMovies: async () => (await backendApi.get("/vip/movies")).data,

    // Kiểm tra quyền xem phim VIP
    checkAccess: async (movieSlug) =>
        (await backendApi.get(`/vip/check/${encodeURIComponent(movieSlug)}`)).data,

    // User kích hoạt / gia hạn gói VIP 0đ (30 ngày)
    subscribe: async () => (await backendApi.post("/me/vip/subscribe")).data,

    // Lịch sử kích hoạt VIP của user
    mySubscriptions: async () => (await backendApi.get("/me/vip/subscriptions")).data,

    // Admin thêm phim VIP
    addMovie: async (payload) => (await backendApi.post("/admin/vip/movies", payload)).data,

    // Admin gỡ phim VIP
    removeMovie: async (id) => (await backendApi.delete(`/admin/vip/movies/${id}`)).data,
};