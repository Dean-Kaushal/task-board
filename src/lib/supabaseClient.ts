import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://rrbckffnlklhnabacnbu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_rOCvKZ1rL0dhVMRy6zugtQ_XZEugkN5';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);