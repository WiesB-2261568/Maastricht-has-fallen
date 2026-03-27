-- Migration: Add support for multiple photos per inzending
-- Created: 2024

-- Create the inzending_photo table
CREATE TABLE IF NOT EXISTS inzending_photo (
  id SERIAL PRIMARY KEY,
  inzending_id INTEGER NOT NULL REFERENCES inzending(id) ON DELETE CASCADE,
  photo_path TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_inzending_photo_inzending_id ON inzending_photo(inzending_id);

-- Migrate existing photos from inzending table to inzending_photo table
-- This ensures backward compatibility by copying the existing photoPath
INSERT INTO inzending_photo (inzending_id, photo_path, "order", uploaded_at)
SELECT id, photo_path, 0, submitted_at
FROM inzending
WHERE photo_path IS NOT NULL AND photo_path != '';

-- Add comment to indicate photoPath is deprecated but kept for backward compatibility
COMMENT ON COLUMN inzending.photo_path IS 'Deprecated: Use inzending_photo table instead. Kept for backward compatibility.';
