import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { APP_CONFIG } from '@hockey-team-scheduler/shared-data-access';
import { Contact } from '../types/contact.type';

export interface CampaignResponse {
  success: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class EmailCampaignService {
  private http = inject(HttpClient);
  private config = inject(APP_CONFIG);

  sendCampaign(contacts: Contact[], subject: string, body: string) {
    return this.http.post<CampaignResponse>(
      `${this.config.apiUrl}/email/campaign`,
      { contacts, subject, body }
    );
  }

  sendTestEmail(subject: string, body: string) {
    return this.http.post<CampaignResponse>(
      `${this.config.apiUrl}/email/campaign`,
      { test: true, subject, body }
    );
  }
}
