import { Observable } from 'rxjs';
import { AdminUser, UserSession } from '@common/models/user.model';

export abstract class AdminUserRepository {
  abstract getUsers(): Observable<AdminUser[]>;
  abstract getUserSessions(userId: string): Observable<UserSession[]>;
  abstract changeRole(userId: string, role: string): Observable<void>;
  abstract blockUser(userId: string): Observable<void>;
  abstract kickUser(userId: string): Observable<void>;
  abstract getAllPermissions(): Observable<any[]>;
  abstract updatePermissions(userId: string, permissions: string[]): Observable<void>;
}
