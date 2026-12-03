import { hash } from 'bcryptjs';
import { EntityManager } from 'typeorm';
import { User, UserRole } from '../database/entities/user.entity';

/** Credenciales de prueba que define el enunciado. */
const SEED_USERS = [
  {
    username: 'admin@prueba.local',
    password: 'Admin123!',
    role: UserRole.ADMIN,
  },
  {
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: UserRole.MANAGER,
  },
];

const HASH_ROUNDS = 10;

/** Crea los usuarios que falten. No cambia la contraseña de los existentes. */
export async function seedUsers(manager: EntityManager): Promise<number> {
  let created = 0;
  for (const { username, password, role } of SEED_USERS) {
    if (await manager.existsBy(User, { username })) continue;
    const passwordHash = await hash(password, HASH_ROUNDS);
    await manager.insert(User, { username, passwordHash, role });
    created++;
  }
  return created;
}
