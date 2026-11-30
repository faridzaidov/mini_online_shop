import { Link } from '@tanstack/react-router';
import type { CartItem } from '../../../shared/cart/cart-store';
import { ProductImage } from '../../../shared/products/product-image';
import {
  formatPriceInCents,
  formatProductPrice,
} from '../../../shared/products/product-price';
import { Button } from '../../../shared/ui/button';
import { QuantityPicker } from '../../../shared/ui/quantity-picker';
import { priceClass, textLinkClass } from '../../../shared/ui/ui-classes';

interface CartLineProps {
  item: CartItem;
  subtotal: bigint;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartLine({
  item,
  subtotal,
  onQuantityChange,
  onRemove,
}: CartLineProps) {
  return (
    <article className="flex items-start gap-4 rounded-2xl border border-store-line bg-store-surface p-4 sm:p-5">
      <ProductImage
        imageUrl={item.imageUrl}
        name={item.name}
        loading="lazy"
        className="size-22 shrink-0 overflow-hidden rounded-xl sm:size-28"
      />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <h2 className="text-base font-semibold">
          <Link
            to="/products/$productId"
            params={{ productId: item.id }}
            className={textLinkClass}
          >
            {item.name}
          </Link>
        </h2>
        <dl className="my-3 flex flex-wrap gap-x-5 gap-y-2">
          <div>
            <dt className="text-sm text-store-muted">Vahid qiyməti</dt>
            <dd className={priceClass}>{formatProductPrice(item.price)}</dd>
          </div>
          <div>
            <dt className="text-sm text-store-muted">Ara cəm</dt>
            <dd className={priceClass}>{formatPriceInCents(subtotal)}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap items-center gap-4">
          <QuantityPicker
            quantity={item.quantity}
            stock={item.stock}
            onChange={onQuantityChange}
          />
          {item.quantity === item.stock && (
            <p className="mb-3 text-sm text-store-muted">
              Stok limiti: {item.stock} ədəd
            </p>
          )}
          <Button
            onClick={onRemove}
            aria-label={`${item.name} məhsulunu sil`}
            className="ml-auto bg-store-surface! text-store-link! ring-1 ring-inset ring-store-line hover:bg-store-filters!"
          >
            Sil
          </Button>
        </div>
      </div>
    </article>
  );
}
