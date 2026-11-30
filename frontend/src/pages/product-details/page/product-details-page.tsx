import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ProductImage } from '../../../shared/products/product-image';
import { formatProductPrice } from '../../../shared/products/product-price';
import { Loader } from '../../../shared/ui/loader';
import {
  badgeClass,
  buttonClass,
  pageClass,
  pageTitleClass,
  priceClass,
  statusClass,
  textLinkClass,
  titleClass,
} from '../../../shared/ui/ui-classes';
import { fetchProduct } from '../api/product-details-api';
import { AddToCart } from '../components/add-to-cart';

export function ProductDetailsPage({ productId }: { productId: string }) {
  const productQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: ({ signal }) => fetchProduct(productId, signal),
    retry: false,
  });

  if (productQuery.isPending) {
    return (
      <main className={pageClass}>
        <Loader label="Məhsul yüklənir…" />
      </main>
    );
  }

  if (productQuery.isError) {
    return (
      <main className={pageClass}>
        <div className={statusClass} role="alert">
          <p>Məhsulu yükləmək mümkün olmadı.</p>
          <button
            className={buttonClass}
            type="button"
            onClick={() => void productQuery.refetch()}
          >
            Yenidən yoxla
          </button>
          <Link to="/" className={textLinkClass}>
            Kataloqa qayıt
          </Link>
        </div>
      </main>
    );
  }

  const product = productQuery.data;
  if (!product) {
    return (
      <main className={pageClass}>
        <h1 className={pageTitleClass}>Məhsul tapılmadı</h1>
        <Link to="/" className={textLinkClass}>
          Kataloqa qayıt
        </Link>
      </main>
    );
  }

  return (
    <main className={pageClass}>
      <Link to="/" className={textLinkClass}>
        Kataloqa qayıt
      </Link>
      <div className="mt-5 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 md:gap-10">
        <ProductImage
          imageUrl={product.imageUrl}
          name={product.name}
          className="aspect-4/5 overflow-hidden rounded-2xl border border-store-line bg-store-image [&>img]:p-6"
        />
        <div className="wrap-anywhere">
          <h1 className={`${titleClass} mb-3 text-3xl lg:text-[44px]`}>
            {product.name}
          </h1>
          <p className={`${priceClass} text-2xl leading-9`}>
            {formatProductPrice(product.price)}
          </p>
          {product.description && (
            <p className="my-4 whitespace-pre-line">{product.description}</p>
          )}
          <p className={`${badgeClass} my-4 bg-store-filters text-store-muted`}>
            {product.stock === 0
              ? 'Stokda yoxdur'
              : `Stokda ${product.stock} ədəd var`}
          </p>
          <AddToCart key={product.id} product={product} />
        </div>
      </div>
    </main>
  );
}
