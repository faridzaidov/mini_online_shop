import { Link, Outlet } from '@tanstack/react-router';
import { useAuthStore } from '../../shared/auth/auth-store';
import { Button } from '../../shared/ui/button';
import { containerClass, headerLinkClass } from '../../shared/ui/ui-classes';

const adminLinkClass = `${headerLinkClass} hover:underline`;

export function AdminLayout() {
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <>
      <header className="bg-store-deep py-4 text-store-wordmark">
        <div
          className={`${containerClass} flex flex-wrap items-center justify-between gap-3`}
        >
          <span className="font-[720]">Admin paneli</span>
          <nav
            aria-label="Admin paneli"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold"
          >
            <Link
              to="/admin/products"
              className={adminLinkClass}
              activeProps={{ className: 'underline underline-offset-4' }}
            >
              Məhsullar
            </Link>
            <Link
              to="/admin/orders"
              className={adminLinkClass}
              activeProps={{ className: 'underline underline-offset-4' }}
            >
              Sifarişlər
            </Link>
            <Link to="/" className={adminLinkClass}>
              Mağazaya qayıt
            </Link>
            <Button
              onClick={clearSession}
              className="focus-visible:outline-store-focus-light"
            >
              Çıxış
            </Button>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  );
}
