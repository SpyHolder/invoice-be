-- CreateTable
CREATE TABLE "user_profiles" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "full_name" TEXT,
    "company_name" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companies" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "address" TEXT DEFAULT '',
    "phone" TEXT DEFAULT '',
    "email" TEXT DEFAULT '',
    "uen_number" TEXT,
    "logo_url" TEXT DEFAULT '',
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "company_id" UUID,
    "bank_name" TEXT,
    "bank_address" TEXT,
    "account_number" TEXT,
    "swift_code" TEXT,
    "branch_code" TEXT,
    "paynow_uen" TEXT,
    "is_primary" BOOLEAN DEFAULT false,

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partners" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "attn_name" TEXT,
    "address" TEXT,
    "shipping_address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "partners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "item_code" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT DEFAULT '',
    "uom" TEXT DEFAULT 'pcs',
    "price" DECIMAL(65,30) DEFAULT 0,
    "stock" INTEGER DEFAULT 0,
    "min_stock" INTEGER DEFAULT 5,
    "sku" TEXT,
    "category" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID,

    CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "quotation_number" TEXT NOT NULL,
    "quote_number" TEXT,
    "customer_id" UUID,
    "date" DATE DEFAULT CURRENT_TIMESTAMP,
    "validity_date" DATE,
    "subject" TEXT,
    "contact" TEXT,
    "rfq_ref_no" TEXT,
    "subtotal" DECIMAL(65,30) DEFAULT 0,
    "discount_amount" DECIMAL(65,30) DEFAULT 0,
    "gst_rate" DECIMAL(65,30) DEFAULT 0,
    "total_amount" DECIMAL(65,30) DEFAULT 0,
    "status" TEXT DEFAULT 'draft',
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID,

    CONSTRAINT "quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "quotation_id" UUID,
    "item_description" TEXT NOT NULL,
    "quantity" DECIMAL(65,30) DEFAULT 1,
    "uom" TEXT,
    "unit_price" DECIMAL(65,30) DEFAULT 0,
    "disc_percent" DECIMAL(65,30) DEFAULT 0,
    "disc_amount" DECIMAL(65,30) DEFAULT 0,
    "total_price" DECIMAL(65,30) DEFAULT 0,

    CONSTRAINT "quotation_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "term_categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "sort_order" INTEGER DEFAULT 0,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "term_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_terms" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "category" TEXT NOT NULL,
    "category_id" UUID,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quotation_terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_selected_terms" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "quotation_id" UUID NOT NULL,
    "term_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quotation_selected_terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_orders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "so_number" TEXT,
    "quotation_id" UUID,
    "customer_po_number" TEXT,
    "project_schedule_date" DATE,
    "status" TEXT DEFAULT 'confirmed',
    "total_amount" DECIMAL(65,30),
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sales_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_order_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "so_id" UUID,
    "description" TEXT,
    "quantity" DECIMAL(65,30),
    "uom" TEXT,
    "phase_name" TEXT,
    "qty_backordered" INTEGER DEFAULT 0,
    "qty_reserved" INTEGER DEFAULT 0,

    CONSTRAINT "sales_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_orders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "do_number" TEXT NOT NULL,
    "so_id" UUID,
    "date" DATE DEFAULT CURRENT_TIMESTAMP,
    "subject" TEXT,
    "terms" TEXT,
    "requestor_name" TEXT,
    "shipping_address_snapshot" TEXT,
    "status" TEXT DEFAULT 'pending',
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "delivery_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_order_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "do_id" UUID,
    "item_code" TEXT,
    "description" TEXT,
    "quantity" DECIMAL(65,30),
    "uom" TEXT,
    "group_name" TEXT,

    CONSTRAINT "delivery_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "invoice_number" TEXT NOT NULL,
    "so_id" UUID,
    "do_number_ref" TEXT,
    "customer_id" UUID,
    "date" DATE DEFAULT CURRENT_TIMESTAMP,
    "due_date" DATE,
    "terms" TEXT,
    "subject" TEXT,
    "subtotal" DECIMAL(65,30) DEFAULT 0,
    "discount" DECIMAL(65,30) DEFAULT 0,
    "tax" DECIMAL(65,30) DEFAULT 0,
    "grand_total" DECIMAL(65,30) DEFAULT 0,
    "payment_status" TEXT DEFAULT 'unpaid',
    "billing_type" TEXT DEFAULT 'itemized',
    "invoice_type" TEXT DEFAULT 'do_based',
    "total_sections" INTEGER DEFAULT 0,
    "notes" TEXT DEFAULT '',
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "invoice_id" UUID,
    "item_code" TEXT,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(65,30) DEFAULT 1,
    "uom" TEXT,
    "unit_price" DECIMAL(65,30) DEFAULT 0,
    "total_price" DECIMAL(65,30) DEFAULT 0,
    "do_section_id" UUID,
    "group_name" TEXT,

    CONSTRAINT "invoice_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_payments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "invoice_id" UUID,
    "date" DATE DEFAULT CURRENT_TIMESTAMP,
    "amount" DECIMAL(65,30),
    "method" TEXT,
    "notes" TEXT,

    CONSTRAINT "invoice_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_orders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "po_number" TEXT NOT NULL,
    "vendor_id" UUID,
    "user_id" UUID,
    "date" DATE DEFAULT CURRENT_TIMESTAMP,
    "expected_delivery" DATE,
    "quote_ref" TEXT,
    "shipping_info" TEXT,
    "delivery_address" TEXT,
    "subtotal" DECIMAL(65,30) DEFAULT 0,
    "tax" DECIMAL(65,30) DEFAULT 0,
    "total" DECIMAL(65,30) DEFAULT 0,
    "notes" TEXT DEFAULT '',
    "status" TEXT DEFAULT 'pending',
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_order_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "po_id" UUID,
    "item_code" TEXT,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(65,30) DEFAULT 1,
    "unit_price" DECIMAL(65,30) DEFAULT 0,
    "total" DECIMAL(65,30) DEFAULT 0,

    CONSTRAINT "purchase_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "po_selected_terms" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "po_id" UUID NOT NULL,
    "term_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "po_selected_terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_delivery_sections" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "invoice_id" UUID,
    "do_id" UUID,
    "section_number" INTEGER DEFAULT 0,
    "section_label" TEXT,
    "amount" DECIMAL(65,30) DEFAULT 0,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_delivery_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "quotations_quotation_number_key" ON "quotations"("quotation_number");

