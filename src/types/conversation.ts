export type ConversationType = "DIRECT" | "GROUP";

export interface ConversationMember {
  id: string;
  userId: string;
  conversationId: string;

  user?: {
    id: string;
    username: string;
    profile?: {
      displayName: string | null;
      avatarUrl: string | null;
    } | null;
  };
}

export interface Conversation {
  id: string;
  type: ConversationType;

  name: string | null;
  avatarUrl: string | null;

  createdAt: string;
  updatedAt: string;

  members?: ConversationMember[];

  lastMessage?: {
    id: string;
    content: string;
    createdAt: string;
    senderId: string;
  } | null;
  unreadCount?: number;
}
