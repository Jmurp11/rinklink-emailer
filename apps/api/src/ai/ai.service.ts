import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface GeneratedEmail {
  subject: string;
  body: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private client: Anthropic;

  constructor(private readonly config: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.config.get('ANTHROPIC_API_KEY'),
    });
  }

  async generateEmail(prompt: string): Promise<GeneratedEmail> {
    try {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 2048,
        system: `You are a professional email copywriter for RinkLink, a hockey rink management platform.
Generate a professional email based on the user's prompt.

You MUST respond with valid JSON only, no other text. The JSON must have this exact structure:
{
  "subject": "The email subject line",
  "body": "<p>HTML formatted email body content</p>"
}

Guidelines:
- Write clear, professional, and engaging email content
- Use HTML formatting (<p>, <strong>, <em>, <ul>, <li>) for the body
- Keep subject lines concise (under 60 characters)
- Support template variables: {{first_name}}, {{last_name}}, {{organization}}, {{name}}
- Do not include greetings like "Dear" - the template handles that
- Focus on the core message content`,
        messages: [{ role: 'user', content: prompt }],
      });

      const textContent = response.content
        .filter((block) => block.type === 'text')
        .map((block) => (block as Anthropic.TextBlock).text)
        .join('');

      const parsed = JSON.parse(textContent);

      return {
        subject: parsed.subject,
        body: parsed.body,
      };
    } catch (error) {
      this.logger.error('Failed to generate email', error);

      if (error instanceof SyntaxError) {
        throw new Error('Failed to parse AI response as valid email format');
      }

      throw error;
    }
  }
}
