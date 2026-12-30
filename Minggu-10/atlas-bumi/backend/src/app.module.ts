import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { LokasiModule } from './lokasi/lokasi.module';

@Module({
  imports: [PrismaModule, LokasiModule],
})
export class AppModule {}
