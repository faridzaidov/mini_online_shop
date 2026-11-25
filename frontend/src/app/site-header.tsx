import { Link } from '@tanstack/react-router';
import { useAuthStore } from '../shared/auth/auth-store';
import { Button } from '../shared/ui/button';
import { containerClass } from '../shared/ui/ui-classes';

const headerLink =
  'text-store-wordmark focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-store-focus-light';

export function SiteHeader() {
  const signedIn = useAuthStore((state) => state.session !== null);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <header className="bg-store-deep py-4">
      <div
        className={`${containerClass} flex flex-wrap items-center justify-between gap-3`}
      >
        <Link to="/" className={`${headerLink} font-[720]`}>
          Mini mağaza
        </Link>
        <nav
          className="flex items-center gap-4 text-sm font-semibold"
          aria-label="Hesab"
        >
          {signedIn ? (
            <Button
              onClick={clearSession}
              className="focus-visible:outline-store-focus-light"
            >
              Çıxış
            </Button>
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
