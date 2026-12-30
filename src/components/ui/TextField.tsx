import { useId, type InputHTMLAttributes, type Ref } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | undefined;
  ref?: Ref<HTMLInputElement>;
}

export function TextField({ label, error, ref, ...rest }: TextFieldProps) {
  const id = useId();
  return (
    <div className="text-left">
      <label htmlFor={id} className="mb-1 block font-bold">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="min-h-11 w-full rounded-card border-2 border-kitchen bg-card px-4 py-2 aria-invalid:border-pink-shadow"
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
