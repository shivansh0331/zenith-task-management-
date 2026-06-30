'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { Navbar } from '@/components/Navbar';
import { StatsWidget } from '@/components/StatsWidget';
import { SearchBar } from '@/components/SearchBar';
import { FilterPanel } from '@/components/FilterPanel';
import { KanbanBoard } from '@/components/KanbanBoard';
import { TaskModal } from '@/components/TaskModal';
import { DeleteDialog } from '@/components/DeleteDialog';
import { ToastContainer } from '@/components/ui/Toast';
import { AuthPage } from '@/components/AuthPage';
import { filterTasks } from '@/utils/filter';
import { sortTasks } from '@/utils/sort';
import { useShortcuts } from '@/hooks/useShortcuts';
import { Task } from '@/types/task';
import { ClipboardX, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function Home() {
  const { tasks, filters, sortBy, deleteTask, fetchTasks, user, authLoading, checkAuth } = useTaskStore();
  
  // Hydration state check to prevent Next.js SSR mismatch issues
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (mounted && user) {
      fetchTasks();
    }
  }, [mounted, user, fetchTasks]);

  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  // Modal States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [deletingTaskTitle, setDeletingTaskTitle] = useState('');

  // Search input ref for keyboard focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Bind Keyboard Shortcuts
  useShortcuts(
    () => {
      if (!user) return;
      setEditingTask(null);
      setIsTaskModalOpen(true);
    },
    searchInputRef
  );

  // Memoized filter and sort operations
  const filteredTasks = useMemo(() => filterTasks(tasks, filters), [tasks, filters]);
  const sortedTasks = useMemo(() => sortTasks(filteredTasks, sortBy), [filteredTasks, sortBy]);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleDeleteRequest = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setDeletingTaskId(id);
    setDeletingTaskTitle(task.title);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingTaskId) {
      deleteTask(deletingTaskId);
      setIsDeleteOpen(false);
      setDeletingTaskId(null);
      setDeletingTaskTitle('');
    }
  };

  if (!mounted || authLoading) {
    // Provide a premium skeletal loader layout during SSR hydration
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        <div className="h-16 w-full border-b border-border bg-card animate-pulse" />
        <main className="mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6 flex-1">
          <div className="h-40 w-full rounded-xl bg-card border border-border animate-pulse" />
          <div className="h-12 w-full rounded-lg bg-card border border-border animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="h-96 rounded-xl bg-card border border-border animate-pulse" />
            <div className="h-96 rounded-xl bg-card border border-border animate-pulse" />
            <div className="h-96 rounded-xl bg-card border border-border animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  // Route protection - Redirect to AuthPage
  if (!user) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-200">
      {/* Sticky Top Navbar */}
      <Navbar
        onOpenCreateModal={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
      />

      <main className="mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 flex-1 flex flex-col gap-6.5">
        {/* Statistics Panels & Progress Bar */}
        <StatsWidget />

        {/* Search & Collapsible Filtering Toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <SearchBar ref={searchInputRef} />
          </div>

          <FilterPanel
            isOpen={isFilterPanelOpen}
            onToggle={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
          />
        </div>

        {/* Kanban Board Container */}
        {sortedTasks.length > 0 ? (
          <KanbanBoard
            tasks={sortedTasks}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteRequest}
            onOpenCreateModal={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
          />
        ) : (
          /* Empty State Illustration */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/20 py-20 px-4 text-center transition-colors">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground/80 mb-4.5">
              <ClipboardX className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold tracking-tight text-foreground">No Tasks Found</h3>
            <p className="mt-1.5 text-xs text-muted-foreground max-w-sm leading-relaxed">
              We couldn&apos;t find any tasks matching your active filters or search terms. Try resetting filters or add a new task to get started.
            </p>
            <div className="mt-5.5 flex items-center gap-3">
              <Button
                variant="primary"
                onClick={() => {
                  setEditingTask(null);
                  setIsTaskModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Create Task</span>
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Global Modals & Dialogs */}
      <TaskModal
        key={isTaskModalOpen ? (editingTask ? editingTask.id : 'new') : 'closed'}
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
      />

      <DeleteDialog
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeletingTaskId(null);
          setDeletingTaskTitle('');
        }}
        onConfirm={handleConfirmDelete}
        taskTitle={deletingTaskTitle}
      />

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
}
