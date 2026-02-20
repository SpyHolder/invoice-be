-- Add group_name field to delivery_order_items for grouping feature
ALTER TABLE delivery_order_items 
ADD COLUMN IF NOT EXISTS group_name VARCHAR(255);

-- Create index for faster grouping queries
CREATE INDEX IF NOT EXISTS idx_delivery_order_items_group_name 
ON delivery_order_items(group_name);
