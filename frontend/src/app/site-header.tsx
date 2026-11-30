import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { AccountMenu } from './account-menu';
import { useAuthStore } from '../shared/auth/auth-store';
import { useCartItems } from '../shared/cart/cart-store';
import { focusClass, storeContainerClass } from '../shared/ui/ui-classes';

const desktopLinkClass = `${focusClass} rounded-md px-3 py-2 text-sm font-medium hover:text-store-link`;
const mobileLinkClass = `${focusClass} flex min-h-11 items-center rounded-lg px-4 text-sm font-medium hover:bg-store-filters`;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const userId = useAuthStore((state) => state.session?.user.id);
  const isAdmin = useAuthStore((state) => state.session?.user.role === 'ADMIN');
  const items = useCartItems(userId);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const closeMenu = () => setMenuOpen(false);

  function mobileLinks() {
    return (
      <>
        <Link
          to="/"
          activeOptions={{ exact: true }}
          activeProps={{
            className: 'border-store-accent bg-store-accent text-white',
          }}
          onClick={closeMenu}
          className={mobileLinkClass}
        >
          Kataloq
        </Link>
        {userId ? (
          <>
            <Link
              to="/orders/my"
              onClick={closeMenu}
              className={mobileLinkClass}
            >
              Sifarişlərim
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={closeMenu} className={mobileLinkClass}>
                Admin paneli
              </Link>
            )}
          </>
        ) : (
          <Link to="/login" onClick={closeMenu} className={mobileLinkClass}>
            Giriş
          </Link>
        )}
      </>
    );
  }

  return (
    <>
      <header className="relative z-50 border-b border-store-line bg-store-canvas">
        <div
          className={`${storeContainerClass} flex min-h-18 items-center gap-4 md:min-h-20 justify-between`}
        >
          <button
            type="button"
            aria-label={menuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
            aria-expanded={menuOpen}
            aria-controls="store-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${focusClass} pressable flex size-10 shrink-0 items-center justify-center rounded-lg text-xl md:hidden`}
          >
            <span aria-hidden="true" className="text-base leading-none">
              {menuOpen ? '×' : '☰'}
            </span>
          </button>
          <Link
            to="/"
            onClick={closeMenu}
            className={`${focusClass} whitespace-nowrap font-display text-2xl font-bold tracking-tight md:text-3xl`}
          >
            mini<span className="text-store-accent">.</span>
          </Link>
          <nav
            className="hidden flex-1 items-center justify-center gap-3 md:flex"
            aria-label="Mağaza"
          >
            <Link
              to="/"
              className={desktopLinkClass}
              activeOptions={{ exact: true }}
              activeProps={{
                className: 'text-store-accent underline underline-offset-8',
              }}
            >
              Kataloq
            </Link>
            {userId && (
              <Link
                to="/orders/my"
                className={desktopLinkClass}
                activeProps={{
                  className: 'text-store-accent underline underline-offset-8',
                }}
              >
                Sifarişlərim
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              onClick={closeMenu}
              className={`${focusClass} pressable flex min-h-10 items-center gap-3 rounded-lg bg-store-filters px-3 text-sm hover:text-store-link`}
            >
              Səbət
              <span className="min-w-4 text-center font-semibold tabular-nums">
                {itemCount}
              </span>
            </Link>
            {userId ? (
              <AccountMenu onOpen={closeMenu} />
            ) : (
              <Link
                to="/login"
                aria-label="Hesaba giriş"
                className={`${focusClass} pressable grid size-10 place-items-center rounded-lg border border-store-line bg-store-surface hover:bg-store-filters`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 20c.5-3.4 3.2-5.5 7-5.5s6.5 2.1 7 5.5" />
                </svg>
              </Link>
            )}
          </div>
        </div>
        {menuOpen && (
          <nav
            id="store-mobile-menu"
            aria-label="Mobil menyu"
            className="menu-enter absolute inset-x-0 top-full grid gap-1 border-b border-store-line bg-store-surface px-5 py-4 shadow-md md:hidden"
          >
            {mobileLinks()}
            <button
              type="button"
              className={`${mobileLinkClass} cursor-pointer`}
              onClick={closeMenu}
            >
              Bağla ×
            </button>
          </nav>
        )}
      </header>
      {menuOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Menyunu bağla"
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
        />
      )}
    </>
  );
}
