import { backendApi } from "./backendApi";

export const adminApi = {
    reports: {
        list: async ({ status, page = 0, size = 50 } = {}) =>
            (await backendApi.get("/reports/admin", { params: { status, page, size } })).data,
        updateStatus: async (id, status) =>
            (await backendApi.patch(`/reports/${id}/status`, { status })).data,
    },
    banners: {
        list: async () => (await backendApi.get("/banners/admin")).data,
        create: async (payload) => (await backendApi.post("/banners", payload)).data,
        update: async (id, payload) => (await backendApi.put(`/banners/${id}`, payload)).data,
        remove: async (id) => (await backendApi.delete(`/banners/${id}`)).data,
    },
    notifications: {
        send: async (payload) => (await backendApi.post("/admin/notifications", payload)).data,
    },
};

export function getAdminErrorMessage(error) {
    return error?.response?.data?.message || error?.message || "Thao tác thất bại.";
}
