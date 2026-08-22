import { ApiResponse } from "@/types/api";
import { authStorage } from "./auth-storage";
import { API_URL } from "./api";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token =
    authStorage.getAccessToken();

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,
      headers: {
        "Content-Type":
          "application/json",

        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),

        ...options.headers,
      },
    },
  );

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