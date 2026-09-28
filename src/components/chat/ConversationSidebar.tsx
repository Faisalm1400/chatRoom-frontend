"use client";

import { useState } from "react";

import { ConversationList } from "@/components/chat/ConversationList";
import { NewConversationDialog } from "@/components/chat/NewConversationDialog";
import { useConversations } from "@/hooks/useConversations";
import type { Conversation } from "@/types/conversation";
import { FriendRequestNotification } from "./FriendRequestNotification";

interface ConversationSidebarProps {
  selectedConversationId: string | null;
  onSelect: (conversation: Conversation) => void;
  currentUserId: string;
  onCreateConversation: (
    userId: string,
    addConversation: (
      conversation: Conversation,
    ) => void,
  ) => Promise<void>;
}

export function ConversationSidebar({
  selectedConversationId,
  onSelect,
  currentUserId,
  onCreateConversation,
}: ConversationSidebarProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const [creating, setCreating] = useState(false);

  const {
    conversations,
    loading,
    error,
    markConversationAsRead,
    addConversation,
  } = useConversations(selectedConversationId);

  const handleCreate = async (userId: string) => {
    try {
      setCreating(true);

      await onCreateConversation(
        userId,
        addConversation,
      );

      setDialogOpen(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <aside className="flex w-80 shrink-0 flex-col border-r">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-semibold">
            Conversations
          </h2>

          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex size-8 items-center justify-center rounded-md border text-lg hover:bg-muted"
            title="New conversation"
          >
            +
          </button>
        </div>

        <FriendRequestNotification />

        <div className="min-h-0 flex-1 overflow-y-auto">
          <ConversationList
            conversations={conversations}
            loading={loading}
            error={error}
            selectedConversationId={
              selectedConversationId
            }
            onSelect={onSelect}
            markConversationAsRead={
              markConversationAsRead
            }
          />
        </div>
      </aside>

      <NewConversationDialog
        open={dialogOpen}
        currentUserId={currentUserId}
        loading={creating}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
      />
    </>
  );
}