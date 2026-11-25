import { useQuery } from '@tanstack/react-query';
import {
  functionalUpdate,
  type OnChangeFn,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import { adminOrdersQueryKey, fetchAdminOrders } from '../api/admin-orders-api';
import {
  orderSortFields,
  orderStatuses,
  type AdminOrderParams,
} from './admin-orders-types';

export function useAdminOrders() {
  const [params, setParams] = useState<AdminOrderParams>({
    page: 1,
    pageSize: 10,
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const sorting = [{ id: params.sortBy, desc: params.sortOrder === 'desc' }];
  const query = useQuery({
    queryKey: [...adminOrdersQueryKey, params],
    queryFn: ({ signal }) => fetchAdminOrders(params, signal),
    retry: false,
  });

  const lastPage = query.data
    ? Math.max(1, Math.ceil(query.data.total / query.data.pageSize))
    : params.page;
  if (params.page > lastPage) setParams({ ...params, page: lastPage });

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    const [sort] = functionalUpdate(updater, sorting);
    const sortBy = orderSortFields.find((field) => field === sort?.id);
    if (sortBy)
      setParams((current) => ({
        ...current,
        page: 1,
        sortBy,
        sortOrder: sort.desc ? 'desc' : 'asc',
      }));
  };

  function setStatus(value: string) {
    const status = orderStatuses.find((option) => option === value) ?? '';
    setParams((current) => ({ ...current, page: 1, status }));
  }

  return {
    query,
    sorting,
    onSortingChange,
    status: params.status,
    setStatus,
    setPage: (page: number) => setParams((current) => ({ ...current, page })),
  };
}
