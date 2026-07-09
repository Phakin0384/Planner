/**
 * Supabase Client Configuration
 * Initializes and exports the Supabase client for use across the app
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://esojxuvvsnvuvyzupqdf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzb2p4dXZ2c252dXZ5enVwcWRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1OTg0MzIsImV4cCI6MjA5OTE3NDQzMn0.dlYy9wfd6JZVVpxWuEcRpFzOJlcuHJFWcSrpej7lcSc';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
