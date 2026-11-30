import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { ApiError } from '../api/api-client';
import { Button } from '../ui/button';
import { pageClass, textLinkClass, titleClass } from '../ui/ui-classes';

interface AuthFormProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  alternateLabel: string;
  alternateLink: string;
  alternateTo: '/login' | '/register';
  pendingLabel: string;
  pending: boolean;
  error: Error | null;
  onSubmit: () => void;
  children: ReactNode;
}

export function AuthForm({
  title,
  subtitle,
  submitLabel,
  alternateLabel,
  alternateLink,
  alternateTo,
  pendingLabel,
  pending,
  error,
  onSubmit,
  children,
}: AuthFormProps) {
  return (
    <main className={pageClass}>
      <div className="mx-auto max-w-md rounded-3xl border border-store-line bg-store-surface p-7 sm:p-10">
        <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-store-accent uppercase">
          Mini hesab
        </p>
        <h1 className={`${titleClass} text-4xl`}>{title}</h1>
        <p className="mt-3 mb-8 text-sm leading-6 text-store-muted">
          {subtitle}
        </p>
        <form
          className="grid gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {children}
          <Button className="mt-1 w-full" type="submit" disabled={pending}>
            {pending ? pendingLabel : submitLabel}
          </Button>
        </form>
        {error && (
          <p role="alert" className="mt-4 text-sm text-store-error">
            {error instanceof ApiError
              ? error.message
              : 'Serverlə əlaqə yaratmaq mümkün olmadı.'}
          </p>
        )}
        <p className="mt-6 text-sm text-store-muted">{alternateLabel}</p>
        <Link
          to={alternateTo}
          className={`${textLinkClass} mt-2 inline-block text-sm font-semibold no-underline`}
        >
          {alternateLink} →
        </Link>
      </div>
      <div className="mx-auto mt-6 max-w-md">
        <Link to="/" className={`${textLinkClass} text-sm no-underline`}>
          ← Mağazaya qayıt
        </Link>
      </div>
    </main>
  );
}
