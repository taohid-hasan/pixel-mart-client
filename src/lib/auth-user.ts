export type UserRole = "buyer" | "seller" | "admin" | (string & {});

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  role?: UserRole;
  avatar?: string;
  image?: string;
}
