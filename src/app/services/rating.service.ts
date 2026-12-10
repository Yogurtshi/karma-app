import { inject, Service } from '@angular/core';

import { type Rating } from '../models/rating.model';

import { SupabaseService } from './supabase.service';

@Service()
export class RatingService {
  private readonly supabase = inject(SupabaseService).client;

  async getMyRating(from: string, to: string): Promise<Rating | null> {
    const { data, error } = await this.supabase
      .from('ratings')
      .select('*')
      .eq('from_profile_id', from)
      .eq('to_profile_id', to)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async create(from: string, to: string, value: Rating['value']): Promise<Rating> {
    const { data, error } = await this.supabase
      .from('ratings')
      .insert({ from_profile_id: from, to_profile_id: to, value })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id: string, value: Rating['value']): Promise<Rating> {
    const { data, error } = await this.supabase.from('ratings').update({ value }).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from('ratings').delete().eq('id', id);
    if (error) throw error;
  }

  /** How many +1 and -1 this profile has given (profile page stats). */
  async countGiven(from: string): Promise<{ plus: number; minus: number }> {
    const { data, error } = await this.supabase.from('ratings').select('value').eq('from_profile_id', from);
    if (error) throw error;
    return { plus: data.filter((r) => r.value === 1).length, minus: data.filter((r) => r.value === -1).length };
  }

  async vote(from: string, to: string, value: Rating['value']): Promise<Rating | null> {
    const existing = await this.getMyRating(from, to);

    if (!existing) {
      const created = await this.create(from, to, value);
      return created;
    }

    if (existing.value === value) {
      await this.remove(existing.id);
      return null;
    }

    const updated = await this.update(existing.id, value);
    return updated;
  }
}
