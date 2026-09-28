"use client";

import { ConversationItem } from "./ConversationItem";
import type { Conversation } from "@/types/conversation";

interface ConversationListProps {
  conversations: Conversation[];
  loading: boolean;
  error: string | null;
  selectedConversationId: string | null;
  onSelect: (conversation: Conversation) => void;
  markConversationAsRead: (
    conversationId: string,
  ) => void;
}

export function ConversationList({
  conversations,
  loading,
  error,
  selectedConversationId,
  onSelect,
  markConversationAsRead,
}: ConversationListProps) {
  const handleSelect = (
    conversation: Conversation,
  ) => {
    // Immediately remove unread styling
    markConversationAsRead(conversation.id);

    // Pass conversation to parent
    onSelect(conversation);
  };

  if (loading) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        Loading conversations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        No conversations yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation.id}
          conversation={conversation}
          selected={
            selectedConversationId ===
            conversation.id
          }
          onClick={() =>
            handleSelect(conversation)
          }
        />
      ))}
    </div>
  );
}