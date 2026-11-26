BEGIN;

ALTER TABLE "OrderItem" ADD COLUMN "imageUrl" TEXT;

UPDATE "OrderItem" AS item
SET "imageUrl" = product."imageUrl"
FROM "Product" AS product
WHERE product."id" = item."productId";

COMMIT;
