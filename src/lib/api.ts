import axios, {
    AxiosError,
    type InternalAxiosRequestConfig,
} from "axios";

import { authStorage } from "./auth-storage";
import { refreshAccessToken } from "./auth-refresh";

export const API_URL =
    process.env.NEXT_PUBLIC_API_URL!;

interface RetryableRequestConfig
    extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const accessToken =
        authStorage.getAccessToken();

    if (accessToken) {
        config.headers.Authorization =
            `Bearer ${accessToken}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
        const originalRequest =
            error.config as
                | RetryableRequestConfig
                | undefined;

        if (
            error.response?.status !== 401 ||
            !originalRequest
        ) {
            return Promise.reject(error);
        }

        if (originalRequest._retry) {
            return Promise.reject(error);
        }

        /**
         * Don't refresh the refresh request itself.
         */
        if (
            originalRequest.url ===
            "/auth/refresh"
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const accessToken =
                await refreshAccessToken();

            originalRequest.headers.Authorization =
                `Bearer ${accessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            authStorage.clear();

            return Promise.reject(
                refreshError,
            );
        }
    },
);

export default api;