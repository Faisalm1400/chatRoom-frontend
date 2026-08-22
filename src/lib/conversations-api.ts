


import type {
  Conversation,
} from "@/types/conversation";
import { apiRequest } from "./apiRequest";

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
