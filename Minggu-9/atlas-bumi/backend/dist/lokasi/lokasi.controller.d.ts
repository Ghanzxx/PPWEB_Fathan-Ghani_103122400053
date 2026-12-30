import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';
import { LokasiService } from './lokasi.service';
export declare class LokasiController {
    private readonly lokasiService;
    constructor(lokasiService: LokasiService);
    create(dto: CreateLokasiDto): import("./entities/lokasi.entity").Lokasi;
    findAll(): import("./entities/lokasi.entity").Lokasi[];
    findOne(id: number): import("./entities/lokasi.entity").Lokasi;
    update(id: number, dto: UpdateLokasiDto): import("./entities/lokasi.entity").Lokasi;
    remove(id: number): {
        deleted: true;
        id: number;
    };
}
