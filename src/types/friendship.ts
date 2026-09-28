export type FriendshipStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "BLOCKED";

export type UserFriendshipStatus =
  | "NONE"
  | "PENDING_SENT"
  | "PENDING_RECEIVED"
  | "ACCEPTED"
  | "BLOCKED"
  | "REJECTED";

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: FriendshipStatus;
  createdAt: string;
  updatedAt: string;
}