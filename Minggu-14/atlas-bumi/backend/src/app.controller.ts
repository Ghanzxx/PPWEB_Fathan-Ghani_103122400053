import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'Atlas Bumi Backend API (Minggu 14)',
      timestamp: new Date().toISOString(),
    };
  }
}
