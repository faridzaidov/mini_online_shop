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
  component: function Layout() {
    return (
      <>
        <SiteHeader />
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

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});
const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
});

function requireSession() {
  if (!useAuthStore.getState().session) {
    throw redirect({ to: '/login', replace: true });
  }
}

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  beforeLoad: requireSession,
  component: CartPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/checkout',
  beforeLoad: requireSession,
  component: lazyRouteComponent(
    () => import('../pages/checkout/page/checkout-page'),
    'CheckoutPage',
  ),
});

const myOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/orders/my',
  beforeLoad: requireSession,
  component: lazyRouteComponent(
    () => import('../pages/my-orders/page/my-orders-page'),
    'MyOrdersPage',
  ),
});

const AdminProductsPage = lazyRouteComponent(
  () => import('../pages/admin-products/page/admin-products-page'),
  'AdminProductsPage',
);

const adminProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/products',
  beforeLoad: () => {
    requireSession();
    return { isAdmin: useAuthStore.getState().session?.user.role === 'ADMIN' };
  },
  component: function AdminProductsRoute() {
    const { isAdmin } = adminProductsRoute.useRouteContext();
    if (isAdmin) return <AdminProductsPage />;

    return (
      <main className={pageClass}>
        <h1 className={pageTitleClass}>Giriş icazəniz yoxdur</h1>
        <Link to="/" className={textLinkClass}>
          Kataloqa qayıt
        </Link>
      </main>
    );
  },
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    catalogRoute,
    productRoute,
    loginRoute,
    registerRoute,
    cartRoute,
    checkoutRoute,
    myOrdersRoute,
    adminProductsRoute,
  ]),
  parseSearch: parseCatalogSearch,
  stringifySearch: stringifySearchWith(JSON.stringify),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
