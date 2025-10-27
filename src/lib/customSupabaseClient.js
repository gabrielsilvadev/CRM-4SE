import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gkvwzmoibrcfmarscyxw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdrdnd6bW9pYnJjZm1hcnNjeXh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NDk3NzcsImV4cCI6MjA3NDEyNTc3N30.M4sKeh-MLapeyuzScQLJhZB1PfUOSIJwG23q3NgL5Hw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);