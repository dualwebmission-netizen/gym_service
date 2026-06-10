/* ════════════════════════════════════════════════════════
   IRONFORGE GYM — SUPABASE CONFIGURATION
   ════════════════════════════════════════════════════════
   
   SETUP INSTRUCTIONS:
   1. Create a free Supabase account at https://supabase.com
   2. Create a new project
   3. Go to Settings → API
   4. Copy your Project URL and anon public key
   5. Replace the values below
   6. Run the SQL in supabase-schema.sql in your Supabase SQL editor

   ════════════════════════════════════════════════════════ */

const SUPABASE_CONFIG = {
  // 🔧 REPLACE THIS with your Supabase Project URL
  // Example: https://xyzabcdefgh.supabase.co
  url: 'https://woixrzybriyyeneblrmd.supabase.co',

  // 🔧 REPLACE THIS with your Supabase anon public key
  // Found in Settings → API → Project API keys → anon public
  anonKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvaXhyenlicml5eWVuZWJscm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MTE0NDgsImV4cCI6MjA5NjM4NzQ0OH0.xutnm4rl_Sqc8-BbB5uLH2-uO3QHdsdFfclD_ZSbGgs',
};

// ═══ DO NOT EDIT BELOW THIS LINE ═══
window.SUPABASE_URL = SUPABASE_CONFIG.url;
window.SUPABASE_KEY = SUPABASE_CONFIG.anonKey;
