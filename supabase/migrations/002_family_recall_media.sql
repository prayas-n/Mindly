-- ============================================================================
-- MINDLY MIGRATION 002: Family Recall Photos & Personal Voice Recordings
-- Run this incremental migration in Supabase Dashboard -> SQL Editor.
-- Do NOT rerun schema.sql.
-- ============================================================================

-- 1. Extend existing public.memories table with Family Recall metadata & audio path
ALTER TABLE public.memories
  ADD COLUMN IF NOT EXISTS person_name TEXT,
  ADD COLUMN IF NOT EXISTS relationship TEXT,
  ADD COLUMN IF NOT EXISTS audio_file_path TEXT,
  ADD COLUMN IF NOT EXISTS audio_mime_type TEXT,
  ADD COLUMN IF NOT EXISTS is_recall_card BOOLEAN NOT NULL DEFAULT FALSE;

-- Index for fast recall card queries per senior
CREATE INDEX IF NOT EXISTS idx_memories_recall_cards
  ON public.memories(senior_id, is_recall_card)
  WHERE is_recall_card = TRUE;

-- 2. Allow uploaders (and linked family / senior) to update their own memory metadata
DROP POLICY IF EXISTS "Uploader can update own memories" ON public.memories;
CREATE POLICY "Uploader can update own memories"
  ON public.memories FOR UPDATE
  USING (auth.uid() = uploader_id)
  WITH CHECK (auth.uid() = uploader_id);

-- 3. Allow audio MIME types in the existing private 'memories' storage bucket
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/aac'
]
WHERE id = 'memories';

