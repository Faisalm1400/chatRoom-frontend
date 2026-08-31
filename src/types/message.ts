export interface User {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
}

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
  reactions?: Reaction[];
}

export interface ConversationMember {
  id: string;
  userId: string;
  conversationId: string;
  user?: User;
}

export interface Conversation {
  id: string;
  name?: string | null;
  type: "DIRECT" | "GROUP";
  createdAt: string;
  updatedAt?: string;
  members?: ConversationMember[];
  messages?: Message[];
  unreadCount?: number;
}

export interface SocketResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}
