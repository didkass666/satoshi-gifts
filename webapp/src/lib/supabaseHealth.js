
import { supabase } from './supabase';

export async function checkSupabaseConnection() {
  const { error } = await supabase
    .from('profiles')
    .select('telegram_id')
    .limit(1);

  if (error) {
    console.error('Supabase connection error:', error);
    return false;
  }

  console.log('Supabase connected successfully!');
  return true;
}
