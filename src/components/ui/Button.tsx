import type { ButtonHTMLAttributes } from 'react';

const VARIANTS = {
  primary: 'bg-pink shadow-[0_4px_0_var(--color-pink-shadow)]',
  secondary: 'bg-card shadow-sm',
  link: 'underline',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
}

export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-11 cursor-pointer rounded-full px-5 py-2 font-title font-bold active:translate-y-0.5 disabled:cursor-default disabled:opacity-45 disabled:active:translate-y-0 ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
