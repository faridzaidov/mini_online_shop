import { Link, Outlet } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../../shared/auth/auth-store';
import { ThemeToggle } from '../../shared/theme/theme-toggle';
import { Button } from '../../shared/ui/button';
import { containerClass, headerLinkClass } from '../../shared/ui/ui-classes';

const navLinkClass = `${headerLinkClass} inline-flex min-h-11 items-center hover:text-store-link`;

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const clearSession = useAuthStore((state) => state.clearSession);
  const closeMenu = () => setMenuOpen(false);
  const links = (
    <>
      <Link
        to="/admin/statistics"
        onClick={closeMenu}
        className={navLinkClass}
        activeProps={{
          className: 'font-bold text-store-link underline underline-offset-4',
        }}
      >
        Statistika
      </Link>
      <Link
        to="/admin/products"
        onClick={closeMenu}
        className={navLinkClass}
        activeProps={{
          className: 'font-bold text-store-link underline underline-offset-4',
        }}
      >
        Məhsullar
      </Link>
      <Link
        to="/admin/orders"
        onClick={closeMenu}
        className={navLinkClass}
        activeProps={{
          className: 'font-bold text-store-link underline underline-offset-4',
        }}
      >
        Sifarişlər
      </Link>
      <Link to="/" onClick={closeMenu} className={navLinkClass}>
        Mağazaya qayıt
      </Link>
      <Button
        onClick={() => {
          closeMenu();
          clearSession();
        }}
      >
        Çıxış
      </Button>
    </>
  );

  return (
    <>
      <header className="border-b border-store-line bg-store-surface">
        <div
          className={`${containerClass} flex min-h-16 items-center justify-between gap-4`}
        >
          <span className="text-lg font-extrabold tracking-tight">
            Admin paneli
          </span>
          <div className="flex items-center gap-3">
            <nav
              aria-label="Admin paneli"
              className="hidden items-center gap-6 text-sm font-semibold lg:flex"
            >
              {links}
            </nav>
            <ThemeToggle />
            <button
              type="button"
              aria-label={menuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
              aria-expanded={menuOpen}
              aria-controls="admin-mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className={`${headerLinkClass} inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-store-line text-xl lg:hidden`}
            >
              <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="admin-mobile-menu"
            aria-label="Mobil admin menyusu"
            className={`${containerClass} grid justify-items-start gap-2 border-t border-store-line pb-4 text-sm font-semibold lg:hidden`}
          >
            {links}
          </nav>
        )}
      </header>
      <Outlet />
    </>
  );
}
