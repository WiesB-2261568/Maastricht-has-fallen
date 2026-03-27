-- Migration: Add video support to inzendingen
-- Created: 2024

-- Add video_path column to inzending table
ALTER TABLE inzending ADD COLUMN IF NOT EXISTS video_path TEXT;

-- Add comment to explain the video column
COMMENT ON COLUMN inzending.video_path IS 'Path to uploaded video file. Users can upload max 1 video per submission.';

-- Update photo_path to allow NULL for video-only submissions
ALTER TABLE inzending ALTER COLUMN photo_path DROP NOT NULL;

-- Add a check constraint to ensure at least photo or video exists
-- Note: This is a soft constraint as we handle it in application logic
COMMENT ON TABLE inzending IS 'Submissions must have at least one photo or one video. Max 10 photos and max 1 video per submission.';
