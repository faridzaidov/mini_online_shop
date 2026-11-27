import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../shared/auth/auth-store';
import { useCartItems } from '../shared/cart/cart-store';
import { Button } from '../shared/ui/button';
import { containerClass, headerLinkClass } from '../shared/ui/ui-classes';

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const userId = useAuthStore((state) => state.session?.user.id);
  const isAdmin = useAuthStore((state) => state.session?.user.role === 'ADMIN');
  const clearSession = useAuthStore((state) => state.clearSession);
  const items = useCartItems(userId);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const closeMenu = () => setMenuOpen(false);

  const cartLink = (
    <Link
      to="/cart"
      onClick={closeMenu}
      className={`${headerLinkClass} inline-flex min-h-11 items-center gap-2 font-semibold hover:text-store-accent`}
    >
      Səbət
      <span className="min-w-6 rounded-full bg-store-filters px-1.5 text-center text-xs leading-6 text-store-accent tabular-nums">
        {itemCount}
      </span>
    </Link>
  );
  const accountLinks = userId ? (
    <>
      <Link
        to="/orders/my"
        onClick={closeMenu}
        className={`${headerLinkClass} hover:text-store-accent`}
      >
        Sifarişlərim
      </Link>
      {isAdmin && (
        <Link
          to="/admin"
          onClick={closeMenu}
          className={`${headerLinkClass} hover:text-store-accent`}
        >
          Admin paneli
        </Link>
      )}
      <Button
        onClick={() => {
          closeMenu();
          clearSession();
        }}
      >
        Çıxış
      </Button>
    </>
  ) : (
    <>
      <Link
        to="/login"
        onClick={closeMenu}
        className={`${headerLinkClass} hover:text-store-accent`}
      >
        Giriş
      </Link>
      <Link
        to="/register"
        onClick={closeMenu}
        className={`${headerLinkClass} hover:text-store-accent`}
      >
        Qeydiyyat
      </Link>
    </>
  );

  return (
    <header className="border-b border-store-line bg-white">
      <div
        className={`${containerClass} flex min-h-16 items-center justify-between gap-4`}
      >
        <Link
          to="/"
          onClick={closeMenu}
          className={`${headerLinkClass} text-lg font-extrabold tracking-tight`}
        >
          Mini mağaza
        </Link>
        <nav
          className="hidden items-center gap-6 text-sm font-semibold md:flex"
          aria-label="Hesab"
        >
          {cartLink}
          {accountLinks}
        </nav>
        <div className="flex items-center gap-3 md:hidden">
          {cartLink}
          <button
            type="button"
            aria-label={menuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
            aria-expanded={menuOpen}
            aria-controls="store-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${headerLinkClass} inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-store-line text-xl`}
          >
            <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          id="store-mobile-menu"
          aria-label="Mobil menyu"
          className={`${containerClass} grid gap-4 border-t border-store-line py-4 text-sm font-semibold md:hidden`}
        >
          {accountLinks}
        </nav>
      )}
    </header>
  );
}
