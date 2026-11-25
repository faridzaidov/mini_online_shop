import { AuthForm } from '../../../shared/auth/auth-form';
import { Input } from '../../../shared/ui/input';
import { useRegisterForm } from '../model/use-register-form';

export function RegisterPage() {
  const { form, error, isPending } = useRegisterForm();

  return (
    <AuthForm
      title="Qeydiyyat"
      pendingLabel="Qeydiyyat aparılır…"
      pending={isPending}
      error={error}
      onSubmit={() => void form.handleSubmit()}
    >
      <form.Field name="name">
        {(field) => (
          <Input
            label="Ad"
            name={field.name}
            autoComplete="name"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      <form.Field name="email">
        {(field) => (
          <Input
            label="Email"
            name={field.name}
            type="email"
            autoComplete="username"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <Input
            label="Şifrə"
            name={field.name}
            type="password"
            autoComplete="new-password"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={field.state.meta.errors[0]?.message}
          />
        )}
      </form.Field>
    </AuthForm>
  );
}
