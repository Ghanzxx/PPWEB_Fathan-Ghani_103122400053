import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';
import { LokasiService } from './lokasi.service';
export declare class LokasiController {
    private readonly lokasiService;
    constructor(lokasiService: LokasiService);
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
    findAll(): Promise<{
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
