import type { UserFriendshipStatus } from "./friendship";

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  lastSeenAt: string | null;
}

export interface User {
  id: string;
  username: string;
  email: string;
  profile: UserProfile;
  friendshipId?: string;
  friendshipStatus?: UserFriendshipStatus;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}
