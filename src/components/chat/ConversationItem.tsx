
"use client";

import { useAuth } from "@/providers/AuthProvider";
import type { Conversation } from "@/types/conversation";

interface ConversationItemProps {
  conversation: Conversation;
  selected?: boolean;
  onClick: () => void;
}

function formatSentTime(createdAt: string): string {
  const created = new Date(createdAt).getTime();
  const now = Date.now();

  const diffInSeconds = Math.max(
    0,
    Math.floor((now - created) / 1000),
  );

  if (diffInSeconds < 60) {
    return "Sent just now";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);

  if (diffInMinutes < 60) {
    return `Sent ${diffInMinutes} ${diffInMinutes === 1 ? "min" : "mins"
      } ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);

  if (diffInHours < 24) {
    return `Sent ${diffInHours} ${diffInHours === 1 ? "hour" : "hours"
      } ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays < 7) {
    return `Sent ${diffInDays} ${diffInDays === 1 ? "day" : "days"
      } ago`;
  }

  return new Date(createdAt).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

export function ConversationItem({
  conversation,
  selected = false,
  onClick,
}: ConversationItemProps) {
  const { user } = useAuth();

  const otherMember =
    conversation.type === "DIRECT"
      ? conversation.members?.find(
        (member) => member.userId !== user?.id,
      )
      : undefined;

  const title =
    conversation.name ??
    otherMember?.user?.profile?.displayName ??
    otherMember?.user?.username ??
    "Conversation";

  const hasUnread = (conversation.unreadCount ?? 0) > 0;

  const lastMessage = conversation.lastMessage;

  const isOwnMessage =
    lastMessage?.senderId === user?.id;

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center gap-3",
        "border-b px-4 py-3 text-left",
        "transition-colors",
        "hover:bg-muted",
        selected ? "bg-muted" : "",
      ].join(" ")}
    >
      {/* Avatar */}
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
        {title.charAt(0).toUpperCase()}
      </div>

      {/* Conversation info */}
      <div className="min-w-0 flex-1">
        {/* Conversation name */}
        <p
          className={[
            "truncate",
            hasUnread
              ? "font-bold text-foreground"
              : "font-medium",
          ].join(" ")}
        >
          {title}
        </p>

        {/* Last message */}
        {lastMessage && (
          <p
            className={[
              "truncate text-sm",
              hasUnread
                ? "font-semibold text-foreground"
                : "text-muted-foreground",
            ].join(" ")}
          >
            {hasUnread && (conversation.unreadCount ?? 0) > 1 ? (
              `+${conversation.unreadCount} messages`
            ) : isOwnMessage ? (
              formatSentTime(lastMessage.createdAt)
            ) : (
              lastMessage.content
            )}
          </p>
        )}
      </div>

      {/* Unread count */}
      {hasUnread && (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {conversation.unreadCount! > 99
            ? "99+"
            : conversation.unreadCount}
        </span>
      )}
    </button>
  );
}
