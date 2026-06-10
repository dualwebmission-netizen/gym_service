-- ════════════════════════════════════════════════════════
-- IRONFORGE GYM — SUPABASE DATABASE SCHEMA
-- ════════════════════════════════════════════════════════
-- 
-- HOW TO USE:
-- 1. Log in to your Supabase dashboard (https://supabase.com)
-- 2. Select your project
-- 3. Go to SQL Editor
-- 4. Paste this entire file and click "Run"
--
-- This creates all the tables needed for the IronForge website.
-- ════════════════════════════════════════════════════════


-- ═══ TABLE: bookings ═══
-- Stores free session booking requests from the website form

CREATE TABLE IF NOT EXISTS bookings (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT NOT NULL,
  program         TEXT,
  preferred_date  DATE,
  goal            TEXT,
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Index for quick lookups by email and status
CREATE INDEX IF NOT EXISTS idx_bookings_email  ON bookings (email);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_date   ON bookings (preferred_date);


-- ═══ TABLE: contacts ═══
-- General contact form submissions

CREATE TABLE IF NOT EXISTS contacts (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  message     TEXT NOT NULL,
  status      TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);


-- ═══ TABLE: members ═══
-- Registered gym members (for admin use)

CREATE TABLE IF NOT EXISTS members (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  phone           TEXT,
  plan            TEXT CHECK (plan IN ('starter', 'pro', 'elite')),
  start_date      DATE,
  end_date        DATE,
  is_active       BOOLEAN DEFAULT true,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);


-- ═══ TABLE: testimonials ═══
-- Member reviews and feedback

CREATE TABLE IF NOT EXISTS testimonials (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_name TEXT NOT NULL,
  role        TEXT,
  content     TEXT NOT NULL,
  rating      INTEGER CHECK (rating BETWEEN 1 AND 5) DEFAULT 5,
  is_featured BOOLEAN DEFAULT false,
  is_visible  BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);


-- ═══ ROW-LEVEL SECURITY ═══
-- Allow anonymous inserts for bookings and contacts (public form submissions)
-- Admin reads are handled via service role key (not exposed to client)

ALTER TABLE bookings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE members     ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Public can INSERT bookings (from the website form)
CREATE POLICY "Allow public insert bookings"
  ON bookings FOR INSERT
  TO anon
  WITH CHECK (true);

-- Public can INSERT contacts
CREATE POLICY "Allow public insert contacts"
  ON contacts FOR INSERT
  TO anon
  WITH CHECK (true);

-- Public can READ visible testimonials
CREATE POLICY "Allow public read testimonials"
  ON testimonials FOR SELECT
  TO anon
  USING (is_visible = true);


-- ═══ AUTO UPDATE: updated_at TRIGGER ═══
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ════════════════════════════════════════════════════════
-- SAMPLE DATA (optional — remove in production)
-- ════════════════════════════════════════════════════════

INSERT INTO testimonials (member_name, role, content, rating, is_featured, is_visible) VALUES
  ('Karthik Rajan', 'Software Engineer, Chennai', 'IronForge completely changed my life. In 8 months I went from being out of breath climbing stairs to running a 5K.', 5, true, true),
  ('Priya Meenakshi', 'Entrepreneur, Anna Nagar', 'The PRO membership is worth every rupee. Down 26 kg in 7 months!', 5, true, true),
  ('Venkatesh Murali', 'Retired Teacher, T. Nagar', 'As a 55-year-old, the Senior Fitness program is incredible. My joint pain is gone.', 5, false, true);

-- ════════════════════════════════════════════════════════
-- DONE! Your database is ready. 
-- Next step: Update js/supabase-config.js with your API keys.
-- ════════════════════════════════════════════════════════
