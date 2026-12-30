import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';
import { Lokasi } from './entities/lokasi.entity';
export declare class LokasiService {
    private nextId;
    private items;
    create(dto: CreateLokasiDto): Lokasi;
    findAll(): Lokasi[];
    findOne(id: number): Lokasi;
    update(id: number, dto: UpdateLokasiDto): Lokasi;
    remove(id: number): {
        deleted: true;
        id: number;
    };
}
