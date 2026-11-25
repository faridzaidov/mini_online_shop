import type { ComponentProps } from 'react';
import { buttonClass } from './ui-classes';

export function Button({
  type = 'button',
  className = '',
  ...props
}: ComponentProps<'button'>) {
  return (
    <button {...props} type={type} className={`${buttonClass} ${className}`} />
  );
}
