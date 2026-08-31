"use client";

import { ConversationItem } from "./ConversationItem";
import { useConversations } from "@/hooks/useConversations";
import type { Conversation } from "@/types/conversation";

interface ConversationListProps {
  selectedConversationId: string | null;
  onSelect: (conversation: Conversation) => void;
}

export function ConversationList({
  selectedConversationId,
  onSelect,
}: ConversationListProps) {
  const {
    conversations,
    loading,
    error,
    markConversationAsRead,
  } = useConversations(selectedConversationId);

  const handleSelect = (conversation: Conversation) => {
    // Immediately remove unread styling from the UI
    markConversationAsRead(conversation.id);

    // Pass the complete conversation to the parent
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