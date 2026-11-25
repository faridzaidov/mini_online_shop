import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  stringifySearchWith,
} from '@tanstack/react-router';
import { useCallback } from 'react';
import {
  parseCatalogSearch,
  validateCatalogSearch,
  type CatalogSearch,
} from '../pages/catalog/model/catalog-search';
import { CatalogPage } from '../pages/catalog/page/catalog-page';
import { ProductDetailsPage } from '../pages/product-details/page/product-details-page';
import {
  buttonClass,
  containerClass,
  pageClass,
  pageTitleClass,
  textLinkClass,
} from '../shared/ui/ui-classes';

const rootRoute = createRootRoute({
  component: function Layout() {
    return (
      <>
        <header className="bg-store-deep py-4">
          <div className={containerClass}>
            <Link
              to="/"
              className="font-[720] text-store-wordmark focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-store-focus-light"
            >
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
      <main className={pageClass}>
        <h1 className={pageTitleClass}>Səhifə tapılmadı</h1>
        <Link to="/" className={textLinkClass}>
          Kataloqa qayıt
        </Link>
      </main>
    );
  },
  errorComponent: function RouteError() {
    return (
      <main className={pageClass} role="alert">
        <h1 className={pageTitleClass}>Səhifəni açmaq mümkün olmadı</h1>
        <button
          className={buttonClass}
          type="button"
          onClick={() => window.location.reload()}
        >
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

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  component: function ProductRoute() {
    const { productId } = productRoute.useParams();
    return <ProductDetailsPage productId={productId} />;
  },
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([catalogRoute, productRoute]),
  parseSearch: parseCatalogSearch,
  stringifySearch: stringifySearchWith(JSON.stringify),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
