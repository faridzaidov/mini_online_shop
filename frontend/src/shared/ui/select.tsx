import type { ComponentProps } from 'react';
import { fieldClass } from './ui-classes';

interface SelectProps extends ComponentProps<'select'> {
  variant?: 'catalog';
}

export function Select({ variant, className = '', ...props }: SelectProps) {
  const variantClass = variant === 'catalog' ? 'min-h-12' : '';

  return (
    <select
      {...props}
      className={`${fieldClass} select-control appearance-none pr-11 text-sm ${variantClass} ${className}`}
    />
  );
}
