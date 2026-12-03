import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hashSync } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt-payload';

export interface LoginResult {
  accessToken: string;
}

/**
 * Se compara contra este hash cuando el usuario no existe, para que ambos
 * fallos tarden lo mismo y no revelen qué cuentas están registradas.
 */
const DUMMY_HASH = hashSync('usuario-inexistente', 10);

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login({ username, password }: LoginDto): Promise<LoginResult> {
    const user = await this.users.findOneBy({
      username: username.trim().toLowerCase(),
    });
    const matches = await compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !matches) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    return { accessToken: await this.jwt.signAsync(payload) };
  }
}
