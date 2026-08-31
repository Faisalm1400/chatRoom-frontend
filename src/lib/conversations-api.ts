


import type {
  Conversation,
} from "@/types/conversation";
import { apiRequest } from "./apiRequest";
import api from "./api";


export interface CreateDirectConversationInput {
  type: "DIRECT";
  userId: string;
}

export async function createDirectConversation(
  userId: string,
) {
  const response = await api.post(
    "/conversations",
    {
      type: "DIRECT",
      userId,
    },
  );

  return response.data.data;
}

export async function getConversations() {
  return apiRequest<Conversation[]>(
    "/conversations",
  );
}

export async function getConversation(
  conversationId: string,
) {
  return apiRequest<Conversation>(
    `/conversations/${conversationId}`,
  );
}
