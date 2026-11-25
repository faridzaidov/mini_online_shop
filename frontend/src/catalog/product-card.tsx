import { useState } from 'react';
import type { Product } from './products-api';

const priceFormat = new Intl.NumberFormat('az-AZ', {
  style: 'currency',
  currency: 'AZN',
});

export function ProductCard({ product }: { product: Product }) {
  const [failedImage, setFailedImage] = useState<string>();
  const { imageUrl, name, price, stock, category } = product;

  return (
    <article className="product-card">
      <div className="product-image">
        {imageUrl && failedImage !== imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setFailedImage(imageUrl)}
          />
        ) : (
          <span>Şəkil mövcud deyil</span>
        )}
        {stock === 0 && <span className="stock-label">Stokda yoxdur</span>}
      </div>
      <div className="product-info">
        <p className="product-category">{category}</p>
        <h2>{name}</h2>
        <p className="product-price">{priceFormat.format(Number(price))}</p>
      </div>
    </article>
  );
}
