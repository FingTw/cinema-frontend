export interface AdminUser {
  id: string;
  username: string;
  email: string;
  roles: string; // "ROLE_USER,ROLE_ADMIN"
  permissions: string;
  isBlocked: boolean;
  isOnline: boolean;
}

export interface UserSession {
  userId: string;
  username: string;
  token: string;
  issuedAt: Date;
  expiresAt: Date;
}
