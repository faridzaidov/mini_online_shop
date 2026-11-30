import { useId, useState, type ComponentProps } from 'react';
import { focusClass } from './ui-classes';

interface InputProps extends ComponentProps<'input'> {
  label: string;
  error?: string;
}

export function Input({ label, error, type, ...props }: InputProps) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const errorId = `${id}-error`;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;
  const horizontalPadding = isPassword ? 'pr-12 pl-3' : 'px-3';

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm leading-5 font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${focusClass} ${horizontalPadding} min-h-11 w-full rounded-lg border border-store-field bg-store-surface py-2 text-base text-store-ink placeholder:text-store-muted aria-invalid:border-red-800`}
        />
        {isPassword && (
          <button
            type="button"
            aria-controls={id}
            aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
            disabled={props.disabled}
            onClick={() => setShowPassword((visible) => !visible)}
            className={`${focusClass} absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-store-muted enabled:cursor-pointer enabled:hover:text-store-ink disabled:opacity-50`}
          >
            <span
              aria-hidden="true"
              className="relative grid size-5 place-items-center"
            >
              <span className="grid size-3.5 rotate-45 place-items-center rounded-[70%_0] border-2 border-current">
                <span className="size-1 rounded-full bg-current" />
              </span>
              {showPassword && (
                <span className="absolute h-0.5 w-5 rotate-45 rounded-full bg-current ring-1 ring-white" />
              )}
            </span>
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-sm text-store-error">
          {error}
        </p>
      )}
    </div>
  );
}
