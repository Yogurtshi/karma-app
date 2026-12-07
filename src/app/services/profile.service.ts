import { inject, Service } from '@angular/core';

import { type Profile, type ProfileKarma } from '../models/profile.model';

import { SupabaseService } from './supabase.service';

export type ProfileInput = Pick<Profile, 'name' | 'warn_radius_m'>;

@Service()
export class ProfileService {
  private readonly supabase = inject(SupabaseService).client;

  async getAllWithKarma(): Promise<ProfileKarma[]> {
    const { data, error } = await this.supabase.from('profile_karma').select('*').order('karma', { ascending: false });
    if (error) throw error;
    return data;
  }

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

  async delete(id: string): Promise<void> {
    const { error } = await this.supabase.from('profiles').delete().eq('id', id);
    if (error) throw error;
  }
}
