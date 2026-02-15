import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Toast } from 'primeng/toast';
import { ProgressSpinner } from 'primeng/progressspinner';
import { MessageService } from 'primeng/api';
import { ContactTableComponent } from './contact-table/contact-table.component';
import { EmailBuilderComponent } from './email-builder/email-builder.component';
import { ActionsPanelComponent } from './actions-panel/actions-panel.component';
import { EmailPreviewDialogComponent } from './email-preview-dialog/email-preview-dialog.component';
import { ContactsService } from '../services/contacts.service';
import { EmailCampaignService } from '../services/email-campaign.service';
import { Contact } from '../types/contact.type';

@Component({
  selector: 'app-emailer',
  standalone: true,
  imports: [
    Toast,
    ProgressSpinner,
    ContactTableComponent,
    EmailBuilderComponent,
    ActionsPanelComponent,
    EmailPreviewDialogComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="emailer">
      <div class="emailer__header">
        <h1 class="emailer__title">
          <span class="emailer__title-left">Rink</span
          ><span class="emailer__title-right">Link</span>
          <span class="emailer__title-sub">Emailer</span>
        </h1>
      </div>

      @if (loading()) {
        <div class="loading-spinner">
          <p-progressSpinner />
        </div>
      } @else {
        <div class="emailer__content">
          <div class="emailer__section emailer__section--contacts">
            <app-contact-table
              [contacts]="contacts()"
              [(selectedContacts)]="selectedContacts"
            />
          </div>

          <div class="emailer__section emailer__section--builder">
            <app-email-builder
              [(subject)]="subject"
              [(body)]="body"
              (previewRequested)="showPreview()"
            />
          </div>

          <div class="emailer__section emailer__section--actions">
            <app-actions-panel
              [selectedContacts]="selectedContacts()"
              [subject]="subject()"
              [body]="body()"
              (sendTest)="onSendTest()"
              (sendCampaign)="onSendCampaign()"
            />
          </div>
        </div>
      }

      <app-email-preview-dialog
        [(visible)]="previewVisible"
        [subject]="subject()"
        [body]="body()"
      />

      <p-toast position="top-right" />
    </div>
  `,
  styles: [
    `
      @use 'mixins/mixins' as *;

      .emailer {
        @include flex(flex-start, stretch, column);
        height: 100%;
        width: 100%;
        padding: 1.5rem;
        font-family: 'Space Grotesk', 'Noto Sans', sans-serif;
        box-sizing: border-box;

        &__header {
          @include flex(flex-start, center, row);
          margin-bottom: 1.5rem;
        }

        &__title {
          margin: 0;
          font-size: 1.75rem;
          font-weight: 700;
        }

        &__title-left {
          color: var(--primary-500);
        }

        &__title-right {
          color: var(--secondary-500);
        }

        &__title-sub {
          color: var(--gray-500);
          font-weight: 400;
          margin-left: 0.5rem;
          font-size: 1.25rem;
        }

        &__content {
          display: grid;
          grid-template-columns: 1fr 1fr 280px;
          gap: 1.5rem;
          flex: 1;
          min-height: 0;
        }

        &__section {
          background: white;
          border: 1px solid var(--gray-200);
          border-radius: 8px;
          padding: 1.25rem;
          overflow-y: auto;

          &--contacts {
            min-height: 400px;
          }

          &--builder {
            min-height: 400px;
          }

          &--actions {
            align-self: flex-start;
          }
        }
      }

      @media (max-width: 1200px) {
        .emailer__content {
          grid-template-columns: 1fr 1fr;
        }

        .emailer__section--actions {
          grid-column: span 2;
        }
      }

      @media (max-width: 768px) {
        .emailer__content {
          grid-template-columns: 1fr;
        }

        .emailer__section--actions {
          grid-column: span 1;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmailerComponent implements OnInit {
  private contactsService = inject(ContactsService);
  private emailCampaignService = inject(EmailCampaignService);
  private messageService = inject(MessageService);

  contacts = signal<Contact[]>([]);
  selectedContacts = signal<Contact[]>([]);
  subject = signal('');
  body = signal('');
  loading = signal(true);
  previewVisible = signal(false);

  ngOnInit(): void {
    this.loadContacts();
  }

  showPreview(): void {
    this.previewVisible.set(true);
  }

  async onSendTest(): Promise<void> {
    try {
      await firstValueFrom(
        this.emailCampaignService.sendTestEmail(this.subject(), this.body()),
      );
      this.messageService.add({
        severity: 'success',
        summary: 'Test Email Sent',
        detail: 'A test email has been sent to the configured test address.',
      });
    } catch {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to send test email. Please try again.',
      });
    }
  }

  async onSendCampaign(): Promise<void> {
    try {
      await firstValueFrom(
        this.emailCampaignService.sendCampaign(
          this.selectedContacts(),
          this.subject(),
          this.body(),
        ),
      );
      this.messageService.add({
        severity: 'success',
        summary: 'Campaign Sent',
        detail: `Email successfully sent to ${this.selectedContacts().length} contacts.`,
      });
    } catch {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to send campaign. Please try again.',
      });
    }
  }

  private async loadContacts(): Promise<void> {
    try {
      const contacts = await this.contactsService.getContacts();
      this.contacts.set(contacts);
    } catch (err) {
      console.error('Failed to load contacts:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to load contacts.',
      });
    } finally {
      this.loading.set(false);
    }
  }
}
