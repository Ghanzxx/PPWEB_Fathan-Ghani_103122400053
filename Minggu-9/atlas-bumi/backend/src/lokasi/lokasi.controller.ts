import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
  } from '@nestjs/common';
  import { CreateLokasiDto } from './dto/create-lokasi.dto';
  import { UpdateLokasiDto } from './dto/update-lokasi.dto';
  import { LokasiService } from './lokasi.service';
  
  @Controller('lokasi')
  export class LokasiController {
    constructor(private readonly lokasiService: LokasiService) {}
  
    @Post()
    create(@Body() dto: CreateLokasiDto) {
      return this.lokasiService.create(dto);
    }
  
    @Get()
    findAll() {
      return this.lokasiService.findAll();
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
  