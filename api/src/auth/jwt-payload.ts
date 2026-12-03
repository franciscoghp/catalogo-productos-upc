import { UserRole } from '../database/entities/user.entity';

export interface JwtPayload {
  sub: number;
  username: string;
  role: UserRole;
}
