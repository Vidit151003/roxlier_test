import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async signup(body: {
    name: string;
    email: string;
    password: string;
    address?: string;
  }) {
    const existing = await this.users.findOne({ where: { email: body.email } });
    if (existing) throw new ConflictException('Email already in use');

    const hash = await bcrypt.hash(body.password, 10);
    const user = this.users.create({ ...body, password: hash, role: 'user' });
    const saved = await this.users.save(user);
    const { password: _, ...result } = saved;
    return result;
  }

  async login(email: string, password: string) {
    const user = await this.users.findOne({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new UnauthorizedException('Invalid credentials');

    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    const { password: _, ...profile } = user;
    return { access_token: token, user: profile };
  }
}
