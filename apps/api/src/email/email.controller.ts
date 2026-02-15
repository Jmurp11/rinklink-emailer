import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { EmailService } from './email.service';
import { SendCampaignDto } from './dto/send-campaign.dto';

@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('campaign')
  async sendCampaign(@Body() dto: SendCampaignDto) {
    if (dto.test) {
      return this.emailService.sendTestEmail(dto.subject, dto.body);
    }

    if (!dto.contacts || dto.contacts.length === 0) {
      throw new HttpException('Contacts are required for campaign sends', HttpStatus.BAD_REQUEST);
    }

    return this.emailService.sendCampaign(dto.contacts, dto.subject, dto.body);
  }
}
