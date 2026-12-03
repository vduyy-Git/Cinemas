import { backendApi } from "./backendApi";

export const aiApi = {
    recommend: async (message) => {
        const response = await backendApi.post("/api/ai/recommend", { message });
        return response.data;
    },
};

export function getAiErrorMessage(error) {
    return (
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        "Hệ thống AI đang bận một chút, bạn thử gửi lại nhé!"
    );
}