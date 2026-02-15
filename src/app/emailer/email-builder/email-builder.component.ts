import {
  ChangeDetectionStrategy,
  Component,
  inject,
  model,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Editor } from 'primeng/editor';
import { Textarea } from 'primeng/textarea';
import { SelectButton } from 'primeng/selectbutton';
import { FloatLabel } from 'primeng/floatlabel';
import { ProgressSpinner } from 'primeng/progressspinner';
import { AiEmailService } from '../../services/ai-email.service';

@Component({
  selector: 'app-email-builder',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    InputText,
    Editor,
    Textarea,
    SelectButton,
    FloatLabel,
    ProgressSpinner,
  ],
  template: `
    <div class="email-builder">
      <div class="email-builder__header">
        <h3 class="email-builder__title">Compose Email</h3>
        <p-selectButton
          [options]="modeOptions"
          [ngModel]="mode()"
          (ngModelChange)="mode.set($event)"
          optionLabel="label"
          optionValue="value"
        />
      </div>

      <div class="email-builder__form">
        <p-floatlabel>
          <input
            pInputText
            id="subject"
            [ngModel]="subject()"
            (ngModelChange)="subject.set($event)"
            class="email-builder__subject-input"
          />
          <label for="subject">Subject</label>
        </p-floatlabel>

        @if (mode() === 'manual') {
          <p-editor
            [ngModel]="body()"
            (ngModelChange)="body.set($event)"
            [style]="{ height: '250px' }"
          />
          <div class="email-builder__variables">
            <span class="email-builder__variables-label">
              Template variables:
            </span>
            <code>&#123;&#123;first_name&#125;&#125;</code>
            <code>&#123;&#123;last_name&#125;&#125;</code>
            <code>&#123;&#123;organization&#125;&#125;</code>
            <code>&#123;&#123;email&#125;&#125;</code>
          </div>
        } @else {
          <p-floatlabel>
            <textarea
              pTextarea
              id="aiPrompt"
              [ngModel]="aiPrompt()"
              (ngModelChange)="aiPrompt.set($event)"
              rows="5"
              class="email-builder__ai-textarea"
            ></textarea>
            <label for="aiPrompt">Describe the email you want to send...</label>
          </p-floatlabel>

          <p-button
            label="Generate Email"
            icon="pi pi-sparkles"
            [loading]="generating()"
            [disabled]="!aiPrompt()"
            (click)="generateEmail()"
          />

          @if (generating()) {
            <div class="email-builder__generating">
              <p-progressSpinner
                [style]="{ width: '30px', height: '30px' }"
                strokeWidth="4"
              />
              <span>Generating email...</span>
            </div>
          }

          @if (body()) {
            <div class="email-builder__preview-section">
              <h4>Generated Email</h4>
              <p-editor
                [ngModel]="body()"
                (ngModelChange)="body.set($event)"
                [style]="{ height: '250px' }"
              />
            </div>
          }
        }
      </div>

      <div class="email-builder__actions">
        <p-button
          label="Preview Email"
          icon="pi pi-eye"
          severity="secondary"
          [outlined]="true"
          [disabled]="!subject() || !body()"
          (click)="previewRequested.emit()"
        />
      </div>
    </div>
  `,
  styles: [
    `
      @use 'mixins/mixins' as *;

      .email-builder {
        @include flex(flex-start, stretch, column);
        gap: 1rem;
        width: 100%;

        &__header {
          @include flex(space-between, center, row);
          gap: 1rem;
        }

        &__title {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--primary-500);
        }

        &__form {
          @include flex(flex-start, stretch, column);
          gap: 1.25rem;
        }

        &__subject-input {
          width: 100%;
        }

        &__ai-textarea {
          width: 100%;
        }

        &__variables {
          @include flex(flex-start, center, row);
          gap: 0.5rem;
          flex-wrap: wrap;
          font-size: 0.8rem;
          color: var(--gray-500);

          code {
            background: var(--gray-100);
            padding: 0.15rem 0.4rem;
            border-radius: 4px;
            font-size: 0.75rem;
          }
        }

        &__variables-label {
          font-weight: 500;
        }

        &__generating {
          @include flex(flex-start, center, row);
          gap: 0.5rem;
          color: var(--gray-500);
          font-size: 0.875rem;
        }

        &__preview-section {
          @include flex(flex-start, stretch, column);
          gap: 0.5rem;

          h4 {
            margin: 0;
            color: var(--primary-500);
          }
        }

        &__actions {
          @include flex(flex-end, center, row);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmailBuilderComponent {
  private aiEmailService = inject(AiEmailService);

  subject = model('');
  body = model('');
  mode = signal<'manual' | 'ai'>('manual');
  aiPrompt = signal('');
  generating = signal(false);

  previewRequested = output<void>();

  modeOptions = [
    { label: 'Manual', value: 'manual' },
    { label: 'AI Assist', value: 'ai' },
  ];

  async generateEmail(): Promise<void> {
    if (!this.aiPrompt()) return;

    this.generating.set(true);
    try {
      const result = await this.aiEmailService.generateEmail(this.aiPrompt());
      if (result.subject) this.subject.set(result.subject);
      if (result.body) this.body.set(result.body);
    } catch (err) {
      console.error('Failed to generate email:', err);
    } finally {
      this.generating.set(false);
    }
  }
}
