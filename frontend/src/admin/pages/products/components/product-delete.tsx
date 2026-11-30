import type { Product } from '../../../../shared/products/product';
import { Button } from '../../../../shared/ui/button';
import { useProductMutation } from '../model/use-product-mutation';
import { ProductDialog } from './product-dialog';

interface ProductDeleteProps {
  product: Product;
  onDismiss: () => void;
  onSuccess: (message: string) => void;
}

export function ProductDelete({
  product,
  onDismiss,
  onSuccess,
}: ProductDeleteProps) {
  const { mutateAsync, isPending, error } = useProductMutation();

  async function confirm() {
    try {
      await mutateAsync({ kind: 'delete', id: product.id });
    } catch {
      return;
    }
    onSuccess('Məhsul silindi');
  }

  return (
    <ProductDialog
      title="Məhsulu sil"
      pending={isPending}
      onDismiss={onDismiss}
    >
      <p className="wrap-anywhere">
        <strong>{product.name}</strong> məhsulunu silmək istəyirsiniz?
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          className="!bg-store-surface !text-store-link ring-1 ring-inset ring-store-line hover:!bg-store-filters"
          disabled={isPending}
          onClick={onDismiss}
        >
          Ləğv et
        </Button>
        <Button disabled={isPending} onClick={() => void confirm()}>
          {isPending ? 'Silinir…' : 'Sil'}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-store-error">
          {error}
        </p>
      )}
    </ProductDialog>
  );
}
