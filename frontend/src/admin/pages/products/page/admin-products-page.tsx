import { useCallback, useState } from 'react';
import type { Product } from '../../../../shared/products/product';
import { Button } from '../../../../shared/ui/button';
import { Loader } from '../../../../shared/ui/loader';
import { Pagination } from '../../../../shared/ui/pagination';
import { showToast } from '../../../../shared/ui/toast';
import {
  pageClass,
  pageTitleClass,
  statusClass,
} from '../../../../shared/ui/ui-classes';
import { ProductDelete } from '../components/product-delete';
import { ProductForm } from '../components/product-form';
import { ProductsTable } from '../components/products-table';
import { useAdminProducts } from '../model/use-admin-products';

type ProductDialogState =
  { kind: 'create' } | { kind: 'edit' | 'delete'; product: Product };

export function AdminProductsPage() {
  const { query, sorting, onSortingChange, setPage } = useAdminProducts();
  const [dialog, setDialog] = useState<ProductDialogState | null>(null);
  const openEdit = useCallback(
    (product: Product) => setDialog({ kind: 'edit', product }),
    [],
  );
  const openDelete = useCallback(
    (product: Product) => setDialog({ kind: 'delete', product }),
    [],
  );
  const dismiss = () => setDialog(null);

  function onSuccess(message: string) {
    dismiss();
    showToast(message);
  }

  return (
    <main className={pageClass}>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <h1 className={pageTitleClass}>Admin məhsulları</h1>
        <Button className="mb-4" onClick={() => setDialog({ kind: 'create' })}>
          Məhsul əlavə et
        </Button>
      </div>
      {query.isPending ? (
        <Loader label="Məhsullar yüklənir…" />
      ) : query.isError ? (
        <div role="alert" className={statusClass}>
          <p>Məhsulları yükləmək mümkün olmadı.</p>
          <Button
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Yenidən yoxla
          </Button>
        </div>
      ) : query.data.items.length === 0 ? (
        <p className={statusClass}>Məhsul yoxdur.</p>
      ) : (
        <>
          <ProductsTable
            data={query.data}
            sorting={sorting}
            onSortingChange={onSortingChange}
            onEdit={openEdit}
            onDelete={openDelete}
          />
          <Pagination
            page={query.data.page}
            pageSize={query.data.pageSize}
            total={query.data.total}
            disabled={query.isFetching}
            onPageChange={setPage}
            ariaLabel="Admin məhsul səhifələri"
          />
        </>
      )}
      {dialog?.kind === 'delete' ? (
        <ProductDelete
          product={dialog.product}
          onDismiss={dismiss}
          onSuccess={onSuccess}
        />
      ) : dialog ? (
        <ProductForm
          product={dialog.kind === 'edit' ? dialog.product : undefined}
          onDismiss={dismiss}
          onSuccess={onSuccess}
        />
      ) : null}
    </main>
  );
}
