-- CreateTable
CREATE TABLE "po_addresses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "to_name" TEXT,
    "company_name" TEXT,
    "address_line1" TEXT,
    "address_line2" TEXT,
    "city_postal" TEXT,
    "email" TEXT,
    "contact_person" TEXT,
    "tel" TEXT,
    "hp" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID,

    CONSTRAINT "po_addresses_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "po_addresses" ADD CONSTRAINT "po_addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
