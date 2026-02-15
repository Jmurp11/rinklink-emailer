import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { APP_CONFIG } from '@hockey-team-scheduler/shared-data-access';

export interface GeneratedEmail {
  subject: string;
  body: string;
}

export interface AiEmailProvider {
  generateEmail(prompt: string): Promise<GeneratedEmail>;
}

class DefaultAiEmailProvider implements AiEmailProvider {
  constructor(
    private http: HttpClient,
    private apiUrl: string
  ) {}

  async generateEmail(prompt: string): Promise<GeneratedEmail> {
    return firstValueFrom(
      this.http.post<GeneratedEmail>(
        `${this.apiUrl}/ai/generate-email`,
        { prompt }
      )
    );
  }
}

@Injectable({ providedIn: 'root' })
export class AiEmailService {
  private http = inject(HttpClient);
  private config = inject(APP_CONFIG);
  private provider: AiEmailProvider | null = null;

  private getProvider(): AiEmailProvider {
    if (!this.provider) {
      this.provider = new DefaultAiEmailProvider(this.http, this.config.apiUrl);
    }
    return this.provider;
  }

  setProvider(provider: AiEmailProvider): void {
    this.provider = provider;
  }

  generateEmail(prompt: string): Promise<GeneratedEmail> {
    return this.getProvider().generateEmail(prompt);
  }
}
