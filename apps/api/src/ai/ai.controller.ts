import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';
import { GenerateEmailDto } from './dto/generate-email.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate-email')
  async generateEmail(@Body() dto: GenerateEmailDto) {
    return this.aiService.generateEmail(dto.prompt);
  }
}
