import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import { authStorage } from "./auth-storage";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL!;

interface RefreshResponse {
  success: boolean;
  message?: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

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

/**
 * Add access token to every request.
 */
api.interceptors.request.use(
  (config) => {
    const accessToken =
      authStorage.getAccessToken();

    if (accessToken) {
      config.headers.Authorization =
        `Bearer ${accessToken}`;
    }

    return config;
  },
);

let refreshPromise:
  | Promise<string>
  | null = null;

/**
 * Refresh access token.
 *
 * Only one refresh request can happen
 * at a time.
 */
async function refreshAccessToken(): Promise<string> {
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
          `${API_URL}/refresh`,
          {
            refreshToken,
          },
          {
            headers: {
              "Content-Type":
                "application/json",
            },
          },
        );

      const {
        accessToken,
        refreshToken:
          newRefreshToken,
      } = response.data.data;

      /**
       * Your backend rotates both tokens,
       * so save BOTH.
       */
      authStorage.setTokens(
        accessToken,
        newRefreshToken,
      );

      return accessToken;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Handle 401 responses.
 */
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

    /**
     * Prevent infinite retry.
     */
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    /**
     * Never refresh the refresh request.
     */
    if (
      originalRequest.url === "/refresh"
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
      /**
       * Refresh token is invalid,
       * expired, revoked, etc.
       */
      authStorage.clear();

      return Promise.reject(
        refreshError,
      );
    }
  },
);

export default api;