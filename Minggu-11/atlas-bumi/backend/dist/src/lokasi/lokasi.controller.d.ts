import { LokasiService } from './lokasi.service';
import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';
export declare class LokasiController {
    private readonly lokasiService;
    constructor(lokasiService: LokasiService);
    create(dto: CreateLokasiDto): Promise<{
        nama: string;
        id: number;
        createdAt: Date;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        updatedAt: Date;
    }>;
    findAll(kategori?: string, favorit?: string): Promise<{
        nama: string;
        id: number;
        createdAt: Date;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        updatedAt: Date;
    }[]>;
    getStats(): Promise<{
        total: number;
        favorit: number;
        pegunungan: number;
    }>;
    findOne(id: number): Promise<{
        nama: string;
        id: number;
        createdAt: Date;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        updatedAt: Date;
    }>;
    update(id: number, dto: UpdateLokasiDto): Promise<{
        nama: string;
        id: number;
        createdAt: Date;
        wilayah: string;
        kategori: string;
        latitude: number;
        longitude: number;
        deskripsi: string;
        isFavorit: boolean;
        updatedAt: Date;
    }>;
    remove(id: number): Promise<{
        deleted: boolean;
        id: number;
    }>;
}
