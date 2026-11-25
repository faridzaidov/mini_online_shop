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
    <article className="grid gap-4 rounded-2xl border border-store-line bg-white p-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start">
      <ProductImage
        imageUrl={item.imageUrl}
        name={item.name}
        loading="lazy"
        className="overflow-hidden rounded-xl"
      />
      <div className="wrap-anywhere">
        <h2 className="text-lg font-semibold">
          <Link
            to="/products/$productId"
            params={{ productId: item.id }}
            className={textLinkClass}
          >
            {item.name}
          </Link>
        </h2>
        <dl className="my-3 flex flex-wrap gap-x-6 gap-y-2">
          <div>
            <dt className="text-sm text-store-muted">Vahid qiyməti</dt>
            <dd className={priceClass}>{formatProductPrice(item.price)}</dd>
          </div>
          <div>
            <dt className="text-sm text-store-muted">Ara cəm</dt>
            <dd className={priceClass}>{formatPriceInCents(subtotal)}</dd>
          </div>
        </dl>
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
        <Button onClick={onRemove} aria-label={`${item.name} məhsulunu sil`}>
          Sil
        </Button>
      </div>
    </article>
  );
}
