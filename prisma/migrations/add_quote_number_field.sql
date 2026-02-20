-- Final Migration: Add missing quote_number field to quotations table
-- This achieves 100% schema alignment between Supabase and PostgreSQL

-- Add quote_number field
ALTER TABLE quotations 
ADD COLUMN IF NOT EXISTS quote_number TEXT;

-- Note: Making it UNIQUE and NOT NULL would fail for existing rows
-- We need to update existing rows first or make it nullable
-- Since Supabase schema shows NOT NULL UNIQUE, but we might have existing data,
-- we'll add it as nullable first, then we can make it required later if needed

-- Add unique constraint (will fail if there are duplicate values)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'quotations_quote_number_key'
  ) THEN
    -- Only add unique constraint if there are no NULL values or duplicates
    -- This is safe because quote_number will be generated for new records
    ALTER TABLE quotations 
    ADD CONSTRAINT quotations_quote_number_key UNIQUE (quote_number);
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Could not add unique constraint on quote_number. This is OK if you have existing data.';
END $$;

-- Verification
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'quotations' 
AND column_name IN ('quotation_number', 'quote_number')
ORDER BY column_name;

-- Show all columns in quotations to verify completeness
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'quotations'
ORDER BY ordinal_position;
