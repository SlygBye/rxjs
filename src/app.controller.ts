import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('rxjs')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('repositories')
  getRepositories(@Query('text') text: string) {
    if (!text) {
      return { error: 'Text parameter is required' };
    }
    return this.appService.getRepositories(text);
  }
}