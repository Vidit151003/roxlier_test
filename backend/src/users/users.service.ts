import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  async findAll(name?: string, email?: string) {
    const where: any = {};
    if (name) where.name = Like(`%${name}%`);
    if (email) where.email = Like(`%${email}%`);
    const users = await this.repo.find({ where });
    return users.map(({ password: _, ...u }) => u);
  }

  async findOne(id: number) {
    const user = await this.repo.findOne({
      where: { id },
      relations: { ratings: { store: true } },
    });
    if (!user) throw new NotFoundException('User not found');
    const { password: _, ...rest } = user;
    return rest;
  }

  async create(dto: CreateUserDto) {
    const existing = await this.repo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');
    const hash = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({ ...dto, password: hash });
    const saved = await this.repo.save(user);
    const { password: _, ...result } = saved;
    return result;
  }

  async updatePassword(userId: number, dto: UpdatePasswordDto) {
    const user = await this.repo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const match = await bcrypt.compare(dto.oldPassword, user.password);
    if (!match) throw new ForbiddenException('Old password is incorrect');
    user.password = await bcrypt.hash(dto.newPassword, 10);
    await this.repo.save(user);
    return { message: 'Password updated successfully' };
  }
}
