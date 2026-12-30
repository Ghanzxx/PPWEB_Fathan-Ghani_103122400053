import {
    ConflictException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
  import { CreateLokasiDto } from './dto/create-lokasi.dto';
  import { UpdateLokasiDto } from './dto/update-lokasi.dto';
  import { Lokasi } from './entities/lokasi.entity';
  
  @Injectable()
  export class LokasiService {
    private nextId = 4;
    private items: Lokasi[] = [
      {
        id: 1,
        nama: 'Gunung Bromo',
        wilayah: 'Indonesia, Jawa Timur',
        kategori: 'Pegunungan',
        latitude: -7.9425,
        longitude: 112.953,
        deskripsi:
          'Gunung berapi aktif di kawasan Taman Nasional Bromo Tengger Semeru dengan lautan pasir luas.',
        isFavorit: true,
      },
      {
        id: 2,
        nama: 'Raja Ampat',
        wilayah: 'Indonesia, Papua Barat Daya',
        kategori: 'Bahari',
        latitude: -0.2346,
        longitude: 130.5079,
        deskripsi:
          'Kepulauan dengan keanekaragaman hayati laut tinggi dan gugusan pulau karst ikonik.',
        isFavorit: false,
      },
      {
        id: 3,
        nama: 'Gunung Rinjani',
        wilayah: 'Indonesia, Nusa Tenggara Barat',
        kategori: 'Pegunungan',
        latitude: -8.4113,
        longitude: 116.4573,
        deskripsi:
          'Gunung berapi tertinggi kedua di Indonesia dengan kaldera Danau Segara Anak.',
        isFavorit: false,
      },
    ];
  
    create(dto: CreateLokasiDto): Lokasi {
      const exists = this.items.some(
        (item) =>
          item.nama.toLowerCase() === dto.nama.trim().toLowerCase() &&
          item.wilayah.toLowerCase() === dto.wilayah.trim().toLowerCase(),
      );
      if (exists) {
        throw new ConflictException(
          `Lokasi "${dto.nama}" di wilayah "${dto.wilayah}" sudah terdaftar.`,
        );
      }
  
      const baru: Lokasi = {
        id: this.nextId++,
        nama: dto.nama.trim(),
        wilayah: dto.wilayah.trim(),
        kategori: dto.kategori,
        latitude: dto.latitude,
        longitude: dto.longitude,
        deskripsi: dto.deskripsi?.trim() || 'Deskripsi belum ditambahkan.',
        isFavorit: dto.isFavorit ?? false,
      };
  
      this.items.unshift(baru);
      return baru;
    }
  
    findAll(): Lokasi[] {
      return this.items;
    }
  
    findOne(id: number): Lokasi {
      const found = this.items.find((item) => item.id === id);
      if (!found) {
        throw new NotFoundException(`Lokasi dengan id ${id} tidak ditemukan.`);
      }
      return found;
    }
  
    update(id: number, dto: UpdateLokasiDto): Lokasi {
      const current = this.findOne(id);
  
      if (dto.nama || dto.wilayah) {
        const targetNama = (dto.nama ?? current.nama).trim().toLowerCase();
        const targetWilayah = (dto.wilayah ?? current.wilayah)
          .trim()
          .toLowerCase();
        const duplicate = this.items.some(
          (item) =>
            item.id !== id &&
            item.nama.toLowerCase() === targetNama &&
            item.wilayah.toLowerCase() === targetWilayah,
        );
        if (duplicate) {
          throw new ConflictException('Kombinasi nama dan wilayah sudah dipakai.');
        }
      }
  
      Object.assign(current, {
        ...dto,
        nama: dto.nama ? dto.nama.trim() : current.nama,
        wilayah: dto.wilayah ? dto.wilayah.trim() : current.wilayah,
        deskripsi:
          dto.deskripsi !== undefined ? dto.deskripsi.trim() : current.deskripsi,
      });
  
      return current;
    }
  
    remove(id: number): { deleted: true; id: number } {
      const index = this.items.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new NotFoundException(`Lokasi dengan id ${id} tidak ditemukan.`);
      }
      this.items.splice(index, 1);
      return { deleted: true, id };
    }
  }
  