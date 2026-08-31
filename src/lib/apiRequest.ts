import { ApiResponse } from "@/types/api";

import { authStorage } from "./auth-storage";
import { API_URL } from "./api";
import { refreshAccessToken } from "./auth-refresh";

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {
    let accessToken =
        authStorage.getAccessToken();

    const makeRequest = async (
        token: string | null,
    ) => {
        return fetch(
            `${API_URL}${path}`,
            {
                ...options,

                headers: {
                    "Content-Type":
                        "application/json",

                    ...(token
                        ? {
                              Authorization:
                                  `Bearer ${token}`,
                          }
                        : {}),

                    ...options.headers,
                },
            },
        );
    };

    /**
     * First request.
     */
    let response = await makeRequest(
        accessToken,
    );

    /**
     * Access token expired.
     */
    if (response.status === 401) {
        try {
            /**
             * Get a new access token.
             *
             * This also updates both tokens
             * in localStorage.
             */
            accessToken =
                await refreshAccessToken();

            /**
             * Retry the original request
             * using the NEW access token.
             */
            response = await makeRequest(
                accessToken,
            );
        } catch (error) {
            authStorage.clear();

            throw error;
        }
    }

    const result =
        await response.json();

    if (!response.ok) {
        throw new Error(
            result?.message ??
                "Request failed",
        );
    }

    return result;
}