import { Service } from '@angular/core';
import { createClient } from '@supabase/supabase-js';

import { environment } from '../../environments/environment';

// One Supabase client for the whole app. Other services inject this; pages never use it directly.
@Service()
export class SupabaseService {
  readonly client = createClient(environment.supabase.url, environment.supabase.publishableKey);
}
