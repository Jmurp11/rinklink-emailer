import { inject, Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { APP_CONFIG } from './app-config.token';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private config = inject(APP_CONFIG);
  private client: SupabaseClient | null = null;
  private initializing = false;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.initializeClient();
  }

  private initializeClient(): Promise<void> {
    if (this.client) {
      return Promise.resolve();
    }

    if (this.initializing && this.initPromise) {
      return this.initPromise;
    }

    this.initializing = true;
    this.initPromise = new Promise<void>(async (resolve) => {
      try {
        if (this.config.supabaseUrl && this.config.supabaseAnonKey) {
          const storageKey = this.config.appName || 'supabase.auth.token';

          this.client = createClient(
            this.config.supabaseUrl,
            this.config.supabaseAnonKey,
            {
              auth: {
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: true,
                flowType: 'pkce',
                storageKey: storageKey,
                storage: window.localStorage,
              },
            }
          );
        }
      } catch (error) {
        console.error('Failed to initialize Supabase client:', error);
      } finally {
        this.initializing = false;
        resolve();
      }
    });

    return this.initPromise;
  }

  getSupabaseClient(): SupabaseClient | undefined {
    return this.client ?? undefined;
  }
}
