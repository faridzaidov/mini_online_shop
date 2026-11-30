import type { CartItem } from '../../../shared/cart/cart-store';
import {
  formatPriceInCents,
  productPriceToCents,
} from '../../../shared/products/product-price';
import { priceClass } from '../../../shared/ui/ui-classes';

export function CheckoutSummary({ items }: { items: readonly CartItem[] }) {
  const total = items.reduce(
    (sum, item) =>
      sum + productPriceToCents(item.price) * BigInt(item.quantity),
    0n,
  );

  return (
    <section
      className="rounded-xl border border-store-line bg-store-surface p-5 shadow-sm lg:col-start-3 lg:row-start-1"
      aria-labelledby="checkout-summary"
    >
      <h2 id="checkout-summary" className="text-lg font-semibold">
        Sifariş xülasəsi
      </h2>
      <ul className="mt-3 grid gap-3" role="list">
        {items.map(({ id, name, quantity }) => (
          <li key={id} className="flex items-baseline justify-between gap-3">
            <span className="wrap-anywhere">{name}</span>
            <span className="shrink-0 text-sm text-store-muted">
              {quantity} ədəd
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 border-t border-store-line pt-4">
        <dt className="text-sm font-semibold">Ümumi məbləğ</dt>
        <dd className={`${priceClass} mt-1 text-2xl wrap-anywhere`}>
          {formatPriceInCents(total)}
        </dd>
      </dl>
    </section>
  );
}
