import { Link, Outlet } from '@tanstack/react-router';
import { useState } from 'react';
import { AccountMenu } from '../../app/account-menu';
import { containerClass, headerLinkClass } from '../../shared/ui/ui-classes';

const navLinkClass = `${headerLinkClass} inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium hover:bg-store-filters hover:text-store-link`;

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const links = (
    <>
      <Link
        to="/admin/statistics"
        onClick={closeMenu}
        className={navLinkClass}
        activeProps={{
          className: 'bg-store-filters font-semibold text-store-link',
        }}
      >
        Statistika
      </Link>
      <Link
        to="/admin/products"
        onClick={closeMenu}
        className={navLinkClass}
        activeProps={{
          className: 'bg-store-filters font-semibold text-store-link',
        }}
      >
        Məhsullar
      </Link>
      <Link
        to="/admin/orders"
        onClick={closeMenu}
        className={navLinkClass}
        activeProps={{
          className: 'bg-store-filters font-semibold text-store-link',
        }}
      >
        Sifarişlər
      </Link>
    </>
  );

  return (
    <>
      <header className="relative z-50 border-b border-store-line bg-store-canvas">
        <div
          className={`${containerClass} relative flex min-h-18 items-center justify-between gap-4`}
        >
          <Link
            to="/"
            className={`${headerLinkClass} flex items-baseline gap-3 whitespace-nowrap`}
          >
            <span className="font-display text-2xl font-bold">
              mini<span className="text-store-accent">.</span>
            </span>
            <span className="text-xs font-medium tracking-wide text-store-muted">
              İdarəetmə
            </span>
          </Link>
          <nav
            aria-label="Admin paneli"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex"
          >
            {links}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <AccountMenu />
            <button
              type="button"
              aria-label={menuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
              aria-expanded={menuOpen}
              aria-controls="admin-mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className={`${headerLinkClass} pressable inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-store-line text-xl lg:hidden`}
            >
              <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="admin-mobile-menu"
            aria-label="Mobil admin menyusu"
            className={`${containerClass} menu-enter absolute inset-x-0 top-full grid gap-2 border-t border-store-line bg-store-surface py-4 shadow-md lg:hidden`}
          >
            {links}
          </nav>
        )}
      </header>
      {menuOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Menyunu bağla"
          onClick={closeMenu}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}
      <Outlet />
    </>
  );
}
