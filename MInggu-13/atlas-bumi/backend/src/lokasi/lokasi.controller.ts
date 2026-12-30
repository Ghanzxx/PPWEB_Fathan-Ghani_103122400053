import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LokasiService } from './lokasi.service';
import { CreateLokasiDto } from './dto/create-lokasi.dto';
import { UpdateLokasiDto } from './dto/update-lokasi.dto';

@UseGuards(JwtAuthGuard)
@Controller('lokasi')
export class LokasiController {
  constructor(private readonly lokasiService: LokasiService) {}

  @Post()
  create(@Body() dto: CreateLokasiDto) {
    return this.lokasiService.create(dto);
  }

  @Get()
  findAll(
    @Query('kategori') kategori?: string,
    @Query('favorit') favorit?: string,
  ) {
    return this.lokasiService.findAll(kategori, favorit);
  }

  @Get('stats')
  getStats() {
    return this.lokasiService.getStats();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.lokasiService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLokasiDto,
  ) {
    return this.lokasiService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.lokasiService.remove(id);
  }
}
