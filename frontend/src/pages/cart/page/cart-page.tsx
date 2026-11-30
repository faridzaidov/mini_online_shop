import { Link } from '@tanstack/react-router';
import { useState } from 'react';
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
import { ConfirmDialog } from '../../../shared/ui/confirm-dialog';

export function CartPage() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const items = useCartItems(userId);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeProduct = useCartStore((state) => state.removeProduct);
  const clearCart = useCartStore((state) => state.clearCart);
  const [removeItem, setRemoveItem] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [clearOpen, setClearOpen] = useState(false);

  if (!userId) return null;

  const lines = items.map((item) => ({
    item,
    subtotal: productPriceToCents(item.price) * BigInt(item.quantity),
  }));
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0n);

  return (
    <main className={pageClass}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className={`${pageTitleClass} mb-0`}>Səbət</h1>
        {lines.length > 0 && (
          <button
            type="button"
            onClick={() => setClearOpen(true)}
            className="text-sm font-semibold text-store-error underline underline-offset-4"
          >
            Səbəti boşalt
          </button>
        )}
      </div>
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
                  onRemove={() =>
                    setRemoveItem({ id: item.id, name: item.name })
                  }
                />
              </li>
            ))}
          </ul>
          <section
            className="rounded-2xl border border-store-line bg-store-surface p-6"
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
      <ConfirmDialog
        open={Boolean(removeItem)}
        title="Məhsulu sil"
        description={`“${removeItem?.name ?? ''}” məhsulunu səbətdən silmək istəyirsiniz?`}
        confirmLabel="Məhsulu sil"
        destructive
        onCancel={() => setRemoveItem(null)}
        onConfirm={() => {
          if (removeItem) removeProduct(userId, removeItem.id);
          setRemoveItem(null);
        }}
      />
      <ConfirmDialog
        open={clearOpen}
        title="Səbəti boşalt"
        description="Səbətdəki bütün məhsulları silmək istəyirsiniz?"
        confirmLabel="Səbəti boşalt"
        destructive
        onCancel={() => setClearOpen(false)}
        onConfirm={() => {
          clearCart(userId);
          setClearOpen(false);
        }}
      />
    </main>
  );
}
