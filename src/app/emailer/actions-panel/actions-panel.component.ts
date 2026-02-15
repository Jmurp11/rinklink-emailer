import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Tag } from 'primeng/tag';
import { ConfirmationService } from 'primeng/api';
import { Contact } from '../../types/contact.type';

@Component({
  selector: 'app-actions-panel',
  standalone: true,
  imports: [ButtonModule, ConfirmDialog, Tag],
  providers: [ConfirmationService],
  template: `
    <div class="actions-panel">
      <h3 class="actions-panel__title">Actions</h3>

      <div class="actions-panel__info">
        <p-tag
          [value]="selectedContacts().length + ' contacts selected'"
          [severity]="selectedContacts().length > 0 ? 'info' : 'warn'"
        />
      </div>

      <div class="actions-panel__buttons">
        <p-button
          label="Send Test Email"
          icon="pi pi-send"
          severity="secondary"
          [disabled]="!canSend()"
          [loading]="sendingTest()"
          (click)="onSendTest()"
        />

        <p-button
          label="Send Campaign"
          icon="pi pi-megaphone"
          severity="primary"
          [disabled]="!canSendCampaign()"
          [loading]="sendingCampaign()"
          (click)="confirmCampaign($event)"
        />
      </div>

      <p-confirmDialog />
    </div>
  `,
  styles: [
    `
      @use 'mixins/mixins' as *;

      .actions-panel {
        @include flex(flex-start, stretch, column);
        gap: 1rem;
        width: 100%;

        &__title {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--primary-500);
        }

        &__info {
          @include flex(flex-start, center, row);
        }

        &__buttons {
          @include flex(flex-start, stretch, column);
          gap: 0.75rem;

          ::ng-deep .p-button {
            width: 100%;
            justify-content: center;
          }
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionsPanelComponent {
  private confirmationService = inject(ConfirmationService);

  selectedContacts = input<Contact[]>([]);
  subject = input('');
  body = input('');

  sendTest = output<void>();
  sendCampaign = output<void>();

  sendingTest = signal(false);
  sendingCampaign = signal(false);

  canSend(): boolean {
    return !!this.subject() && !!this.body();
  }

  canSendCampaign(): boolean {
    return this.canSend() && this.selectedContacts().length > 0;
  }

  onSendTest(): void {
    this.sendTest.emit();
  }

  confirmCampaign(event: Event): void {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: `Are you sure you want to send this email to ${this.selectedContacts().length} contacts?`,
      header: 'Confirm Campaign',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Send',
      rejectLabel: 'Cancel',
      accept: () => {
        this.sendCampaign.emit();
      },
    });
  }
}
