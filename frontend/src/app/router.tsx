import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Link,
  Outlet,
  redirect,
  stringifySearchWith,
} from '@tanstack/react-router';
import { useCallback } from 'react';
import { AdminLayout } from '../admin/layout/admin-layout';
import { CartPage } from '../pages/cart/page/cart-page';
import {
  parseCatalogSearch,
  validateCatalogSearch,
  type CatalogSearch,
} from '../pages/catalog/model/catalog-search';
import { CatalogPage } from '../pages/catalog/page/catalog-page';
import { LoginPage } from '../pages/login/page/login-page';
import { ProductDetailsPage } from '../pages/product-details/page/product-details-page';
import { RegisterPage } from '../pages/register/page/register-page';
import { useAuthStore } from '../shared/auth/auth-store';
import {
  buttonClass,
  pageClass,
  pageTitleClass,
  textLinkClass,
} from '../shared/ui/ui-classes';
import { SiteHeader } from './site-header';

const rootRoute = createRootRoute({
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

const storeRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'store',
  component: function StoreLayout() {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <div className="flex-1">
          <Outlet />
        </div>
        <footer className="mx-auto flex w-full max-w-7xl flex-wrap justify-between gap-2 border-t border-store-line px-5 py-8 text-xs text-store-muted sm:px-8 lg:px-16">
          <span>© 2026 mini.</span>
          <span>Sadə seçim. Rahat alış-veriş.</span>
        </footer>
      </div>
    );
  },
});

const catalogRoute = createRoute({
  getParentRoute: () => storeRoute,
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
  getParentRoute: () => storeRoute,
  path: '/products/$productId',
  component: function ProductRoute() {
    const { productId } = productRoute.useParams();
    return <ProductDetailsPage productId={productId} />;
  },
});

const loginRoute = createRoute({
  getParentRoute: () => storeRoute,
  path: '/login',
  beforeLoad: () => {
    if (useAuthStore.getState().session) {
      throw redirect({ to: '/', replace: true });
    }
  },
  component: LoginPage,
});
const registerRoute = createRoute({
  getParentRoute: () => storeRoute,
  path: '/register',
  component: RegisterPage,
});

function requireSession() {
  if (!useAuthStore.getState().session) {
    throw redirect({ to: '/login', replace: true });
  }
}

const cartRoute = createRoute({
  getParentRoute: () => storeRoute,
  path: '/cart',
  beforeLoad: requireSession,
  component: CartPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => storeRoute,
  path: '/checkout',
  beforeLoad: requireSession,
  component: lazyRouteComponent(
    () => import('../pages/checkout/page/checkout-page'),
    'CheckoutPage',
  ),
});

const myOrdersRoute = createRoute({
  getParentRoute: () => storeRoute,
  path: '/orders/my',
  beforeLoad: requireSession,
  component: lazyRouteComponent(
    () => import('../pages/my-orders/page/my-orders-page'),
    'MyOrdersPage',
  ),
});

class AdminAccessDenied extends Error {}

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  beforeLoad: () => {
    requireSession();
    if (useAuthStore.getState().session?.user.role !== 'ADMIN') {
      throw new AdminAccessDenied('Giriş icazəniz yoxdur');
    }
  },
  component: AdminLayout,
  errorComponent: function AdminRouteError({ error }) {
    if (!(error instanceof AdminAccessDenied)) throw error;

    return (
      <main className={pageClass}>
        <h1 className={pageTitleClass}>{error.message}</h1>
        <Link to="/" className={textLinkClass}>
          Kataloqa qayıt
        </Link>
      </main>
    );
  },
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/admin/statistics', replace: true });
  },
});

const adminStatisticsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'statistics',
  component: lazyRouteComponent(
    () => import('../admin/pages/statistics/page/admin-statistics-page'),
    'AdminStatisticsPage',
  ),
});

const adminProductsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'products',
  component: lazyRouteComponent(
    () => import('../admin/pages/products/page/admin-products-page'),
    'AdminProductsPage',
  ),
});

const adminOrdersRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'orders',
  component: lazyRouteComponent(
    () => import('../admin/pages/orders/page/admin-orders-page'),
    'AdminOrdersPage',
  ),
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    storeRoute.addChildren([
      catalogRoute,
      productRoute,
      loginRoute,
      registerRoute,
      cartRoute,
      checkoutRoute,
      myOrdersRoute,
    ]),
    adminRoute.addChildren([
      adminIndexRoute,
      adminStatisticsRoute,
      adminProductsRoute,
      adminOrdersRoute,
    ]),
  ]),
  parseSearch: parseCatalogSearch,
  stringifySearch: stringifySearchWith(JSON.stringify),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
