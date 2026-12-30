import { Module } from '@nestjs/common';
import { LokasiModule } from './lokasi/lokasi.module';

@Module({
  imports: [LokasiModule],
})
export class AppModule {}
