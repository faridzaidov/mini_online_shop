import { Link } from '@tanstack/react-router';
import { ProductImage } from '../../../shared/products/product-image';
import { formatProductPrice } from '../../../shared/products/product-price';
import type { Product } from '../../../shared/products/product';
import { focusClass, priceClass } from '../../../shared/ui/ui-classes';

export function ProductCard({ product }: { product: Product }) {
  const { id, imageUrl, name, price, stock, category } = product;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-store-line bg-store-surface transition-colors hover:border-store-field motion-reduce:transition-none">
      <ProductImage
        imageUrl={imageUrl}
        name={name}
        loading="lazy"
        className="aspect-4/5 border-b border-store-line bg-store-surface [&>img]:object-contain [&>img]:p-3"
      >
        {stock === 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-store-stock px-2.5 py-1 text-xs font-semibold text-white">
            Stokda yoxdur
          </span>
        )}
      </ProductImage>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5 wrap-anywhere">
        <p className="text-xs text-store-muted">{category}</p>
        <h2 className="text-sm leading-5 font-medium sm:text-base">
          <Link
            className={`${focusClass} after:absolute after:inset-0 after:content-[''] group-hover:underline focus-visible:underline`}
            to="/products/$productId"
            params={{ productId: id }}
          >
            {name}
          </Link>
        </h2>
        <p className={`${priceClass} mt-auto pt-2 text-base`}>
          {formatProductPrice(price)}
        </p>
      </div>
    </article>
  );
}
