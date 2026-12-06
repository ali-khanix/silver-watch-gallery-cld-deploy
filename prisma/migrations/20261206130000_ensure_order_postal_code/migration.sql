-- no-op on databases that already have the column (the VPS)
ALTER TABLE "Order"
ADD COLUMN IF NOT EXISTS "postalCode" TEXT NOT NULL DEFAULT '';

ALTER TABLE "Order"
ALTER COLUMN "postalCode"
DROP DEFAULT;