import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';

export const ToastContainer: React.FC = () => {
  const toasts = useTaskStore((state) => state.toasts);
  const removeToast = useTaskStore((state) => state.removeToast);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};

interface ToastItemProps {
  toast: {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info';
    duration?: number;
    action?: {
      label: string;
      onClick: () => void;
    };
  };
  onRemove: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const { id, message, type, duration = 4000, action } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onRemove]);

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />,
    error: <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />,
    info: <Info className="h-5 w-5 text-blue-500 shrink-0" />,
  };

  const bgColors = {
    success: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50',
    error: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/50',
    info: 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/50',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      layout
      className={`pointer-events-auto flex items-center justify-between gap-3 rounded-lg border p-4 shadow-lg transition-colors ${bgColors[type]}`}
    >
      <div className="flex gap-2.5 items-start">
        {icons[type]}
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">{message}</p>
          {action && (
            <button
              onClick={() => {
                action.onClick();
              }}
              className="self-start text-xs font-bold text-accent hover:underline focus:outline-hidden cursor-pointer"
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
      
      <button
        onClick={() => onRemove(id)}
        className="text-muted-foreground hover:text-foreground shrink-0 rounded-md focus:outline-hidden focus:ring-1 focus:ring-accent cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
};
