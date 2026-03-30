export type UserRole = "admin" | "analyst";

export interface User {
  id: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}
