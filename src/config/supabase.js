const { createClient } = require('@supabase/supabase-js');
const config = require('./index');

// Create Supabase admin client with service role key (bypasses RLS)
const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Create Supabase client with anon key (respects RLS)
const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey
);

module.exports = {
  supabaseAdmin,
  supabase,
};

