import { backendApi } from "../lib/axios";

export const adminApi = {
    reports: {
        list: async ({ status, page = 0, size = 50 } = {}) =>
            (await backendApi.get("/reports/admin", { params: { status, page, size } })).data,
        updateStatus: async (id, status) =>
            (await backendApi.patch(`/reports/${id}/status`, { status })).data,
        banComment: async (id) =>
            (await backendApi.post(`/reports/${id}/ban-comment`)).data,
    },
    comments: {
        remove: async (commentId) =>
            (await backendApi.delete(`/comments/${commentId}`)).data,
        banUser: async (commentId) =>
            (await backendApi.post(`/comments/${commentId}/ban-user`)).data,
    },
    banners: {
        list: async () => (await backendApi.get("/banners/admin")).data,
        create: async (payload) => (await backendApi.post("/banners", payload)).data,
        update: async (id, payload) => (await backendApi.put(`/banners/${id}`, payload)).data,
        remove: async (id) => (await backendApi.delete(`/banners/${id}`)).data,
    },
    notifications: {
        listPublic: async (movieSlug) =>
            (await backendApi.get("/notifications/public", { params: { movieSlug } })).data,
        listAdmin: async () => (await backendApi.get("/admin/notifications")).data,
        send: async (payload) => (await backendApi.post("/admin/notifications", payload)).data,
        toggle: async (id) => (await backendApi.patch(`/admin/notifications/${id}/toggle`)).data,
        remove: async (id) => (await backendApi.delete(`/admin/notifications/${id}`)).data,
    },
};

export function getAdminErrorMessage(error) {
    return error?.response?.data?.message || error?.message || "Thao tác thất bại.";
}