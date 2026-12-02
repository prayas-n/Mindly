-- ============================================================================
-- MINDLY: Complete PostgreSQL Schema, RLS Policies, Functions & Storage
-- Run this script in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1.1 Profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'User',
  age INTEGER CHECK (age IS NULL OR (age >= 1 AND age <= 120)),
  role TEXT NOT NULL CHECK (role IN ('senior', 'family')) DEFAULT 'senior',
  preferred_language TEXT NOT NULL DEFAULT 'English',
  invitation_code TEXT UNIQUE,
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  streak INTEGER NOT NULL DEFAULT 0 CHECK (streak >= 0),
  last_streak_date DATE,
  profile_info JSONB NOT NULL DEFAULT '{
    "condition": "Early-stage Dementia",
    "address": "Demo Address (Update in Profile)",
    "phone": "",
    "daily_habits": { "water": 0, "maxWater": 5, "sunlight": false }
  }'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 Family Links (Senior <-> Family Member)
CREATE TABLE IF NOT EXISTS public.family_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  family_member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  connection_status TEXT NOT NULL CHECK (connection_status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
  invitation_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (senior_id, family_member_id)
);

-- 1.3 Daily Tasks
CREATE TABLE IF NOT EXISTS public.daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_name TEXT NOT NULL,
  description TEXT DEFAULT '',
  time TEXT NOT NULL DEFAULT '9:00 AM',
  routine_category TEXT NOT NULL CHECK (routine_category IN ('Morning', 'Afternoon', 'Evening', 'Night')),
  icon TEXT NOT NULL DEFAULT 'wb_sunny',
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.4 Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.daily_tasks(id) ON DELETE SET NULL,
  task_name TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.5 Game Progress
CREATE TABLE IF NOT EXISTS public.game_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_id INTEGER NOT NULL CHECK (level_id >= 1 AND level_id <= 20),
  game_type TEXT NOT NULL CHECK (game_type IN ('memory-match', 'family-recall', 'word-puzzle', 'honeycomb')),
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  accuracy NUMERIC(5,2) NOT NULL DEFAULT 100.00 CHECK (accuracy >= 0 AND accuracy <= 100),
  attempts INTEGER NOT NULL DEFAULT 1 CHECK (attempts >= 1),
  completion_time_seconds INTEGER NOT NULL DEFAULT 0 CHECK (completion_time_seconds >= 0),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (senior_id, level_id)
);

-- 1.6 Memories (Metadata for private Storage bucket)
CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  uploader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'video')),
  mime_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  album TEXT DEFAULT 'Family Album',
  upload_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.7 Encouragements
