import {
  ChangeDetectionStrategy,
  Component,
  computed,
  model,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Table } from 'primeng/table';
import { InputText } from 'primeng/inputtext';
import { Checkbox } from 'primeng/checkbox';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Tag } from 'primeng/tag';
import { Contact } from '../../types/contact.type';

@Component({
  selector: 'app-contact-table',
  standalone: true,
  imports: [
    FormsModule,
    Table,
    InputText,
    Checkbox,
    IconField,
    InputIcon,
    Tag,
  ],
  template: `
    <div class="contact-table">
      <div class="contact-table__header">
        <h3 class="contact-table__title">Contacts</h3>
        <p-iconfield>
          <p-inputicon styleClass="pi pi-search" />
          <input
            pInputText
            type="text"
            placeholder="Search contacts..."
            [ngModel]="filterValue()"
            (ngModelChange)="onFilterChange($event)"
          />
        </p-iconfield>
      </div>

      <p-table
        [value]="filteredContacts()"
        [paginator]="true"
        [rows]="10"
        [rowsPerPageOptions]="[5, 10, 25]"
        [scrollable]="true"
        scrollHeight="400px"
        styleClass="p-datatable-sm"
      >
        <ng-template #header>
          <tr>
            <th style="width: 3rem">
              <p-checkbox
                [binary]="true"
                [ngModel]="allSelected()"
                (ngModelChange)="toggleSelectAll($event)"
              />
            </th>
            <th pSortableColumn="first_name">First Name</th>
            <th pSortableColumn="last_name">Last Name</th>
            <th pSortableColumn="email">Email</th>
            <th pSortableColumn="organization">Organization</th>
            <th pSortableColumn="role">Role</th>
          </tr>
        </ng-template>
        <ng-template #body let-contact>
          <tr>
            <td>
              <p-checkbox
                [binary]="true"
                [ngModel]="isSelected(contact)"
                (ngModelChange)="toggleContact(contact)"
              />
            </td>
            <td>{{ contact.first_name }}</td>
            <td>{{ contact.last_name }}</td>
            <td>{{ contact.email }}</td>
            <td>{{ contact.organization }}</td>
            <td>
              @if (contact.role) {
                <p-tag [value]="contact.role" severity="info" />
              }
            </td>
          </tr>
        </ng-template>
        <ng-template #emptymessage>
          <tr>
            <td colspan="6" class="contact-table__empty">
              No contacts found.
            </td>
          </tr>
        </ng-template>
      </p-table>

      <div class="contact-table__footer">
        <span class="contact-table__count">
          {{ selectedContacts().length }} of {{ filteredContacts().length }}
          selected
        </span>
      </div>
    </div>
  `,
  styles: [
    `
      @use 'mixins/mixins' as *;

      .contact-table {
        @include flex(flex-start, stretch, column);
        gap: 0.75rem;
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

        &__footer {
          @include flex(flex-end, center, row);
        }

        &__count {
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        &__empty {
          text-align: center;
          padding: 2rem;
          color: var(--gray-400);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactTableComponent {
  contacts = model<Contact[]>([]);
  selectedContacts = model<Contact[]>([]);

  filterValue = signal('');

  filteredContacts = computed(() => {
    const filter = this.filterValue().toLowerCase();
    if (!filter) return this.contacts();
    return this.contacts().filter(
      (c) =>
        c.first_name.toLowerCase().includes(filter) ||
        c.last_name.toLowerCase().includes(filter) ||
        c.email.toLowerCase().includes(filter) ||
        c.organization.toLowerCase().includes(filter) ||
        c.role.toLowerCase().includes(filter),
    );
  });

  allSelected = computed(() => {
    const filtered = this.filteredContacts();
    return (
      filtered.length > 0 &&
      filtered.every((c) =>
        this.selectedContacts().some((s) => s.id === c.id),
      )
    );
  });

  isSelected(contact: Contact): boolean {
    return this.selectedContacts().some((s) => s.id === contact.id);
  }

  toggleContact(contact: Contact): void {
    const current = this.selectedContacts();
    if (this.isSelected(contact)) {
      this.selectedContacts.set(current.filter((s) => s.id !== contact.id));
    } else {
      this.selectedContacts.set([...current, contact]);
    }
  }

  toggleSelectAll(selected: boolean): void {
    if (selected) {
      const current = this.selectedContacts();
      const filtered = this.filteredContacts();
      const newSelections = filtered.filter(
        (c) => !current.some((s) => s.id === c.id),
      );
      this.selectedContacts.set([...current, ...newSelections]);
    } else {
      const filteredIds = new Set(this.filteredContacts().map((c) => c.id));
      this.selectedContacts.set(
        this.selectedContacts().filter((s) => !filteredIds.has(s.id)),
      );
    }
  }

  onFilterChange(value: string): void {
    this.filterValue.set(value);
  }
}
