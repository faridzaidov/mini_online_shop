import type { ComponentProps } from 'react';
import { focusClass } from './ui-classes';

interface SelectProps extends ComponentProps<'select'> {
  variant?: 'catalog';
}

export function Select({ variant, className = '', ...props }: SelectProps) {
  const variantClass =
    variant === 'catalog'
      ? 'min-h-12 border-store-line text-sm'
      : 'min-h-11 border-store-field';

  return (
    <select
      {...props}
      className={`${focusClass} select-control rounded-lg border bg-store-surface pr-11 pl-3 ${variantClass} ${className}`}
    />
  );
}
