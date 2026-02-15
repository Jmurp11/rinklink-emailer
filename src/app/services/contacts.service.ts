import { inject, Injectable } from '@angular/core';
import { SupabaseService } from '@hockey-team-scheduler/shared-data-access';
import { Contact } from '../types/contact.type';

@Injectable({ providedIn: 'root' })
export class ContactsService {
  private supabase = inject(SupabaseService);

  async getContacts(): Promise<Contact[]> {
    const client = this.supabase.getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from('contacts')
      .select('*')
      .order('last_name', { ascending: true });

    if (error) {
      console.error('Error fetching contacts:', error);
      return [];
    }

    return data as Contact[];
  }

  async searchContacts(query: string): Promise<Contact[]> {
    const client = this.supabase.getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from('contacts')
      .select('*')
      .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%,organization.ilike.%${query}%`)
      .order('last_name', { ascending: true });

    if (error) {
      console.error('Error searching contacts:', error);
      return [];
    }

    return data as Contact[];
  }
}
