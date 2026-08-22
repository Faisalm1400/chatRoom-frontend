

import type { Message } from "@/hooks/useMessageSocket";
import { apiRequest } from "./apiRequest";

export async function getMessages(
  conversationId: string,
) {
  return apiRequest<Message[]>(
    `/messages/conversations/${conversationId}`,
  );
}
