import { Link } from '@tanstack/react-router';
import { useAuthStore } from '../shared/auth/auth-store';
import { useCartItems } from '../shared/cart/cart-store';
import { Button } from '../shared/ui/button';
import { containerClass } from '../shared/ui/ui-classes';

const headerLink =
  'text-store-wordmark focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-store-focus-light';

export function SiteHeader() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const isAdmin = useAuthStore((state) => state.session?.user.role === 'ADMIN');
  const clearSession = useAuthStore((state) => state.clearSession);
  const items = useCartItems(userId);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <header className="bg-store-deep py-4">
      <div
        className={`${containerClass} flex flex-wrap items-center justify-between gap-3`}
      >
        <Link to="/" className={`${headerLink} font-[720]`}>
          Mini mağaza
        </Link>
        <nav
          className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold"
          aria-label="Hesab"
        >
          <Link
            to="/cart"
            className={`${headerLink} inline-flex items-center gap-1.5 hover:underline`}
          >
            Səbət{' '}
            <span className="min-w-6 rounded-full bg-store-filters px-1.5 text-center text-store-deep tabular-nums">
              {itemCount}
            </span>
          </Link>
          {userId ? (
            <>
              <Link to="/orders/my" className={`${headerLink} hover:underline`}>
                Sifarişlərim
              </Link>
              {isAdmin && (
                <Link
                  to="/admin/products"
                  className={`${headerLink} hover:underline`}
                >
                  Admin məhsulları
                </Link>
              )}
              <Button
                onClick={clearSession}
                className="focus-visible:outline-store-focus-light"
              >
                Çıxış
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className={`${headerLink} hover:underline`}>
                Giriş
              </Link>
              <Link to="/register" className={`${headerLink} hover:underline`}>
                Qeydiyyat
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
