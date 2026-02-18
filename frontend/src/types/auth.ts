export interface AuthUser {
  id: string;
  username: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}
