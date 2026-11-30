import { Link } from '@tanstack/react-router';
import { ApiError } from '../../../shared/api/api-client';
import { Button } from '../../../shared/ui/button';
import { Input } from '../../../shared/ui/input';
import { textLinkClass } from '../../../shared/ui/ui-classes';
import type { CreatedOrder } from '../model/checkout-types';
import { useCheckoutForm } from '../model/use-checkout-form';

interface CheckoutFormProps {
  userId: string;
  onCreated: (order: CreatedOrder) => void;
}

export function CheckoutForm({ userId, onCreated }: CheckoutFormProps) {
  const { form, error, pending } = useCheckoutForm(userId, onCreated);
  const apiError = error instanceof ApiError ? error : null;

  return (
    <section
      className="rounded-xl border border-store-line bg-store-surface p-5 shadow-sm sm:p-6 lg:col-span-2 lg:col-start-1 lg:row-start-1"
      aria-labelledby="checkout-form"
    >
      <h2 id="checkout-form" className="mb-4 text-lg font-semibold">
        Çatdırılma məlumatları
      </h2>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <fieldset className="grid gap-4" disabled={pending}>
          <form.Field name="name">
            {(field) => (
              <Input
                label="Ad"
                name={field.name}
                autoComplete="name"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
                error={field.state.meta.errors[0]?.message}
              />
            )}
          </form.Field>
          <form.Field name="phone">
            {(field) => (
              <Input
                label="Telefon"
                name={field.name}
                type="tel"
                autoComplete="tel"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
                error={field.state.meta.errors[0]?.message}
              />
            )}
          </form.Field>
          <form.Field name="address">
            {(field) => (
              <Input
                label="Ünvan"
                name={field.name}
                autoComplete="street-address"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
                error={field.state.meta.errors[0]?.message}
              />
            )}
          </form.Field>
          <Button
            type="submit"
            disabled={pending}
            className="mt-1 w-full sm:w-auto sm:justify-self-start"
          >
            {pending ? 'Sifariş göndərilir…' : 'Sifarişi təsdiqlə'}
          </Button>
        </fieldset>
      </form>

      {error && (
        <div className="mt-4 grid gap-2 text-sm" role="alert">
          <p className="text-store-error">
            {apiError?.message ?? 'Serverlə əlaqə yaratmaq mümkün olmadı.'}
          </p>
          {apiError?.status === 409 && (
            <Link to="/cart" className={`${textLinkClass} justify-self-start`}>
              Səbətə qayıt və miqdarı düzəlt
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
