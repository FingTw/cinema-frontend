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

export interface AdminRole {
  id: string;
  name: string;
  permissions: string[];
}

export interface AuthSession {
  id: string;
  userId: string;
  username: string;
  token: string;
  email?: string;
  issuedAt?: string;
  revokedAt?: string;
  active?: boolean;
  ipAddress: string;
  userAgent: string;
  lastAccessTime: string;
  createdAt: string;
}
