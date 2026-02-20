-- Comprehensive Migration: Align PostgreSQL with Supabase Schema
-- This migration adds all missing fields identified in schema comparison

-- ============================================================================
-- 1. DELIVERY ORDERS - Add status field
-- ============================================================================
ALTER TABLE delivery_orders 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';

-- Add check constraint for status values
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'delivery_orders_status_check'
  ) THEN
    ALTER TABLE delivery_orders 
    ADD CONSTRAINT delivery_orders_status_check 
    CHECK (status IN ('pending', 'delivered', 'cancelled'));
  END IF;
END $$;

-- Create index for faster status queries
CREATE INDEX IF NOT EXISTS idx_delivery_orders_status ON delivery_orders(status);

-- ============================================================================
-- 2. SALES ORDERS - Add total_amount field
-- ============================================================================
ALTER TABLE sales_orders 
ADD COLUMN IF NOT EXISTS total_amount NUMERIC;

-- ============================================================================
-- 3. SALES ORDER ITEMS - Add qty tracking fields
-- ============================================================================
ALTER TABLE sales_order_items 
ADD COLUMN IF NOT EXISTS qty_backordered INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS qty_reserved INTEGER DEFAULT 0;

-- ============================================================================
-- 4. INVOICES - Add billing and type classification fields
-- ============================================================================
ALTER TABLE invoices 
ADD COLUMN IF NOT EXISTS billing_type TEXT DEFAULT 'itemized';

-- Add check constraint for billing_type
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'invoices_billing_type_check'
  ) THEN
    ALTER TABLE invoices 
    ADD CONSTRAINT invoices_billing_type_check 
    CHECK (billing_type IN ('itemized', 'milestone', 'final'));
  END IF;
END $$;

ALTER TABLE invoices 
ADD COLUMN IF NOT EXISTS invoice_type TEXT DEFAULT 'do_based';

-- Add check constraint for invoice_type
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'invoices_invoice_type_check'
  ) THEN
    ALTER TABLE invoices 
    ADD CONSTRAINT invoices_invoice_type_check 
    CHECK (invoice_type IN ('legacy', 'do_based'));
  END IF;
END $$;

ALTER TABLE invoices 
ADD COLUMN IF NOT EXISTS total_sections INTEGER DEFAULT 0;

-- ============================================================================
-- 5. INVOICE ITEMS - Add DO section link and grouping
-- ============================================================================
ALTER TABLE invoice_items 
ADD COLUMN IF NOT EXISTS do_section_id UUID,
ADD COLUMN IF NOT EXISTS group_name TEXT;

-- Add foreign key constraint for do_section_id
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'invoice_items_do_section_id_fkey'
  ) THEN
    ALTER TABLE invoice_items
    ADD CONSTRAINT invoice_items_do_section_id_fkey 
    FOREIGN KEY (do_section_id) REFERENCES invoice_delivery_sections(id);
  END IF;
END $$;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_invoice_items_do_section_id ON invoice_items(do_section_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_group_name ON invoice_items(group_name);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check delivery_orders columns
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'delivery_orders' 
AND column_name IN ('status', 'group_name')
ORDER BY column_name;

-- Check sales_orders columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'sales_orders' 
AND column_name = 'total_amount';

-- Check invoice columns
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'invoices' 
AND column_name IN ('billing_type', 'invoice_type', 'total_sections')
ORDER BY column_name;

-- Check invoice_items columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'invoice_items' 
AND column_name IN ('do_section_id', 'group_name')
ORDER BY column_name;

-- List all indexes created
SELECT indexname, tablename 
FROM pg_indexes 
WHERE tablename IN ('delivery_orders', 'invoice_items')
AND indexname LIKE 'idx_%'
ORDER BY tablename, indexname;
