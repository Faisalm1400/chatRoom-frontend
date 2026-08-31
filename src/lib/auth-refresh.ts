import axios from "axios";

import { authStorage } from "./auth-storage";
import { API_URL } from "./api";

interface RefreshResponse {
    success: boolean;
    message?: string;
    data: {
        accessToken: string;
        refreshToken: string;
    };
}

let refreshPromise: Promise<string> | null = null;

export async function refreshAccessToken(): Promise<string> {
    /**
     * If a refresh request is already running,
     * wait for it instead of creating another one.
     */
    if (refreshPromise) {
        return refreshPromise;
    }

    refreshPromise = (async () => {
        const refreshToken =
            authStorage.getRefreshToken();

        if (!refreshToken) {
            throw new Error(
                "Refresh token is missing",
            );
        }

        try {
            const response =
                await axios.post<RefreshResponse>(
                    `${API_URL}/auth/refresh`,
                    {
                        refreshToken,
                    },
                );

            const {
                accessToken,
                refreshToken:
                    newRefreshToken,
            } = response.data.data;

            authStorage.setTokens(
                accessToken,
                newRefreshToken,
            );

            console.log(
                "Tokens refreshed successfully",
            );

            return accessToken;
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}