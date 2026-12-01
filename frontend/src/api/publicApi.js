import { backendApi } from "./backendApi";

export const publicApi = {
    activeBanners: async () => (await backendApi.get("/banners")).data,
};
