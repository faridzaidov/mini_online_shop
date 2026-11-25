import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../../../shared/auth/auth-store';
import { useCartItems } from '../../../shared/cart/cart-store';
import {
  formatPriceInCents,
  productPriceToCents,
} from '../../../shared/products/product-price';
import {
  pageClass,
  pageTitleClass,
  priceClass,
  statusClass,
  textLinkClass,
} from '../../../shared/ui/ui-classes';
import { CheckoutForm } from '../components/checkout-form';
import { CheckoutSummary } from '../components/checkout-summary';
import type { CreatedOrder } from '../model/checkout-types';

export function CheckoutPage() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const items = useCartItems(userId);
  const [order, setOrder] = useState<CreatedOrder>();

  if (!userId) return null;

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Sifarişi tamamla</h1>
      {order ? (
        <section className={statusClass}>
          <h2 role="status" className="text-xl font-semibold text-store-accent">
            Sifariş yaradıldı
          </h2>
          <dl className="grid gap-2 wrap-anywhere">
            <div>
              <dt className="text-sm text-store-muted">Sifariş nömrəsi</dt>
              <dd>{order.id}</dd>
            </div>
            <div>
              <dt className="text-sm text-store-muted">Ümumi məbləğ</dt>
              <dd className={priceClass}>
                {formatPriceInCents(productPriceToCents(order.totalPrice))}
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link to="/orders/my" className={textLinkClass}>
              Sifarişlərim
            </Link>
            <Link to="/" className={textLinkClass}>
              Kataloqa qayıt
            </Link>
          </div>
        </section>
      ) : items.length ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <CheckoutForm userId={userId} onCreated={setOrder} />
          <CheckoutSummary items={items} />
        </div>
      ) : (
        <div className={statusClass}>
          <p>Səbət boşdur.</p>
          <Link to="/cart" className={textLinkClass}>
            Səbətə qayıt
          </Link>
        </div>
      )}
    </main>
  );
}
