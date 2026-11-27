import { focusClass } from '../../../../shared/ui/ui-classes';
import {
  orderStatuses,
  orderStatusLabels,
  type AdminOrder,
  type OrderStatusChange,
} from '../model/admin-orders-types';

interface OrderStatusSelectProps {
  order: AdminOrder;
  pending?: AdminOrder['status'];
  onStatusChange: (change: OrderStatusChange) => void;
}

export function OrderStatusSelect({
  order,
  pending,
  onStatusChange,
}: OrderStatusSelectProps) {
  return (
    <select
      aria-label={`Sifariş statusu ${order.id}`}
      disabled={pending !== undefined}
      aria-busy={pending !== undefined}
      className={`${focusClass} min-h-11 w-full rounded-lg border border-store-field bg-white px-3 py-2 text-sm disabled:bg-store-disabled disabled:text-store-disabled-ink`}
      value={pending ?? order.status}
      onChange={(event) => {
        const next = orderStatuses.find(
          (option) => option === event.currentTarget.value,
        );
        if (next && next !== order.status)
          onStatusChange({ id: order.id, status: next });
      }}
    >
      {orderStatuses.map((option) => (
        <option key={option} value={option}>
          {orderStatusLabels[option]}
        </option>
      ))}
    </select>
  );
}
