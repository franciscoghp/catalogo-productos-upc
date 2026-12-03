import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// class-validator evalúa de abajo hacia arriba y se detiene en el primer error
export class LoginDto {
  @MaxLength(150, { message: 'username es demasiado largo' })
  @IsString({ message: 'username debe ser texto' })
  @IsNotEmpty({ message: 'username es obligatorio' })
  username: string;

  // bcrypt solo considera los primeros 72 bytes
  @MaxLength(72, { message: 'password es demasiado larga' })
  @IsString({ message: 'password debe ser texto' })
  @IsNotEmpty({ message: 'password es obligatoria' })
  password: string;
}
