import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { DraftLokasiDto } from './dto/draft-lokasi.dto';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Batasi lebih ketat (10 req / 60 detik per IP) untuk mencegah penyalahgunaan kuota AI
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('draft-lokasi')
  draftLokasi(@Body() dto: DraftLokasiDto) {
    return this.aiService.generateDraftLokasi(dto);
  }
}
