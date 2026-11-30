-- AlterTable
ALTER TABLE "Order" ADD COLUMN "postalCode" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "StockSubscription" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StockSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StockSubscription_productId_userId_key"
  ON "StockSubscription"("productId", "userId");

-- AddForeignKey
ALTER TABLE "StockSubscription" ADD CONSTRAINT "StockSubscription_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StockSubscription" ADD CONSTRAINT "StockSubscription_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;