CREATE TABLE IF NOT EXISTS public.encouragements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  family_member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.8 Emergency Contacts
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  senior_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  relationship TEXT NOT NULL DEFAULT '',
  phone_number TEXT NOT NULL,
  contact_type TEXT NOT NULL CHECK (contact_type IN ('family', 'police', 'hospital', 'other')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_invitation_code ON public.profiles(invitation_code);
CREATE INDEX IF NOT EXISTS idx_family_links_senior ON public.family_links(senior_id, connection_status);
CREATE INDEX IF NOT EXISTS idx_family_links_family ON public.family_links(family_member_id, connection_status);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_senior ON public.daily_tasks(senior_id, routine_category);
CREATE INDEX IF NOT EXISTS idx_activity_logs_senior ON public.activity_logs(senior_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_progress_senior ON public.game_progress(senior_id, level_id);
CREATE INDEX IF NOT EXISTS idx_memories_senior ON public.memories(senior_id, upload_date DESC);
CREATE INDEX IF NOT EXISTS idx_encouragements_senior ON public.encouragements(senior_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_senior ON public.emergency_contacts(senior_id);

-- ============================================================================
-- 3. HELPER FUNCTIONS FOR RLS & LINKING
-- ============================================================================

-- Check if current authenticated user is an accepted family member of p_senior_id
CREATE OR REPLACE FUNCTION public.is_linked_family(p_senior_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.family_links fl
    WHERE fl.senior_id = p_senior_id
      AND fl.family_member_id = auth.uid()
      AND fl.connection_status = 'accepted'
  );
$$;

-- Check if current user can access a senior's data (either the senior themselves or an accepted family member)
CREATE OR REPLACE FUNCTION public.can_access_senior(p_senior_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() = p_senior_id OR public.is_linked_family(p_senior_id);
$$;

-- Securely link a family member to a senior using the senior's invitation code
-- Creates a 'pending' link (or returns existing) so the senior can approve, OR accepts immediately if auto_approve is desired.
-- Here we set status to 'accepted' when the valid secret 6-char invitation code is presented,
-- while still allowing the senior to revoke/remove any link at any time.
CREATE OR REPLACE FUNCTION public.connect_to_senior_by_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_senior RECORD;
  v_caller_role TEXT;
  v_link_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT role INTO v_caller_role FROM public.profiles WHERE id = auth.uid();
  IF v_caller_role IS DISTINCT FROM 'family' THEN
    RAISE EXCEPTION 'Only family accounts can link to a senior';
  END IF;

  SELECT id, name INTO v_senior
  FROM public.profiles
  WHERE UPPER(TRIM(invitation_code)) = UPPER(TRIM(p_code))
    AND role = 'senior'
  LIMIT 1;

  IF v_senior.id IS NULL THEN
    RAISE EXCEPTION 'Invalid invitation code. Please check with your senior family member.';
  END IF;

  INSERT INTO public.family_links (senior_id, family_member_id, connection_status, invitation_code)
  VALUES (v_senior.id, auth.uid(), 'accepted', UPPER(TRIM(p_code)))
  ON CONFLICT (senior_id, family_member_id)
  DO UPDATE SET
    connection_status = 'accepted',
    invitation_code = UPPER(TRIM(p_code)),
    updated_at = NOW()
  RETURNING id INTO v_link_id;

  RETURN jsonb_build_object(
    'link_id', v_link_id,
    'senior_id', v_senior.id,
    'senior_name', v_senior.name,
    'status', 'accepted'
  );
END;
$$;

-- Generate a random 6-character uppercase invitation code
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- Trigger function: auto-create profile and starter senior data on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
  v_name TEXT;
  v_age INTEGER;
  v_lang TEXT;
  v_invite TEXT;
BEGIN
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'senior');
  IF v_role NOT IN ('senior', 'family') THEN
    v_role := 'senior';
  END IF;

  v_name := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''), split_part(NEW.email, '@', 1));
  v_age := NULL;
  IF (NEW.raw_user_meta_data->>'age') ~ '^[0-9]+$' THEN
    v_age := (NEW.raw_user_meta_data->>'age')::INTEGER;
  END IF;
  v_lang := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'preferred_language'), ''), 'English');

  IF v_role = 'senior' THEN
    v_invite := public.generate_invite_code();
  ELSE
    v_invite := NULL;
  END IF;

  INSERT INTO public.profiles (id, name, age, role, preferred_language, invitation_code)
  VALUES (NEW.id, v_name, v_age, v_role, v_lang, v_invite)
  ON CONFLICT (id) DO NOTHING;

  -- Seed starter routine & demo emergency contacts for new Senior accounts
  IF v_role = 'senior' THEN
    INSERT INTO public.daily_tasks (senior_id, task_name, time, routine_category, icon, completed, created_by)
    VALUES
      (NEW.id, 'Breakfast & Medication', '8:00 AM', 'Morning', 'medication', FALSE, NEW.id),
      (NEW.id, 'Light Stretching Exercise', '9:30 AM', 'Morning', 'fitness_center', FALSE, NEW.id),
      (NEW.id, 'Lunch Preparation & Rest', '1:00 PM', 'Afternoon', 'restaurant', FALSE, NEW.id),
      (NEW.id, 'Garden Walk & Hydration', '3:30 PM', 'Afternoon', 'nature_people', FALSE, NEW.id),
      (NEW.id, 'Family Dinner', '6:00 PM', 'Evening', 'family_restroom', FALSE, NEW.id),
      (NEW.id, 'Sleep & Rest', '10:00 PM', 'Night', 'bedtime', FALSE, NEW.id);

    INSERT INTO public.emergency_contacts (senior_id, contact_name, relationship, phone_number, contact_type)
    VALUES
      (NEW.id, 'Family Contact (Demo)', 'Family', '000-000-0000', 'family'),
      (NEW.id, 'Police Department', 'Emergency', '100', 'police'),
      (NEW.id, 'Emergency Hospital', 'Medical', '108', 'hospital');
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.encouragements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile or linked senior profile" ON public.profiles;
CREATE POLICY "Users can view own profile or linked senior profile"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR public.is_linked_family(id)
    OR EXISTS (
      SELECT 1 FROM public.family_links fl
      WHERE fl.senior_id = auth.uid() AND fl.family_member_id = profiles.id AND fl.connection_status = 'accepted'
    )
  );

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Family Links Policies
DROP POLICY IF EXISTS "View own family links" ON public.family_links;
CREATE POLICY "View own family links"
  ON public.family_links FOR SELECT
  USING (auth.uid() = senior_id OR auth.uid() = family_member_id);

DROP POLICY IF EXISTS "Senior can manage family links" ON public.family_links;
CREATE POLICY "Senior can manage family links"
  ON public.family_links FOR UPDATE
  USING (auth.uid() = senior_id)
  WITH CHECK (auth.uid() = senior_id);

DROP POLICY IF EXISTS "Senior or family can remove link" ON public.family_links;
CREATE POLICY "Senior or family can remove link"
  ON public.family_links FOR DELETE
  USING (auth.uid() = senior_id OR auth.uid() = family_member_id);

