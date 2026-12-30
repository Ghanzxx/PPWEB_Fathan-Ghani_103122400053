import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';

@Injectable()
export class LokasiService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLokasiDto) {
    const nama = dto.nama.trim();
    const wilayah = dto.wilayah.trim();

    const exists = await this.prisma.lokasi.findFirst({
      where: {
        nama: { equals: nama, mode: 'insensitive' },
        wilayah: { equals: wilayah, mode: 'insensitive' },
      },
    });

    if (exists) {
      throw new ConflictException(
        `Lokasi "${nama}" di wilayah "${wilayah}" sudah terdaftar.`,
      );
    }

    try {
      return await this.prisma.lokasi.create({
        data: {
          nama,
          wilayah,
          kategori: dto.kategori,
          latitude: dto.latitude,
          longitude: dto.longitude,
          deskripsi: dto.deskripsi?.trim() || 'Deskripsi belum ditambahkan.',
          isFavorit: dto.isFavorit ?? false,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('Kombinasi nama dan wilayah sudah dipakai.');
      }
      throw err;
    }
  }

  async findAll(kategori?: string, favorit?: string) {
    const where: Prisma.LokasiWhereInput = {};

    if (kategori) {
      where.kategori = { equals: kategori, mode: 'insensitive' };
    }
    if (favorit === 'true' || favorit === 'false') {
      where.isFavorit = favorit === 'true';
    }

    return this.prisma.lokasi.findMany({
      where,
      orderBy: { id: 'desc' },
    });
  }

  async getStats() {
    const [total, favorit, pegunungan] = await Promise.all([
      this.prisma.lokasi.count(),
      this.prisma.lokasi.count({ where: { isFavorit: true } }),
      this.prisma.lokasi.count({ where: { kategori: 'Pegunungan' } }),
    ]);

    return { total, favorit, pegunungan };
  }

  async findOne(id: number) {
    const item = await this.prisma.lokasi.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Lokasi dengan id ${id} tidak ditemukan.`);
    }
    return item;
  }

  async update(id: number, dto: UpdateLokasiDto) {
    await this.findOne(id);

    const data: Prisma.LokasiUpdateInput = {};
    if (dto.nama !== undefined) data.nama = dto.nama.trim();
    if (dto.wilayah !== undefined) data.wilayah = dto.wilayah.trim();
    if (dto.kategori !== undefined) data.kategori = dto.kategori;
    if (dto.latitude !== undefined) data.latitude = dto.latitude;
    if (dto.longitude !== undefined) data.longitude = dto.longitude;
    if (dto.deskripsi !== undefined) data.deskripsi = dto.deskripsi.trim();
    if (dto.isFavorit !== undefined) data.isFavorit = dto.isFavorit;

    try {
      return await this.prisma.lokasi.update({
        where: { id },
        data,
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('Kombinasi nama dan wilayah sudah dipakai.');
      }
      throw err;
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.lokasi.delete({ where: { id } });
      return { deleted: true, id };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2025'
      ) {
        throw new NotFoundException(`Lokasi dengan id ${id} tidak ditemukan.`);
      }
      throw err;
    }
  }
}
