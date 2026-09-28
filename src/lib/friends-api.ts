import api from "./api";

export async function sendFriendRequest(addresseeId: string) {
  const response = await api.post("/friends/requests", {
    addresseeId,
  });

  return response.data;
}

export async function getFriendRequests() {
  const response = await api.get("/friends/requests");

  return response.data;
}

export async function getSentFriendRequests() {
  const response = await api.get("/friends/requests/sent");

  return response.data;
}

export async function acceptFriendRequest(requestId: string) {
  const response = await api.post(`/friends/requests/${requestId}/accept`);

  return response.data;
}

export async function cancelFriendRequest(requestId: string) {
  const response = await api.delete(`/friends/requests/${requestId}`);

  return response.data;
}