-- Daily Tasks Policies
DROP POLICY IF EXISTS "Access senior daily tasks" ON public.daily_tasks;
CREATE POLICY "Access senior daily tasks"
  ON public.daily_tasks FOR SELECT
  USING (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Insert senior daily tasks" ON public.daily_tasks;
CREATE POLICY "Insert senior daily tasks"
  ON public.daily_tasks FOR INSERT
  WITH CHECK (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Update senior daily tasks" ON public.daily_tasks;
CREATE POLICY "Update senior daily tasks"
  ON public.daily_tasks FOR UPDATE
  USING (public.can_access_senior(senior_id))
  WITH CHECK (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Delete senior daily tasks" ON public.daily_tasks;
CREATE POLICY "Delete senior daily tasks"
  ON public.daily_tasks FOR DELETE
  USING (public.can_access_senior(senior_id));

-- Activity Logs Policies
DROP POLICY IF EXISTS "Access senior activity logs" ON public.activity_logs;
CREATE POLICY "Access senior activity logs"
  ON public.activity_logs FOR SELECT
  USING (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Senior can insert activity logs" ON public.activity_logs;
CREATE POLICY "Senior can insert activity logs"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() = senior_id);

-- Game Progress Policies
DROP POLICY IF EXISTS "Access senior game progress" ON public.game_progress;
CREATE POLICY "Access senior game progress"
  ON public.game_progress FOR SELECT
  USING (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Senior can insert game progress" ON public.game_progress;
CREATE POLICY "Senior can insert game progress"
  ON public.game_progress FOR INSERT
  WITH CHECK (auth.uid() = senior_id);

DROP POLICY IF EXISTS "Senior can update game progress" ON public.game_progress;
CREATE POLICY "Senior can update game progress"
  ON public.game_progress FOR UPDATE
  USING (auth.uid() = senior_id)
  WITH CHECK (auth.uid() = senior_id);

-- Memories Policies
DROP POLICY IF EXISTS "Access senior memories" ON public.memories;
CREATE POLICY "Access senior memories"
  ON public.memories FOR SELECT
  USING (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Linked family or senior can upload memories" ON public.memories;
CREATE POLICY "Linked family or senior can upload memories"
  ON public.memories FOR INSERT
  WITH CHECK (
    auth.uid() = uploader_id
    AND public.can_access_senior(senior_id)
  );

DROP POLICY IF EXISTS "Uploader can delete own memories" ON public.memories;
CREATE POLICY "Uploader can delete own memories"
  ON public.memories FOR DELETE
  USING (auth.uid() = uploader_id);

-- Encouragements Policies
DROP POLICY IF EXISTS "Access senior encouragements" ON public.encouragements;
CREATE POLICY "Access senior encouragements"
  ON public.encouragements FOR SELECT
  USING (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Linked family can send encouragements" ON public.encouragements;
CREATE POLICY "Linked family can send encouragements"
  ON public.encouragements FOR INSERT
  WITH CHECK (
    auth.uid() = family_member_id
    AND public.is_linked_family(senior_id)
  );

-- Emergency Contacts Policies
DROP POLICY IF EXISTS "Access senior emergency contacts" ON public.emergency_contacts;
CREATE POLICY "Access senior emergency contacts"
  ON public.emergency_contacts FOR SELECT
  USING (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Senior or linked family can insert emergency contacts" ON public.emergency_contacts;
CREATE POLICY "Senior or linked family can insert emergency contacts"
  ON public.emergency_contacts FOR INSERT
  WITH CHECK (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Senior or linked family can update emergency contacts" ON public.emergency_contacts;
CREATE POLICY "Senior or linked family can update emergency contacts"
  ON public.emergency_contacts FOR UPDATE
  USING (public.can_access_senior(senior_id))
  WITH CHECK (public.can_access_senior(senior_id));

DROP POLICY IF EXISTS "Senior or linked family can delete emergency contacts" ON public.emergency_contacts;
CREATE POLICY "Senior or linked family can delete emergency contacts"
  ON public.emergency_contacts FOR DELETE
  USING (public.can_access_senior(senior_id));

-- ============================================================================
-- 5. PRIVATE STORAGE BUCKET FOR FAMILY MEMORIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'memories',
  'memories',
  FALSE,
  52428800, -- 50 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: files are stored under "<senior_id>/<uploader_id>/<filename>"
DROP POLICY IF EXISTS "Authorized users can view memory files" ON storage.objects;
CREATE POLICY "Authorized users can view memory files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'memories'
    AND public.can_access_senior((storage.foldername(name))[1]::uuid)
  );

DROP POLICY IF EXISTS "Linked family or senior can upload memory files" ON storage.objects;
CREATE POLICY "Linked family or senior can upload memory files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'memories'
    AND public.can_access_senior((storage.foldername(name))[1]::uuid)
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Uploader can delete own memory files" ON storage.objects;
CREATE POLICY "Uploader can delete own memory files"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'memories'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

-- ============================================================================
-- 6. ROLE PERMISSIONS (REQUIRED FOR SUPABASE AUTHENTICATED ROLE)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_linked_family(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_senior(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.connect_to_senior_by_code(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_invite_code() TO authenticated;

-- ============================================================================
-- 7. REALTIME PUBLICATION
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.daily_tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.encouragements;
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_progress;
ALTER PUBLICATION supabase_realtime ADD TABLE public.memories;
ALTER PUBLICATION supabase_realtime ADD TABLE public.family_links;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.emergency_contacts;

