import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-email-preview-dialog',
  standalone: true,
  imports: [Dialog, ButtonModule],
  template: `
    <p-dialog
      header="Email Preview"
      [visible]="visible()"
      (visibleChange)="visible.set($event)"
      [modal]="true"
      [style]="{ width: '650px', maxHeight: '80vh' }"
      [draggable]="false"
    >
      <div class="preview">
        <div class="preview__template">
          <div class="preview__brand-header">
            <span class="preview__brand-left">Rink</span
            ><span class="preview__brand-right">Link</span>
          </div>

          <div class="preview__subject">
            <strong>Subject:</strong> {{ subject() }}
          </div>

          <div class="preview__body" [innerHTML]="body()"></div>

          <div class="preview__footer">
            <p>
              Sent via
              <span class="preview__brand-left">Rink</span
              ><span class="preview__brand-right">Link</span>
            </p>
          </div>
        </div>
      </div>

      <ng-template #footer>
        <p-button
          label="Close"
          severity="secondary"
          [text]="true"
          (click)="visible.set(false)"
        />
      </ng-template>
    </p-dialog>
  `,
  styles: [
    `
      @use 'mixins/mixins' as *;

      .preview {
        @include flex(center, center, column);
        padding: 1rem;

        &__template {
          width: 100%;
          border: 1px solid var(--gray-200);
          border-radius: 8px;
          overflow: hidden;
          font-family: 'Space Grotesk', 'Noto Sans', sans-serif;
        }

        &__brand-header {
          background: var(--primary-500);
          color: white;
          padding: 1rem 1.5rem;
          font-size: 1.5rem;
          font-weight: bold;
        }

        &__brand-left {
          color: white;
        }

        &__brand-right {
          color: var(--secondary-500);
        }

        &__subject {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid var(--gray-200);
          font-size: 1rem;
          color: var(--primary-500);
        }

        &__body {
          padding: 1.5rem;
          min-height: 150px;
          line-height: 1.6;
          color: var(--gray-800);
        }

        &__footer {
          background: var(--gray-50);
          padding: 0.75rem 1.5rem;
          text-align: center;
          font-size: 0.8rem;
          color: var(--gray-500);
          border-top: 1px solid var(--gray-200);

          p {
            margin: 0;
          }
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmailPreviewDialogComponent {
  visible = model(false);
  subject = input('');
  body = input('');
}
