import { PrismaService } from '../prisma/prisma.service';
import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';
export declare class LokasiService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateLokasiDto): Promise<{
        nama: string;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(kategori?: string, favorit?: string): Promise<{
        nama: string;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getStats(): Promise<{
        total: number;
        favorit: number;
        pegunungan: number;
    }>;
    findOne(id: number): Promise<{
        nama: string;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: number, dto: UpdateLokasiDto): Promise<{
        nama: string;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: number): Promise<{
        deleted: boolean;
        id: number;
    }>;
}
