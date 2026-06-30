import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'low' | 'medium' | 'high' | 'todo' | 'in-progress' | 'completed' | 'default';
}

export const Badge: React.FC<BadgeProps> = ({ className = '', variant = 'default', children, ...props }) => {
  const baseStyles = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border transition-colors select-none';
  
  const variants = {
    low: 'bg-priority-low-bg text-priority-low-text border-green-200/40 dark:border-green-500/20',
    medium: 'bg-priority-medium-bg text-priority-medium-text border-amber-200/40 dark:border-amber-500/20',
    high: 'bg-priority-high-bg text-priority-high-text border-red-200/40 dark:border-red-500/20',
    
    todo: 'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300 border-slate-200 dark:border-slate-700/50',
    'in-progress': 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/60 dark:border-blue-800/30',
    completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/30',
    
    default: 'bg-muted text-muted-foreground border-border',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};
