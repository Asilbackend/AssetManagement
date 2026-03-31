import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  findAll() {
    return this.userRepo.find({
      relations: ['region'],
      order: { createdAt: 'DESC' },
      select: [
        'id',
        'fullName',
        'email',
        'role',
        'department',
        'isActive',
        'lastLoginAt',
        'createdAt',
      ],
    });
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['region'],
      select: [
        'id',
        'fullName',
        'email',
        'role',
        'department',
        'isActive',
        'lastLoginAt',
        'createdAt',
      ],
    });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async create(dto: CreateUserDto) {
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const { password, ...rest } = dto;
    const user = this.userRepo.create({ ...rest, passwordHash });
    const saved = await this.userRepo.save(user);

    const { passwordHash: _, ...result } = saved;
    return result;
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);
    await this.userRepo.update(id, dto);
    return this.findOne(id);
  }

  async findByEmail(email: string) {
    return await this.userRepo.findOne({
      where: { email },
    });
  }

  async deactivate(id: string) {
    await this.findOne(id);
    await this.userRepo.update(id, { isActive: false });
    return { message: 'User deactivated' };
  }
}
