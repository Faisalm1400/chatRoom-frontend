"use client";

import type { User } from "@/types/auth";
import type { Conversation } from "@/types/conversation";

import { ChatConversation } from "./ChatConversation";

interface ChatWindowProps {
  conversation: Conversation;
  user: User;
}

export function ChatWindow({
  conversation,
  user,
}: ChatWindowProps) {
  const otherMember =
    conversation.type === "DIRECT"
      ? conversation.members?.find(
        (member) => member.userId !== user.id,
      )
      : undefined;

  const conversationName =
    conversation.name ??
    otherMember?.user?.profile?.displayName ??
    otherMember?.user?.username ??
    "Chat";

  return (
    <ChatConversation
      key={conversation.id}
      conversationId={conversation.id}
      conversationName={conversationName}
      receiverId={otherMember?.userId ?? ""}
      user={user}
    />
  );
}
