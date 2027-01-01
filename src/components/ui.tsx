import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  primary?: boolean;
}

export function Button({ primary = false, type = 'button', ...props }: ButtonProps) {
  const colors = primary
    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
    : 'border border-slate-600 text-slate-200 hover:bg-slate-800';
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${colors}`}
      {...props}
    />
  );
}
