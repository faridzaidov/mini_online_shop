import type { ComponentProps } from 'react';
import { focusClass } from './ui-classes';

interface SelectProps extends ComponentProps<'select'> {
  variant?: 'catalog';
}

export function Select({ variant, className = '', ...props }: SelectProps) {
  const variantClass =
    variant === 'catalog'
      ? 'min-h-[48px] border-store-line text-[14px]'
      : 'min-h-[44px] border-store-field';

  return (
    <select
      {...props}
      className={`${focusClass} select-control rounded-[8px] border bg-store-surface pr-[44px] pl-[12px] ${variantClass} ${className}`}
    />
  );
}
