UPDATE "Product"
SET "imageUrl" = 'https://mini-online-market.netlify.app/products/keyboard.webp',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = '714dbbaa-458b-464a-9e6e-cf44a1ab8625'
  AND "imageUrl" = 'https://placehold.co/600x400?text=Klaviatura';

UPDATE "Product"
SET "imageUrl" = 'https://mini-online-market.netlify.app/products/mug.webp',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = '2609f9de-e7e6-444d-905b-5d0519cbb2c0'
  AND "imageUrl" = 'https://placehold.co/600x400?text=Fincan';

UPDATE "Product"
SET "imageUrl" = 'https://mini-online-market.netlify.app/products/notebook.webp',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'a318f5cc-0496-4b74-9fb5-3d67d104c9ec'
  AND "imageUrl" = 'https://placehold.co/600x400?text=Defter';

UPDATE "OrderItem"
SET "imageUrl" = 'https://mini-online-market.netlify.app/products/keyboard.webp'
WHERE "productId" = '714dbbaa-458b-464a-9e6e-cf44a1ab8625'
  AND "imageUrl" = 'https://placehold.co/600x400?text=Klaviatura';

UPDATE "OrderItem"
SET "imageUrl" = 'https://mini-online-market.netlify.app/products/mug.webp'
WHERE "productId" = '2609f9de-e7e6-444d-905b-5d0519cbb2c0'
  AND "imageUrl" = 'https://placehold.co/600x400?text=Fincan';

UPDATE "OrderItem"
SET "imageUrl" = 'https://mini-online-market.netlify.app/products/notebook.webp'
WHERE "productId" = 'a318f5cc-0496-4b74-9fb5-3d67d104c9ec'
  AND "imageUrl" = 'https://placehold.co/600x400?text=Defter';
