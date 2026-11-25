import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ProductImage } from '../../../shared/products/product-image';
import { formatProductPrice } from '../../../shared/products/product-price';
import {
  buttonClass,
  pageClass,
  pageTitleClass,
  priceClass,
  statusClass,
  textLinkClass,
  titleClass,
} from '../../../shared/ui/ui-classes';
import { fetchProduct } from '../api/product-details-api';
import { QuantityPicker } from '../components/quantity-picker';

export function ProductDetailsPage({ productId }: { productId: string }) {
  const productQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: ({ signal }) => fetchProduct(productId, signal),
    retry: false,
  });

  if (productQuery.isPending) {
    return (
      <main className={pageClass}>
        <p className={`${statusClass} mb-4`} role="status">
          Məhsul yüklənir…
        </p>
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
      <div className="mt-5 grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)] items-start gap-[clamp(1.25rem,4vw,3.5rem)] [@media(max-width:36rem)]:grid-cols-1">
        <ProductImage
          imageUrl={product.imageUrl}
          name={product.name}
          className="overflow-hidden rounded-[0.875rem] border border-store-line"
        />
        <div className="wrap-anywhere">
          <h1
            className={`${titleClass} mb-3 text-[length:clamp(2.25rem,5vw,3.5rem)]`}
          >
            {product.name}
          </h1>
          <p className={`${priceClass} text-2xl/[1.5]`}>
            {formatProductPrice(product.price)}
          </p>
          {product.description && (
            <p className="my-4 whitespace-pre-line">{product.description}</p>
          )}
          <p className="my-4 font-[650] text-store-muted">
            {product.stock === 0
              ? 'Stokda yoxdur'
              : `Stokda ${product.stock} ədəd var`}
          </p>
          <QuantityPicker key={product.id} stock={product.stock} />
          <button className={buttonClass} type="button" disabled>
            Səbətə əlavə et
          </button>
        </div>
      </div>
    </main>
  );
}
