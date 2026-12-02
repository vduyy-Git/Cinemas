import axios from "axios";
import { supabase } from "../lib/supabase";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export const backendApi = axios.create({
    baseURL,
    headers: {
        Accept: "application/json",

    },
});

backendApi.interceptors.request.use(async (config) => {
    if (!supabase) return config;

    const { data, error } = await supabase.auth.getSession();
    if (error) return Promise.reject(error);

    const accessToken = data.session?.access_token;
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
});

backendApi.interceptors.response.use((response) => {
    const body = response.data;

    // Backend wraps successful responses in ApiResponse; expose its data payload
    // so feature code can use response.data directly.
    if (body && typeof body === "object" && typeof body.success === "boolean") {
        if (!body.success) {
            const error = new Error(body.message || "API request failed");
            error.response = response;
            return Promise.reject(error);
        }
        response.data = body.data;
    }

    return response;
});
