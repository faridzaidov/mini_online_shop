import { Link } from '@tanstack/react-router';
import { ProductImage } from '../../../shared/products/product-image';
import { formatProductPrice } from '../../../shared/products/product-price';
import type { Product } from '../../../shared/products/product';
import { focusClass, priceClass } from '../../../shared/ui/ui-classes';

export function ProductCard({ product }: { product: Product }) {
  const { id, imageUrl, name, price, stock, category } = product;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[0.875rem] border border-store-line bg-white">
      <ProductImage imageUrl={imageUrl} name={name} loading="lazy">
        {stock === 0 && (
          <span className="absolute top-3 left-3 rounded-md bg-store-stock px-2.5 py-[0.325rem] font-[650] text-white">
            Stokda yoxdur
          </span>
        )}
      </ProductImage>
      <div className="grid flex-1 grid-rows-[auto_1fr_auto] gap-1.5 p-4 wrap-anywhere">
        <p className="text-[0.8125rem] text-store-muted">{category}</p>
        <h2 className="text-lg/[1.3] font-bold">
          <Link
            className={`${focusClass} after:absolute after:inset-0 after:content-[''] group-hover:underline focus-visible:underline`}
            to="/products/$productId"
            params={{ productId: id }}
          >
            {name}
          </Link>
        </h2>
        <p className={`${priceClass} pt-1.5 text-xl/[1.5]`}>
          {formatProductPrice(price)}
        </p>
      </div>
    </article>
  );
}
