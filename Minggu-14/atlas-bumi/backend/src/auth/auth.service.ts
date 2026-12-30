import {
    ConflictException,
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { JwtService } from '@nestjs/jwt';
  import * as bcrypt from 'bcrypt';
  import { PrismaService } from '../prisma/prisma.service';
  import { RegisterDto } from './dto/register.dto';
  import { LoginDto } from './dto/login.dto';
  
  @Injectable()
  export class AuthService {
    constructor(
      private readonly prisma: PrismaService,
      private readonly jwtService: JwtService,
    ) {}
  
    async register(dto: RegisterDto) {
      const email = dto.email.trim().toLowerCase();
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw new ConflictException('Email sudah terdaftar.');
      }
  
      const passwordHash = await bcrypt.hash(dto.password, 10);
  
      const user = await this.prisma.user.create({
        data: {
          nama: dto.nama.trim(),
          email,
          passwordHash,
        },
        select: {
          id: true,
          nama: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });
  
      return user;
    }
  
    async login(dto: LoginDto) {
      const email = dto.email.trim().toLowerCase();
      const user = await this.prisma.user.findUnique({ where: { email } });
  
      if (!user) {
        throw new UnauthorizedException('Email atau password salah.');
      }
  
      const isValid = await bcrypt.compare(dto.password, user.passwordHash);
      if (!isValid) {
        throw new UnauthorizedException('Email atau password salah.');
      }
  
      const payload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = await this.jwtService.signAsync(payload);
  
      return {
        accessToken,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
      };
    }
  }
  