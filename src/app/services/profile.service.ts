import { inject, Service } from '@angular/core';

import { Profile, ProfileKarma } from '../models/profile.model';
import { SupabaseService } from './supabase.service';

/** The fields a user can fill in on the profile form. */
export type ProfileInput = Pick<Profile, 'name' | 'warn_radius_m'>;

// CRUD for `profiles`. Every method throws the Supabase error so the page can show a message.
@Service()
export class ProfileService {
  private readonly supabase = inject(SupabaseService).client;

  /** All profiles with their Karma (view), highest Karma first. */
  async getAllWithKarma(): Promise<ProfileKarma[]> {
    const { data, error } = await this.supabase
      .from('profile_karma')
      .select('*')
      .order('karma', { ascending: false });
    if (error) throw error;
    return data;
  }

  /** One profile, or `null` if the id does not exist (e.g. it was deleted). */
  async getById(id: string): Promise<Profile | null> {
    const { data, error } = await this.supabase.from('profiles').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  }

  async create(input: ProfileInput): Promise<Profile> {
    const { data, error } = await this.supabase.from('profiles').insert(input).select().single();
    if (error) throw error;
    return data;
  }

  async update(id: string, input: ProfileInput): Promise<Profile> {
    const { data, error } = await this.supabase.from('profiles').update(input).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  /** Also deletes the profile's location and ratings (on delete cascade). */
  async delete(id: string): Promise<void> {
    const { error } = await this.supabase.from('profiles').delete().eq('id', id);
    if (error) throw error;
  }
}
