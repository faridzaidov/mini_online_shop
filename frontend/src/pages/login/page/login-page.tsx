import { AuthForm } from '../../../shared/auth/auth-form';
import { Input } from '../../../shared/ui/input';
import { useLoginForm } from '../model/use-login-form';

export function LoginPage() {
  const { form, error, isPending } = useLoginForm();

  return (
    <AuthForm
      title="Xoş gəlmisiniz"
      subtitle="Davam etmək üçün hesabınıza daxil olun."
      submitLabel="Daxil ol"
      alternateLabel="Hesabınız yoxdur?"
      alternateLink="Qeydiyyatdan keçin"
      alternateTo="/register"
      pendingLabel="Giriş edilir…"
      pending={isPending}
      error={error}
      onSubmit={() => void form.handleSubmit()}
    >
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
            placeholder="Şifrənizi daxil edin"
            name={field.name}
            type="password"
            autoComplete="current-password"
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
