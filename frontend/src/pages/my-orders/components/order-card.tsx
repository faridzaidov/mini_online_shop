import {
  formatPriceInCents,
  formatProductPrice,
  productPriceToCents,
} from '../../../shared/products/product-price';
import {
  badgeClass,
  focusClass,
  priceClass,
} from '../../../shared/ui/ui-classes';
import type { MyOrder, OrderStatus } from '../model/my-orders-types';

const dateFormat = new Intl.DateTimeFormat('az-AZ', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const badges: Record<OrderStatus, { label: string; color: string }> = {
  pending: { label: 'Gözləyir', color: 'bg-amber-100 text-amber-950' },
  confirmed: { label: 'Təsdiqlənib', color: 'bg-blue-100 text-blue-950' },
  delivered: { label: 'Çatdırılıb', color: 'bg-emerald-100 text-emerald-950' },
  cancelled: { label: 'Ləğv edilib', color: 'bg-red-100 text-red-950' },
};

export function OrderCard({ order }: { order: MyOrder }) {
  const badge = badges[order.status];

  return (
    <details className="group rounded-xl border border-store-line bg-store-surface shadow-sm">
      <summary
        className={`${focusClass} flex cursor-pointer items-start justify-between gap-3 rounded-xl p-4 outline-offset-2 sm:p-5 [&::-webkit-details-marker]:hidden`}
      >
        <div className="min-w-0">
          <span className="block text-xs font-semibold text-store-muted">
            Sifariş nömrəsi
          </span>
          <span className="mt-1 block text-sm font-semibold wrap-anywhere">
            {order.id}
          </span>
          <time
            className="mt-2 block text-sm text-store-muted"
            dateTime={order.createdAt}
          >
            {dateFormat.format(new Date(order.createdAt))}
          </time>
        </div>
        <div className="grid shrink-0 justify-items-end gap-2 text-right">
          <span className={`${badgeClass} ${badge.color}`}>{badge.label}</span>
          <span className={`${priceClass} text-sm`}>
            {formatPriceInCents(productPriceToCents(order.totalPrice))}
          </span>
          <span className="text-xs font-semibold text-store-link">
            Detallar{' '}
            <span
              aria-hidden="true"
              className="inline-block transition-transform group-open:rotate-180 motion-reduce:transition-none"
            >
              ▾
            </span>
          </span>
        </div>
      </summary>
      <ul
        className="grid divide-y divide-store-line border-t border-store-line px-4 sm:px-5"
        role="list"
      >
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3 text-sm"
          >
            <p className="font-semibold wrap-anywhere">{item.productName}</p>
            <p className="text-right text-store-muted">{item.quantity} ədəd</p>
            <p className="w-full text-store-muted">
              Vahid qiyməti{' '}
              <span className={priceClass}>
                {formatProductPrice(item.unitPrice)}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
