import { Link } from '@tanstack/react-router';
import { ProductImage } from '../../../shared/products/product-image';
import { formatProductPrice } from '../../../shared/products/product-price';
import type { Product } from '../../../shared/products/product';
import { focusClass, titleClass } from '../../../shared/ui/ui-classes';

export function CatalogHero({ product }: { product?: Product }) {
  return (
    <section className="mb-10 grid grid-cols-1 overflow-hidden rounded-3xl bg-store-filters md:grid-cols-2">
      <div className="flex min-w-0 flex-col items-start justify-center px-7 py-8 sm:px-10 md:py-10 lg:px-14">
        <p className="text-xs font-semibold tracking-[0.18em] text-store-accent uppercase">
          Mini mağaza • Seçilmiş məhsullar
        </p>
        <h1 className={`${titleClass} mt-4 max-w-lg text-3xl sm:text-5xl`}>
          Gündəlik həyat üçün yaxşı seçimlər.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-store-muted sm:text-base">
          Evdə, işdə və yolda istifadə edəcəyiniz əşyaları rahatlıqla kəşf edin.
        </p>
        {product && (
          <Link
            to="/products/$productId"
            params={{ productId: product.id }}
            className={`${focusClass} mt-5 inline-flex min-h-11 items-center gap-3 border-b border-store-ink text-sm font-semibold text-store-ink hover:border-store-accent hover:text-store-accent`}
          >
            Seçilmiş məhsula bax <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
      <div className="relative min-h-52 min-w-0 overflow-hidden bg-store-image md:min-h-full">
        {product ? (
          <>
            <ProductImage
              imageUrl={product.imageUrl}
              name={product.name}
              loading="eager"
              className="absolute inset-0 size-full min-w-0 bg-store-image [&>img]:p-6 sm:[&>img]:p-10"
            />
            <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-store-line bg-store-surface/95 px-4 py-3 backdrop-blur-sm sm:right-6 sm:bottom-6 sm:left-6">
              <p className="text-xs text-store-muted">Seçilmiş məhsul</p>
              <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="min-w-0 font-semibold wrap-anywhere">
                  {product.name}
                </p>
                <p className="shrink-0 text-sm font-bold tabular-nums">
                  {formatProductPrice(product.price)}
                </p>
              </div>
            </div>
          </>
        ) : (
          <span
            aria-hidden="true"
            className="grid h-full place-items-center font-display text-8xl text-store-muted/25"
          >
            mini.
          </span>
        )}
      </div>
    </section>
  );
}
