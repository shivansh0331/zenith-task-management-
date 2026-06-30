import React, { useRef, useState } from 'react';
import { Sun, Moon, Download, Upload, Keyboard, Plus, LogOut } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface NavbarProps {
  onOpenCreateModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCreateModal }) => {
  const { theme, toggleTheme, exportTasks, importTasks, addToast, user, logout } = useTaskStore();
  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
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
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const json = event.target?.result as string;
      const res = await importTasks(json);
      if (!res.success) {
        addToast(res.message, 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset file input
  };

  const getInitials = (nameStr: string) => {
    if (!nameStr) return 'U';
    return nameStr
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card/85 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-sm">
              <span className="text-lg font-black tracking-tighter">ZT</span>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                Zenith Tasks
              </h1>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Modern Task Management
              </p>
            </div>
          </div>

          {/* Navigation Actions */}
          <div className="flex items-center gap-2">
            {/* Import Tasks (Hidden Input) */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".json"
              className="hidden"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              title="Import Tasks JSON"
              className="h-9 w-9 p-0 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Import</span>
            </Button>

            {/* Export Tasks */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              title="Export Tasks JSON"
              className="h-9 w-9 p-0 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>

            {/* Keyboard Shortcuts Help */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsShortcutModalOpen(true)}
              title="Keyboard Shortcuts"
              className="h-9 w-9 p-0 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <Keyboard className="h-4 w-4" />
              <span className="hidden sm:inline">Shortcuts</span>
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              title="Toggle Theme"
              className="h-9 w-9 p-0 rounded-lg sm:h-10 sm:w-10"
            >
              {theme === 'light' ? (
                <Moon className="h-4.5 w-4.5 text-foreground" />
              ) : (
                <Sun className="h-4.5 w-4.5 text-foreground" />
              )}
            </Button>

            {/* Create Task Button */}
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenCreateModal}
              className="h-9 gap-1.5 shadow-sm sm:h-10 sm:px-4"
            >
              <Plus className="h-4.5 w-4.5" />
              <span className="hidden sm:inline">New Task</span>
            </Button>

            {/* User Profile & Logout (If logged in) */}
            {user && (
              <div className="ml-1.5 pl-2.5 border-l border-border flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-bold shadow-sm select-none" title={user.email}>
                    {getInitials(user.name)}
                  </div>
                  <span className="hidden text-xs font-bold text-foreground max-w-[100px] truncate sm:block">
                    {user.name}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  title="Sign Out"
                  className="h-9 w-9 p-0 text-muted-foreground hover:text-red-500 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Shortcuts Help Modal */}
      <Modal
        isOpen={isShortcutModalOpen}
        onClose={() => setIsShortcutModalOpen(false)}
        title="Keyboard Shortcuts"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Boost your productivity with global keyboard shortcuts. Press these keys from anywhere on the application:
          </p>

          <div className="divide-y divide-border border-y border-border">
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-foreground">Create New Task</span>
              <kbd className="inline-flex h-6 items-center gap-0.5 rounded-md border border-border bg-muted px-2 text-xs font-semibold shadow-xs select-none">
                Alt + N
              </kbd>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-foreground">Focus Search Input</span>
              <kbd className="inline-flex h-6 items-center gap-0.5 rounded-md border border-border bg-muted px-2 text-xs font-semibold shadow-xs select-none">
                Alt + S
              </kbd>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-foreground">Toggle Dark / Light Theme</span>
              <kbd className="inline-flex h-6 items-center gap-0.5 rounded-md border border-border bg-muted px-2 text-xs font-semibold shadow-xs select-none">
                Alt + T
              </kbd>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-foreground">Undo Last Deletion</span>
              <kbd className="inline-flex h-6 items-center gap-0.5 rounded-md border border-border bg-muted px-2 text-xs font-semibold shadow-xs select-none">
                Alt + U
              </kbd>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-foreground">Reset All Active Filters</span>
              <kbd className="inline-flex h-6 items-center gap-0.5 rounded-md border border-border bg-muted px-2 text-xs font-semibold shadow-xs select-none">
                Alt + R
              </kbd>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-foreground">Export Task List (JSON)</span>
              <kbd className="inline-flex h-6 items-center gap-0.5 rounded-md border border-border bg-muted px-2 text-xs font-semibold shadow-xs select-none">
                Alt + E
              </kbd>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="secondary" onClick={() => setIsShortcutModalOpen(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
