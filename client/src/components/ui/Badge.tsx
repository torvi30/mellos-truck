import React from 'react';
import { cn } from '@/lib/utils';
import type { Role } from '@/types/auth';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  role?: Role;
}

export const Badge: React.FC<BadgeProps> = ({ className, variant = 'default', role, children, ...props }) => {
  let computedVariant = variant;

  if (role) {
    if (role === 'superadmin') computedVariant = 'danger';
    else if (role === 'admin') computedVariant = 'info';
    else computedVariant = 'default';
  }

  const variants = {
    default: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    success: 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60',
    warning: 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60',
    danger: 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60',
    info: 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800/60',
  };

  const roleLabels: Record<Role, string> = {
    superadmin: 'Super Admin',
    admin: 'Administrador',
    user: 'Usuario',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize select-none',
        variants[computedVariant],
        className
      )}
      {...props}
    >
      {children || (role ? roleLabels[role] : null)}
    </span>
  );
};