-- CreateIndex
CREATE UNIQUE INDEX "quotations_quote_number_key" ON "quotations"("quote_number");

-- CreateIndex
CREATE UNIQUE INDEX "term_categories_name_key" ON "term_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "sales_orders_so_number_key" ON "sales_orders"("so_number");

-- CreateIndex
CREATE UNIQUE INDEX "delivery_orders_do_number_key" ON "delivery_orders"("do_number");

-- CreateIndex
CREATE INDEX "delivery_orders_status_idx" ON "delivery_orders"("status");

-- CreateIndex
CREATE INDEX "delivery_order_items_group_name_idx" ON "delivery_order_items"("group_name");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_invoice_number_key" ON "invoices"("invoice_number");

-- CreateIndex
CREATE INDEX "invoice_items_do_section_id_idx" ON "invoice_items"("do_section_id");

-- CreateIndex
CREATE INDEX "invoice_items_group_name_idx" ON "invoice_items"("group_name");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_po_number_key" ON "purchase_orders"("po_number");

-- AddForeignKey
ALTER TABLE "companies" ADD CONSTRAINT "companies_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items" ADD CONSTRAINT "items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_items" ADD CONSTRAINT "quotation_items_quotation_id_fkey" FOREIGN KEY ("quotation_id") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_terms" ADD CONSTRAINT "quotation_terms_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "term_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_selected_terms" ADD CONSTRAINT "quotation_selected_terms_quotation_id_fkey" FOREIGN KEY ("quotation_id") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_selected_terms" ADD CONSTRAINT "quotation_selected_terms_term_id_fkey" FOREIGN KEY ("term_id") REFERENCES "quotation_terms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_quotation_id_fkey" FOREIGN KEY ("quotation_id") REFERENCES "quotations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_order_items" ADD CONSTRAINT "sales_order_items_so_id_fkey" FOREIGN KEY ("so_id") REFERENCES "sales_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_orders" ADD CONSTRAINT "delivery_orders_so_id_fkey" FOREIGN KEY ("so_id") REFERENCES "sales_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_order_items" ADD CONSTRAINT "delivery_order_items_do_id_fkey" FOREIGN KEY ("do_id") REFERENCES "delivery_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_so_id_fkey" FOREIGN KEY ("so_id") REFERENCES "sales_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_do_section_id_fkey" FOREIGN KEY ("do_section_id") REFERENCES "invoice_delivery_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_payments" ADD CONSTRAINT "invoice_payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_po_id_fkey" FOREIGN KEY ("po_id") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_selected_terms" ADD CONSTRAINT "po_selected_terms_po_id_fkey" FOREIGN KEY ("po_id") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_selected_terms" ADD CONSTRAINT "po_selected_terms_term_id_fkey" FOREIGN KEY ("term_id") REFERENCES "quotation_terms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_delivery_sections" ADD CONSTRAINT "invoice_delivery_sections_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_delivery_sections" ADD CONSTRAINT "invoice_delivery_sections_do_id_fkey" FOREIGN KEY ("do_id") REFERENCES "delivery_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
