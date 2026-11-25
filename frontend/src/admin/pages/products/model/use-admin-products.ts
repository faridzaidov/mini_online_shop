import { useQuery } from '@tanstack/react-query';
import {
  functionalUpdate,
  type OnChangeFn,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import { fetchAdminProducts } from '../api/admin-products-api';
import { sortFields, type ProductListParams } from './admin-product-types';

export function useAdminProducts() {
  const [params, setParams] = useState<ProductListParams>({
    page: 1,
    pageSize: 10,
    sortBy: 'name',
    sortOrder: 'asc',
  });
  const sorting = [{ id: params.sortBy, desc: params.sortOrder === 'desc' }];
  const query = useQuery({
    queryKey: ['admin-products', params],
    queryFn: ({ signal }) => fetchAdminProducts(params, signal),
    retry: false,
  });

  const lastPage = query.data
    ? Math.max(1, Math.ceil(query.data.total / query.data.pageSize))
    : params.page;
  if (params.page > lastPage) setParams({ ...params, page: lastPage });

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    const [sort] = functionalUpdate(updater, sorting);
    const sortBy = sortFields.find((field) => field === sort?.id);
    if (sortBy)
      setParams((current) => ({
        ...current,
        page: 1,
        sortBy,
        sortOrder: sort.desc ? 'desc' : 'asc',
      }));
  };

  return {
    query,
    sorting,
    onSortingChange,
    setPage: (page: number) => setParams((current) => ({ ...current, page })),
  };
}
