import { revalidateLogic, useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '../../../shared/auth/auth-store';
import { showToast } from '../../../shared/ui/toast';
import { login } from '../api/login-api';
import { loginSchema } from './login-schema';

export function useLoginForm() {
  const navigate = useNavigate();
  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: login,
    gcTime: 0,
  });
  const form = useForm({
    defaultValues: { email: '', password: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: loginSchema },
    onSubmit: async ({ value }) => {
      try {
        const session = await mutateAsync(value);
        useAuthStore.getState().setSession(session);
        showToast('Hesaba giriş edildi');
      } catch {
        return;
      }

      await navigate({ to: '/', replace: true });
    },
  });

  return { form, error, isPending };
}
