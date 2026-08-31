import api from "@/lib/api";
import type { User } from "@/types/auth";
import type { ApiResponse } from "@/types/api";

interface SearchUsersResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export async function searchUsers(
  query: string,
  page = 1,
  limit = 20,
): Promise<SearchUsersResponse> {
  const response = await api.get<
    ApiResponse<SearchUsersResponse>
  >("/users/search", {
    params: {
      q: query,
      page,
      limit,
    },
  });

  return response.data.data;
}

export async function getUsers() {
  const response = await api.get("/users/me");

  return response.data.data;
}
