"use client";

import type {
  Conversation,
} from "@/types/conversation";

interface ConversationItemProps {
  conversation: Conversation;
  selected?: boolean;
  onClick: () => void;
}

export function ConversationItem({
  conversation,
  selected = false,
  onClick,
}: ConversationItemProps) {
  const title =
    conversation.name ??
    "Conversation";

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center gap-3",
        "border-b px-4 py-3 text-left",
        "transition-colors",
        "hover:bg-muted",
        selected
          ? "bg-muted"
          : "",
      ].join(" ")}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
        {title
          .charAt(0)
          .toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">
          {title}
        </p>

        {conversation.lastMessage && (
          <p className="truncate text-sm text-muted-foreground">
            {
              conversation
                .lastMessage
                .content
            }
          </p>
        )}
      </div>
    </button>
  );
}
