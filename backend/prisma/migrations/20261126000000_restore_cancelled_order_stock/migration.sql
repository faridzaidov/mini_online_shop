BEGIN;

-- Status changes before this migration never returned cancelled items to stock.
UPDATE "Product" AS product
SET "stock" = product."stock" + cancelled.quantity,
    "updatedAt" = CURRENT_TIMESTAMP
FROM (
    SELECT item."productId", SUM(item."quantity") AS quantity
    FROM "OrderItem" AS item
    JOIN "Order" AS orders ON orders."id" = item."orderId"
    WHERE orders."status" = 'cancelled'
    GROUP BY item."productId"
) AS cancelled
WHERE product."id" = cancelled."productId";

COMMIT;
