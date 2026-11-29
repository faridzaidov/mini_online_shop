import { revalidateLogic, useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { showToast } from '../../../shared/ui/toast';
import { register } from '../api/register-api';
import { registerSchema } from './register-schema';

export function useRegisterForm() {
  const navigate = useNavigate();
  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: register,
    gcTime: 0,
  });
  const form = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: registerSchema },
    onSubmit: async ({ value }) => {
      try {
        await mutateAsync(value);
        showToast('Qeydiyyat tamamlandı');
      } catch {
        return;
      }

      await navigate({ to: '/login', replace: true });
    },
  });

  return { form, error, isPending };
}
