import { backendApi } from "./backendApi";

export const publicApi = {
    activeBanners: async () => (await backendApi.get("/banners")).data,
    topRatedMovies: async (size = 8) =>
        (await backendApi.get("/movies/ranking", { params: { size } })).data,
};
