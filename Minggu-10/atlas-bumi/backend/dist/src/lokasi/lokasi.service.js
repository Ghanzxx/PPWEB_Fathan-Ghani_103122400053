"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LokasiService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let LokasiService = class LokasiService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const nama = dto.nama.trim();
        const wilayah = dto.wilayah.trim();
        const exists = await this.prisma.lokasi.findFirst({
            where: {
                nama: { equals: nama, mode: 'insensitive' },
                wilayah: { equals: wilayah, mode: 'insensitive' },
            },
        });
        if (exists) {
            throw new common_1.ConflictException(`Lokasi "${nama}" di wilayah "${wilayah}" sudah terdaftar.`);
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
        }
        catch (err) {
            if (err instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                err.code === 'P2002') {
                throw new common_1.ConflictException('Kombinasi nama dan wilayah sudah dipakai.');
            }
            throw err;
        }
    }
    async findAll(kategori, favorit) {
        const where = {};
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
    async findOne(id) {
        const item = await this.prisma.lokasi.findUnique({ where: { id } });
        if (!item) {
            throw new common_1.NotFoundException(`Lokasi dengan id ${id} tidak ditemukan.`);
        }
        return item;
    }
    async update(id, dto) {
        await this.findOne(id);
        const data = {};
        if (dto.nama !== undefined)
            data.nama = dto.nama.trim();
        if (dto.wilayah !== undefined)
            data.wilayah = dto.wilayah.trim();
        if (dto.kategori !== undefined)
            data.kategori = dto.kategori;
        if (dto.latitude !== undefined)
            data.latitude = dto.latitude;
        if (dto.longitude !== undefined)
            data.longitude = dto.longitude;
        if (dto.deskripsi !== undefined)
            data.deskripsi = dto.deskripsi.trim();
        if (dto.isFavorit !== undefined)
            data.isFavorit = dto.isFavorit;
        try {
            return await this.prisma.lokasi.update({
                where: { id },
                data,
            });
        }
        catch (err) {
            if (err instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                err.code === 'P2002') {
                throw new common_1.ConflictException('Kombinasi nama dan wilayah sudah dipakai.');
            }
            throw err;
        }
    }
    async remove(id) {
        try {
            await this.prisma.lokasi.delete({ where: { id } });
            return { deleted: true, id };
        }
        catch (err) {
            if (err instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                err.code === 'P2025') {
                throw new common_1.NotFoundException(`Lokasi dengan id ${id} tidak ditemukan.`);
            }
            throw err;
        }
    }
};
exports.LokasiService = LokasiService;
exports.LokasiService = LokasiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LokasiService);
//# sourceMappingURL=lokasi.service.js.map