import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CheckUserEmailDTO, LoginDTO, SignupDTO } from './auth.dto';
import { ResponseDTO } from '../constants/common.interface';
import { UsersService } from '../users/users.service';
import { Request, Response } from 'express';
import { SanitizationService } from '../services/sanatizationService.service';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entity/user.entity';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';

@Injectable()
export class AuthService {

   constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(dto: SignupDTO): Promise<void> {
    const { firstName, lastName , email, password, username } = dto;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = this.usersRepository.create({ username, firstName, email, lastName, password: hashedPassword });
    await this.usersRepository.save(user);
  }

  async login(dto: LoginDTO): Promise<{ token: string }> {
    const { email, password } = dto;
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { userId: user.id };
    return { token: this.jwtService.sign(payload) };
  }

  async findOrCreateSsoUser(ssoId: string, email: string, username: string): Promise<User> {
    let user = await this.usersRepository.findOne({ where: { ssoId } });
    if (!user) {
      user = this.usersRepository.create({ ssoId, email, username });
      await this.usersRepository.save(user);
    }
    return user;
  }
}
