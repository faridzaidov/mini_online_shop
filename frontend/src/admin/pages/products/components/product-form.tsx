import { revalidateLogic, useForm } from '@tanstack/react-form';
import type { Product } from '../../../../shared/products/product';
import { Button } from '../../../../shared/ui/button';
import { Input } from '../../../../shared/ui/input';
import {
  adminProductSchema,
  type AdminProductFormValues,
} from '../model/admin-product-schema';
import { useProductMutation } from '../model/use-product-mutation';
import { ProductDialog } from './product-dialog';

const fields = [
  { name: 'name', label: 'Ad' },
  { name: 'price', label: 'Qiymət', inputMode: 'decimal' },
  { name: 'stock', label: 'Stok', inputMode: 'numeric' },
  { name: 'category', label: 'Kateqoriya' },
  { name: 'description', label: 'Təsvir' },
  { name: 'imageUrl', label: 'Şəkil linki', type: 'url' },
] as const;

interface ProductFormProps {
  product?: Product;
  onDismiss: () => void;
  onSuccess: (message: string) => void;
}

export function ProductForm({
  product,
  onDismiss,
  onSuccess,
}: ProductFormProps) {
  const { mutateAsync, isPending, error } = useProductMutation();
  const values: AdminProductFormValues = {
    name: product?.name ?? '',
    price: product?.price ?? '',
    stock: String(product?.stock ?? ''),
    category: product?.category ?? '',
    description: product?.description ?? '',
    imageUrl: product?.imageUrl ?? '',
  };
  const form = useForm({
    defaultValues: values,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: adminProductSchema },
    onSubmit: async ({ value }) => {
      const input = adminProductSchema.parse(value);
      try {
        await mutateAsync(
          product
            ? { kind: 'update', id: product.id, input }
            : { kind: 'create', input },
        );
      } catch {
        return;
      }
      onSuccess(product ? 'Məhsul yeniləndi' : 'Məhsul əlavə olundu');
    },
  });

  return (
    <ProductDialog
      title={product ? 'Məhsulu redaktə et' : 'Məhsul əlavə et'}
      pending={isPending}
      onDismiss={onDismiss}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <fieldset className="grid gap-3" disabled={isPending}>
          {fields.map(({ name, ...props }) => (
            <form.Field key={name} name={name}>
              {(field) => (
                <Input
                  {...props}
                  name={name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(event.currentTarget.value)
                  }
                  error={field.state.meta.errors[0]?.message}
                />
              )}
            </form.Field>
          ))}
          <div className="mt-2 flex flex-wrap gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saxlanılır…' : 'Saxla'}
            </Button>
            <Button
              className="!bg-store-surface !text-store-link ring-1 ring-inset ring-store-line hover:!bg-store-filters"
              onClick={onDismiss}
            >
              Ləğv et
            </Button>
          </div>
        </fieldset>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-store-error">
          {error}
        </p>
      )}
    </ProductDialog>
  );
}
