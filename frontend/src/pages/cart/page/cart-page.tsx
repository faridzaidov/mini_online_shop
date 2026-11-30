import { Link } from '@tanstack/react-router';
import { useAuthStore } from '../../../shared/auth/auth-store';
import { useCartItems, useCartStore } from '../../../shared/cart/cart-store';
import {
  formatPriceInCents,
  productPriceToCents,
} from '../../../shared/products/product-price';
import {
  buttonClass,
  pageClass,
  pageTitleClass,
  priceClass,
  statusClass,
  textLinkClass,
} from '../../../shared/ui/ui-classes';
import { CartLine } from '../components/cart-line';

export function CartPage() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const items = useCartItems(userId);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeProduct = useCartStore((state) => state.removeProduct);

  if (!userId) return null;

  const lines = items.map((item) => ({
    item,
    subtotal: productPriceToCents(item.price) * BigInt(item.quantity),
  }));
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0n);

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Səbət</h1>
      {lines.length === 0 ? (
        <div className={statusClass}>
          <p>Səbət boşdur.</p>
          <Link to="/" className={textLinkClass}>
            Kataloqa keç
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-3">
          <ul className="grid gap-4 lg:col-span-2" role="list">
            {lines.map(({ item, subtotal }) => (
              <li key={item.id}>
                <CartLine
                  item={item}
                  subtotal={subtotal}
                  onQuantityChange={(quantity) =>
                    setQuantity(userId, item.id, quantity)
                  }
                  onRemove={() => removeProduct(userId, item.id)}
                />
              </li>
            ))}
          </ul>
          <section
            className="rounded-xl border border-store-line bg-store-surface p-5 shadow-sm"
            aria-labelledby="cart-total"
          >
            <h2 id="cart-total" className="text-lg font-semibold">
              Ümumi məbləğ
            </h2>
            <p
              className={`${priceClass} mt-2 text-2xl wrap-anywhere`}
              aria-live="polite"
            >
              {formatPriceInCents(total)}
            </p>
            <Link
              to="/checkout"
              className={`${buttonClass} mt-4 inline-flex w-full items-center justify-center`}
            >
              Sifarişə keç
            </Link>
          </section>
        </div>
      )}
    </main>
  );
}
