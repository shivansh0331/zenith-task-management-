import { useEffect } from 'react';
import { useTaskStore } from '@/store/useTaskStore';

export const useShortcuts = (
  onOpenCreateModal: () => void,
  searchRef: React.RefObject<HTMLInputElement | null>
) => {
  const { toggleTheme, undoDelete, resetFilters, exportTasks, addToast } = useTaskStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Alt modifier key combinations
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'n':
            e.preventDefault();
            onOpenCreateModal();
            break;
          case 's':
            e.preventDefault();
            searchRef.current?.focus();
            break;
          case 't':
            e.preventDefault();
            toggleTheme();
            break;
          case 'u':
            e.preventDefault();
            undoDelete();
            break;
          case 'r':
            e.preventDefault();
            resetFilters();
            break;
          case 'e':
            e.preventDefault();
            try {
              const data = exportTasks();
              const blob = new Blob([data], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `tasks_${new Date().toISOString().split('T')[0]}.json`;
              link.click();
              URL.revokeObjectURL(url);
              addToast('Tasks exported successfully', 'success');
            } catch {
              addToast('Failed to export tasks', 'error');
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCreateModal, searchRef, toggleTheme, undoDelete, resetFilters, exportTasks, addToast]);
};
