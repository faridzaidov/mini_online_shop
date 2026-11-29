import { AuthForm } from '../../../shared/auth/auth-form';
import { Input } from '../../../shared/ui/input';
import { useRegisterForm } from '../model/use-register-form';

export function RegisterPage() {
  const { form, error, isPending } = useRegisterForm();

  return (
    <AuthForm
      title="Hesab yarat"
      subtitle="Sifarişlərinizi bir yerdə izləyin."
      submitLabel="Qeydiyyatdan keç"
      alternateLabel="Artıq hesabınız var?"
      alternateLink="Daxil olun"
      alternateTo="/login"
      pendingLabel="Qeydiyyat aparılır…"
      pending={isPending}
      error={error}
      onSubmit={() => void form.handleSubmit()}
    >
      <form.Field name="name">
        {(field) => (
          <Input
            label="Ad və soyad"
            placeholder="Adınızı daxil edin"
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
            label="E-poçt"
            placeholder="ad@example.com"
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
            placeholder="Ən azı 8 simvol"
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
      <form.Field name="confirmPassword">
        {(field) => (
          <Input
            label="Şifrəni təkrarla"
            name={field.name}
            type="password"
            autoComplete="new-password"
            placeholder="Şifrəni yenidən daxil edin"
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
