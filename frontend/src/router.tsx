import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  stringifySearchWith,
} from '@tanstack/react-router';
import { useCallback } from 'react';
import { CatalogPage } from './catalog/catalog-page';
import {
  parseCatalogSearch,
  validateCatalogSearch,
  type CatalogSearch,
} from './catalog/catalog-search';

const rootRoute = createRootRoute({
  component: function Layout() {
    return (
      <>
        <header className="site-header">
          <div className="container">
            <Link to="/" className="wordmark">
              Mini mağaza
            </Link>
          </div>
        </header>
        <Outlet />
      </>
    );
  },
  notFoundComponent: function NotFound() {
    return (
      <main className="container route-status">
        <h1>Səhifə tapılmadı</h1>
        <Link to="/">Kataloqa qayıt</Link>
      </main>
    );
  },
  errorComponent: function RouteError() {
    return (
      <main className="container route-status" role="alert">
        <h1>Səhifəni açmaq mümkün olmadı</h1>
        <button type="button" onClick={() => window.location.reload()}>
          Səhifəni yenilə
        </button>
      </main>
    );
  },
});

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: validateCatalogSearch,
  component: function CatalogRoute() {
    const search = catalogRoute.useSearch();
    const navigate = catalogRoute.useNavigate();
    const changeSearch = useCallback(
      (next: CatalogSearch) => {
        void navigate({ search: next });
      },
      [navigate],
    );

    return <CatalogPage search={search} onSearchChange={changeSearch} />;
  },
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([catalogRoute]),
  parseSearch: parseCatalogSearch,
  stringifySearch: stringifySearchWith(JSON.stringify),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
