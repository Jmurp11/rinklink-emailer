import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { ContactDto } from './dto/send-campaign.dto';
import { buildEmailHtml } from './email.template';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;
  private readonly emailFrom: string;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: this.configService.get<string>('SMTP_SECURE') === 'true',
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });

    this.emailFrom = this.configService.get<string>(
      'EMAIL_FROM',
      'noreply@rinklink.com',
    );
  }

  async sendCampaign(
    contacts: ContactDto[],
    subject: string,
    body: string,
  ): Promise<{ success: boolean; message: string }> {
    let sent = 0;
    let failed = 0;

    for (const contact of contacts) {
      try {
        const renderedBody = this.renderTemplate(body, contact);
        const html = this.wrapInTemplate(subject, renderedBody);

        await this.transporter.sendMail({
          from: this.emailFrom,
          to: contact.email,
          subject: this.renderTemplate(subject, contact),
          html,
        });

        sent++;
        this.logger.log(`Email sent to ${contact.email}`);
      } catch (error) {
        failed++;
        this.logger.error(
          `Failed to send email to ${contact.email}`,
          error instanceof Error ? error.message : error,
        );
      }

      // 1s delay between sends to avoid rate limiting
      if (contacts.indexOf(contact) < contacts.length - 1) {
        await this.delay(1000);
      }
    }

    return {
      success: failed === 0,
      message: `Campaign complete: ${sent} sent, ${failed} failed out of ${contacts.length} contacts`,
    };
  }

  async sendTestEmail(
    subject: string,
    body: string,
  ): Promise<{ success: boolean; message: string }> {
    const testEmail = this.configService.get<string>('TEST_EMAIL');
    if (!testEmail) {
      return { success: false, message: 'TEST_EMAIL not configured' };
    }

    const testContact: ContactDto = {
      id: 'test',
      first_name: 'Test',
      last_name: 'User',
      email: testEmail,
      organization: 'Test Organization',
      role: 'Tester',
    };

    try {
      const renderedBody = this.renderTemplate(body, testContact);
      const html = this.wrapInTemplate(subject, renderedBody);

      await this.transporter.sendMail({
        from: this.emailFrom,
        to: testEmail,
        subject: this.renderTemplate(subject, testContact),
        html,
      });

      this.logger.log(`Test email sent to ${testEmail}`);
      return { success: true, message: `Test email sent to ${testEmail}` };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to send test email`, errorMessage);
      return { success: false, message: `Failed to send test email: ${errorMessage}` };
    }
  }

  private renderTemplate(template: string, contact: ContactDto): string {
    return template
      .replace(/\{\{first_name\}\}/g, contact.first_name || '')
      .replace(/\{\{last_name\}\}/g, contact.last_name || '')
      .replace(/\{\{name\}\}/g, `${contact.first_name} ${contact.last_name}`.trim() || 'there')
      .replace(/\{\{organization\}\}/g, contact.organization || '')
      .replace(/\{\{email\}\}/g, contact.email || '');
  }

  private wrapInTemplate(subject: string, renderedBody: string): string {
    return buildEmailHtml(subject, renderedBody);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
