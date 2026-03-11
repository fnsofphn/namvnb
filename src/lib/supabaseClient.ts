import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cltaivcchyxciswdggfl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsdGFpdmNjaHl4Y2lzd2RnZ2ZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxMzg2MDcsImV4cCI6MjA4ODcxNDYwN30.8ChyLgB_1Pj01HA9p4RAYcw2easzt6Kf4sNwEaeNHLk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
