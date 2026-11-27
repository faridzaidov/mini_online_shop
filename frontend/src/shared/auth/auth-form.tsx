import type { ReactNode } from 'react';
import { ApiError } from '../api/api-client';
import { Button } from '../ui/button';
import { pageClass, titleClass } from '../ui/ui-classes';

interface AuthFormProps {
  title: string;
  pendingLabel: string;
  pending: boolean;
  error: Error | null;
  onSubmit: () => void;
  children: ReactNode;
}

export function AuthForm({
  title,
  pendingLabel,
  pending,
  error,
  onSubmit,
  children,
}: AuthFormProps) {
  return (
    <main className={pageClass}>
      <div className="mx-auto max-w-md rounded-xl border border-store-line bg-white p-5 shadow-sm sm:p-8">
        <h1 className={`${titleClass} mb-6 text-3xl`}>{title}</h1>
        <form
          className="grid gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {children}
          <Button className="mt-1" type="submit" disabled={pending}>
            {pending ? pendingLabel : title}
          </Button>
        </form>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-800">
            {error instanceof ApiError
              ? error.message
              : 'Serverlə əlaqə yaratmaq mümkün olmadı.'}
          </p>
        )}
      </div>
    </main>
  );
}
