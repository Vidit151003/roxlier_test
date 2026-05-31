import { Body, Controller, Post } from '@nestjs/common';
import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
import { AuthService } from './auth.service';

class SignupDto {
  @IsString() @MinLength(2) @MaxLength(60) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(16) password: string;
  @IsOptional() @IsString() @MaxLength(400) address?: string;
}

class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.auth.signup(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }
}
