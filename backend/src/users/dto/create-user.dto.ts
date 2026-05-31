import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(60)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(16)
  password: string;

  @IsString()
  @IsOptional()
  @MaxLength(400)
  address?: string;

  @IsIn(['admin', 'user', 'store_owner'])
  @IsOptional()
  role?: 'admin' | 'user' | 'store_owner';
}
