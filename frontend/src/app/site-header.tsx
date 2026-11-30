import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { AccountMenu } from './account-menu';
import { useAuthStore } from '../shared/auth/auth-store';
import { useCartItems } from '../shared/cart/cart-store';
import { ThemeToggle } from '../shared/theme/theme-toggle';
import { focusClass, storeContainerClass } from '../shared/ui/ui-classes';

const desktopLinkClass = `${focusClass} rounded-md px-2 py-2 text-sm hover:text-store-link`;
const mobileLinkClass = `${focusClass} flex min-h-10 items-center justify-center rounded-md border border-store-line text-sm`;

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
      <header className="relative z-50 border-b border-store-line bg-store-surface">
        <div
          className={`${storeContainerClass} flex min-h-18 items-center gap-4 md:min-h-20 justify-between`}
        >
          <button
            type="button"
            aria-label={menuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
            aria-expanded={menuOpen}
            aria-controls="store-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${focusClass} flex size-10 shrink-0 items-center justify-center rounded-md text-xl md:hidden`}
          >
            <span aria-hidden="true" className="text-base leading-none">
              {menuOpen ? '×' : '☰'}
            </span>
          </button>
          <Link
            to="/"
            onClick={closeMenu}
            className={`${focusClass}  text-base font-bold tracking-tight whitespace-nowrap md:mr-20 md:text-lg lg:mr-40`}
          >
            Mini mağaza
          </Link>
          <nav
            className="hidden items-center gap-3 md:flex"
            aria-label="Mağaza"
          >
            <Link to="/" className={desktopLinkClass}>
              Kataloq
            </Link>
            {userId && (
              <Link to="/orders/my" className={desktopLinkClass}>
                Sifarişlərim
              </Link>
            )}
          </nav>

          <div className=" flex items-center gap-2">
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
            <Link
              to="/cart"
              onClick={closeMenu}
              className={`${focusClass} flex min-h-10 items-center gap-3 rounded-lg bg-store-filters px-3 text-sm hover:text-store-link`}
            >
              Səbət
              <span className="min-w-4 text-center font-semibold tabular-nums">
                {itemCount}
              </span>
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className={`${desktopLinkClass} hidden md:block`}
              >
                Admin
              </Link>
            )}
            {userId ? (
              <AccountMenu />
            ) : (
              <Link
                to="/login"
                className={`${desktopLinkClass} hidden md:block`}
              >
                Giriş
              </Link>
            )}
          </div>
        </div>
        {menuOpen && (
          <nav
            id="store-mobile-menu"
            aria-label="Mobil menyu"
            className="absolute inset-x-0 top-full grid gap-2 border-b border-store-line bg-store-surface px-5 py-4 shadow-lg md:hidden"
          >
            {mobileLinks()}
            <div className="flex items-center justify-between rounded-md border border-store-line px-3 py-1 text-sm">
              <span>Qaranlıq rejim</span>
              <ThemeToggle />
            </div>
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
