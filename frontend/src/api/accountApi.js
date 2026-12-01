import { backendApi } from "./backendApi";

export const accountApi = {
    profile: {
        get: async () => (await backendApi.get("/me/profile")).data,
        update: async (payload) => (await backendApi.patch("/me/profile", payload)).data,
    },
    favorites: {
        list: async () => (await backendApi.get("/me/favorites")).data,
        add: async (movieSlug, payload) =>
            (await backendApi.post(`/me/favorites/${encodeURIComponent(movieSlug)}`, payload)).data,
        remove: async (movieSlug) =>
            (await backendApi.delete(`/me/favorites/${encodeURIComponent(movieSlug)}`)).data,
    },
    ratings: {
        get: async (movieSlug) =>
            (await backendApi.get(`/movies/${encodeURIComponent(movieSlug)}/rating`)).data,
        save: async (movieSlug, score) =>
            (await backendApi.put(`/movies/${encodeURIComponent(movieSlug)}/rating`, { score })).data,
    },
    comments: {
        list: async (movieSlug, { episodeSlug, page = 0, size = 20 } = {}) =>
            (await backendApi.get(`/movies/${encodeURIComponent(movieSlug)}/comments`, {
                params: { episodeSlug, page, size },
            })).data,
        replies: async (parentId, page = 0, size = 20) =>
            (await backendApi.get(`/comments/${parentId}/replies`, { params: { page, size } })).data,
        create: async (movieSlug, payload) =>
            (await backendApi.post(`/movies/${encodeURIComponent(movieSlug)}/comments`, payload)).data,
        remove: async (commentId) => (await backendApi.delete(`/comments/${commentId}`)).data,
    },
    commentLikes: {
        count: async (commentId) => (await backendApi.get(`/comments/${commentId}/likes`)).data,
        isLiked: async (commentId) =>
            (await backendApi.get(`/comments/${commentId}/likes/me`)).data,
        like: async (commentId) => (await backendApi.put(`/comments/${commentId}/likes`)).data,
        unlike: async (commentId) => (await backendApi.delete(`/comments/${commentId}/likes`)).data,
    },
    reports: {
        create: async (payload) => (await backendApi.post("/reports", payload)).data,
    },
    watchHistory: {
        list: async () => (await backendApi.get("/me/watch-history")).data,
        save: async (payload) => (await backendApi.put("/me/watch-history", payload)).data,
        remove: async (movieSlug) =>
            (await backendApi.delete(`/me/watch-history/${encodeURIComponent(movieSlug)}`)).data,
    },
    notifications: {
        list: async ({ page = 0, size = 20, unreadOnly = false } = {}) =>
            (await backendApi.get("/me/notifications", { params: { page, size, unreadOnly } })).data,
        unreadCount: async () => (await backendApi.get("/me/notifications/unread-count")).data,
        markRead: async (id) => (await backendApi.patch(`/me/notifications/${id}/read`)).data,
        remove: async (id) => (await backendApi.delete(`/me/notifications/${id}`)).data,
    },
};

export function getApiErrorMessage(error, fallback = "Có lỗi xảy ra. Vui lòng thử lại.") {
    return error?.response?.data?.message || error?.message || fallback;
}
