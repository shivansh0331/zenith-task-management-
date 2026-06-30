import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Task, TaskPriority, TaskStatus, SortOption, FilterState, TaskStats } from '@/types/task';

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface TaskStore {
  tasks: Task[];
  filters: FilterState;
  sortBy: SortOption;
  theme: 'light' | 'dark';
  undoStack: Task[][];
  toasts: ToastState[];
  isLoading: boolean;
  
  // Auth State & Actions
  user: { id: string; email: string; name: string } | null;
  authLoading: boolean;
  checkAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;

  // Tasks Actions
  fetchTasks: () => Promise<void>;
  addTask: (title: string, description: string, priority: TaskPriority, status: TaskStatus, dueDate: string) => Promise<void>;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  undoDelete: () => Promise<void>;
  reorderTasks: (activeId: string, overId: string) => Promise<void>;
  moveTaskToStatus: (taskId: string, status: TaskStatus) => void;
  importTasks: (tasksJson: string) => Promise<{ success: boolean; message: string }>;
  exportTasks: () => string;
  
  // Filter & Sort Actions
  setSearchQuery: (query: string) => void;
  togglePriorityFilter: (priority: TaskPriority) => void;
  toggleStatusFilter: (status: TaskStatus) => void;
  setDueDateRange: (range: FilterState['dueDateRange']) => void;
  resetFilters: () => void;
  setSortBy: (sortBy: SortOption) => void;
  
  // Theme Actions
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  
  // Toast Actions
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  
  // Stats Selector Helper
  getStats: () => TaskStats;
}

const rebuildOrders = (tasks: Task[]): Task[] => {
  const statuses: TaskStatus[] = ['Todo', 'In Progress', 'Completed'];
  const result: Task[] = [];

  statuses.forEach((status) => {
    const colTasks = tasks
      .filter((t) => t.status === status)
      .sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });

    colTasks.forEach((t, idx) => {
      t.order = idx;
    });

    result.push(...colTasks);
  });

  tasks.forEach((t) => {
    if (!statuses.includes(t.status)) {
      result.push(t);
    }
  });

  return result;
};

const initialFilters: FilterState = {
  searchQuery: '',
  priority: [],
  status: [],
  dueDateRange: 'all',
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      filters: initialFilters,
      sortBy: 'newest',
      theme: 'light',
      undoStack: [],
      toasts: [],
      isLoading: false,
      user: null,
      authLoading: true,

      checkAuth: async () => {
        try {
          const res = await fetch('/api/auth/me');
          if (res.ok) {
            const data = await res.json();
            set({ user: data.user, authLoading: false });
          } else {
            set({ user: null, authLoading: false });
          }
        } catch {
          set({ user: null, authLoading: false });
        }
      },

      login: async (email, password) => {
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (res.ok) {
            set({ user: data.user });
            get().addToast(`Welcome back, ${data.user.name}!`, 'success');
            await get().fetchTasks();
            return { success: true };
          } else {
            return { success: false, error: data.error || 'Login failed' };
          }
        } catch (err: any) {
          return { success: false, error: 'Network error occurred' };
        }
      },

      signup: async (email, password, name) => {
        try {
          const res = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name }),
          });
          const data = await res.json();
          if (res.ok) {
            set({ user: data.user });
            get().addToast(`Account created! Welcome, ${data.user.name}!`, 'success');
            await get().fetchTasks();
            return { success: true };
          } else {
            return { success: false, error: data.error || 'Signup failed' };
          }
        } catch (err: any) {
          return { success: false, error: 'Network error occurred' };
        }
      },

      logout: async () => {
        try {
          const res = await fetch('/api/auth/logout', { method: 'POST' });
          if (res.ok) {
            set({ user: null, tasks: [] });
            get().addToast('Logged out successfully', 'info');
          }
        } catch {
          get().addToast('Failed to logout', 'error');
        }
      },
      
      // Fetch Tasks
      fetchTasks: async () => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/tasks');
          if (res.status === 401) {
            set({ tasks: [], isLoading: false });
            return;
          }
          if (!res.ok) {
            throw new Error('Failed to load tasks from server');
          }
          const data = await res.json();
          set({ tasks: rebuildOrders(data), isLoading: false });
        } catch (error) {
          console.error(error);
          set({ isLoading: false });
          get().addToast('Failed to fetch tasks', 'error');
        }
      },

      // Tasks Actions
      addTask: async (title, description, priority, status, dueDate) => {
        try {
          const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, description, priority, status, dueDate }),
          });

          if (!res.ok) {
            throw new Error('Failed to save task to MySQL');
          }

          const newTask = await res.json();
          set((state) => ({
            tasks: rebuildOrders([...state.tasks, newTask]),
          }));
          get().addToast('Task created successfully', 'success');
        } catch (error: any) {
          console.error(error);
          get().addToast(error.message || 'Failed to create task', 'error');
        }
      },
      
      updateTask: async (id, updates) => {
        const previousTasks = [...get().tasks];
        
        // Optimistic local state update
        set((state) => {
          const updated = state.tasks.map((task) => {
            if (task.id === id) {
              const u = {
                ...task,
                ...updates,
                updatedAt: new Date().toISOString(),
              };
              if (updates.status && updates.status !== task.status) {
                const colTasks = state.tasks.filter((t) => t.status === updates.status);
                u.order = colTasks.length;
              }
              return u;
            }
            return task;
          });
          return { tasks: rebuildOrders(updated) };
        });

        try {
          const res = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
          });

          if (!res.ok) {
            throw new Error('Failed to save edits to server');
          }

          const savedTask = await res.json();
          set((state) => ({
            tasks: rebuildOrders(state.tasks.map((t) => (t.id === id ? savedTask : t))),
          }));
          get().addToast('Task updated successfully', 'success');
        } catch (error) {
          console.error(error);
          // Rollback on error
          set({ tasks: previousTasks });
          get().addToast('Failed to update task on database', 'error');
        }
      },
      
      deleteTask: async (id) => {
        const deletedTask = get().tasks.find((t) => t.id === id);
        if (!deletedTask) return;

        const previousTasks = [...get().tasks];

        // Optimistically update frontend UI
        set((state) => ({
          tasks: rebuildOrders(state.tasks.filter((t) => t.id !== id)),
          undoStack: [...state.undoStack, previousTasks],
        }));

        try {
          const res = await fetch(`/api/tasks/${id}`, {
            method: 'DELETE',
          });

          if (!res.ok) {
            throw new Error('Failed to delete on MySQL server');
          }

          // Show Toast containing Undo Delete link
          const toastId = Math.random().toString(36).substring(2, 9);
          set((state) => ({
            toasts: [
              ...state.toasts,
              {
                id: toastId,
                message: `Deleted task "${deletedTask.title}"`,
                type: 'info',
                duration: 6000,
                action: {
                  label: 'Undo Delete',
                  onClick: async () => {
                    await get().undoDelete();
                    get().removeToast(toastId);
                  },
                },
              },
            ],
          }));
        } catch (error) {
          console.error(error);
          // Rollback on database failure
          set({ tasks: previousTasks });
          get().addToast('Failed to delete task', 'error');
        }
      },
      
      undoDelete: async () => {
        const undoStack = get().undoStack;
        if (undoStack.length === 0) return;

        const previousTasks = undoStack[undoStack.length - 1];
        const currentTasks = get().tasks;

        // Determine which task was removed
        const deletedTask = previousTasks.find(
          (pt) => !currentTasks.some((ct) => ct.id === pt.id)
        );

        if (!deletedTask) return;

        try {
          // Re-create the task in MySQL database
          const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: deletedTask.title,
              description: deletedTask.description,
              priority: deletedTask.priority,
              status: deletedTask.status,
              dueDate: deletedTask.dueDate,
            }),
          });

          if (!res.ok) {
            throw new Error('Failed to restore task');
          }

          const restoredTask = await res.json();

          set((state) => ({
            tasks: rebuildOrders([...state.tasks, restoredTask]),
            undoStack: state.undoStack.slice(0, -1),
          }));

          get().addToast('Restored deleted task', 'success');
        } catch (error) {
          console.error(error);
          get().addToast('Failed to restore deleted task', 'error');
        }
      },
      
      moveTaskToStatus: (taskId, newStatus) => {
        // Keeps local client state interactive during drag operations
        set((state) => {
          const tasks = [...state.tasks];
          const index = tasks.findIndex((t) => t.id === taskId);
          if (index === -1) return {};
          
          if (tasks[index].status === newStatus) return {};
          
          tasks[index] = {
            ...tasks[index],
            status: newStatus,
            updatedAt: new Date().toISOString(),
          };
          
          return { tasks: rebuildOrders(tasks) };
        });
      },

      reorderTasks: async (activeId, overId) => {
        const previousTasks = [...get().tasks];
        let updatedTasks: Task[] = [];

        // 1. Optimistically reorder client UI state immediately
        set((state) => {
          const tasks = [...state.tasks];
          const activeIndex = tasks.findIndex((t) => t.id === activeId);
          if (activeIndex === -1) return {};

          const activeTask = { ...tasks[activeIndex] };
          const overIndex = tasks.findIndex((t) => t.id === overId);

          const isOverColumn = ['Todo', 'In Progress', 'Completed'].includes(overId);

          if (isOverColumn) {
            const newStatus = overId as TaskStatus;
            if (activeTask.status === newStatus) return {};

            activeTask.status = newStatus;
            activeTask.updatedAt = new Date().toISOString();
            
            const columnTasks = tasks
              .filter((t) => t.id !== activeId && t.status === newStatus)
              .sort((a, b) => a.order - b.order);
            
            activeTask.order = columnTasks.length;
            tasks[activeIndex] = activeTask;
            
            updatedTasks = rebuildOrders(tasks);
            return { tasks: updatedTasks };
          }

          if (overIndex !== -1) {
            const overTask = tasks[overIndex];
            const targetStatus = overTask.status;

            if (activeTask.status === targetStatus) {
              const columnTasks = tasks
                .filter((t) => t.status === targetStatus)
                .sort((a, b) => a.order - b.order);

              const oldColIndex = columnTasks.findIndex((t) => t.id === activeId);
              const newColIndex = columnTasks.findIndex((t) => t.id === overId);

              if (oldColIndex !== -1 && newColIndex !== -1) {
                columnTasks.splice(oldColIndex, 1);
                columnTasks.splice(newColIndex, 0, activeTask);

                columnTasks.forEach((t, index) => {
                  t.order = index;
                  if (t.id === activeId) {
                    t.updatedAt = new Date().toISOString();
                  }
                });
              }
            } else {
              activeTask.status = targetStatus;
              activeTask.updatedAt = new Date().toISOString();

              const columnTasks = tasks
                .filter((t) => t.status === targetStatus)
                .sort((a, b) => a.order - b.order);

              const newColIndex = columnTasks.findIndex((t) => t.id === overId);

              if (newColIndex !== -1) {
                columnTasks.splice(newColIndex, 0, activeTask);
              } else {
                columnTasks.push(activeTask);
              }

              columnTasks.forEach((t, index) => {
                t.order = index;
              });
            }

            const otherTasks = tasks.filter((t) => t.status !== targetStatus && t.id !== activeId);
            const targetColTasks = tasks.filter((t) => t.status === targetStatus || t.id === activeId);
            
            updatedTasks = rebuildOrders([...otherTasks, ...targetColTasks]);
            return { tasks: updatedTasks };
          }

          return {};
        });

        // 2. Perform bulk database write in transaction
        if (updatedTasks.length === 0) return;

        try {
          const payload = updatedTasks.map((t) => ({
            id: t.id,
            status: t.status,
            order: t.order,
          }));

          const res = await fetch('/api/tasks/reorder', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tasks: payload }),
          });

          if (!res.ok) {
            throw new Error('Database reorder request failed');
          }
        } catch (error) {
          console.error(error);
          // Rollback locally on database failure
          set({ tasks: previousTasks });
          get().addToast('Failed to sync card reorder to MySQL', 'error');
        }
      },

      importTasks: async (tasksJson) => {
        try {
          const parsed = JSON.parse(tasksJson);
          if (!Array.isArray(parsed)) {
            return { success: false, message: 'Invalid format: Expected a JSON array of tasks.' };
          }

          // Import batch to server
          const previousTasks = [...get().tasks];
          const importedTasksList: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] = [];
          
          for (let i = 0; i < parsed.length; i++) {
            const t = parsed[i];
            if (
              typeof t.title !== 'string' || !t.title.trim() ||
              !['Low', 'Medium', 'High'].includes(t.priority) ||
              !['Todo', 'In Progress', 'Completed'].includes(t.status) ||
              typeof t.dueDate !== 'string'
            ) {
              return { success: false, message: `Task at index ${i} has invalid data values.` };
            }

            importedTasksList.push({
              title: t.title.trim(),
              description: t.description || '',
              priority: t.priority as TaskPriority,
              status: t.status as TaskStatus,
              dueDate: t.dueDate,
              order: typeof t.order === 'number' ? t.order : i,
            });
          }

          set({ isLoading: true });
          
          // Clear current tasks and batch write new ones
          // To keep it simple and clean, we will recreate them in the database
          const results: Task[] = [];
          
          // Delete all current tasks from server
          // (standard behavior for restoring a complete exported state)
          for (const task of previousTasks) {
            await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
          }

          // Write new tasks
          for (const item of importedTasksList) {
            const res = await fetch('/api/tasks', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(item),
            });
            if (res.ok) {
              const saved = await res.json();
              results.push(saved);
            }
          }

          set({ tasks: rebuildOrders(results), isLoading: false });
          get().addToast('Tasks imported successfully', 'success');
          return { success: true, message: `${results.length} tasks imported.` };
        } catch {
          set({ isLoading: false });
          return { success: false, message: 'Failed to process task JSON file.' };
        }
      },

      exportTasks: () => {
        return JSON.stringify(get().tasks, null, 2);
      },
      
      // Filter & Sort Actions
      setSearchQuery: (query) => {
        set((state) => ({
          filters: { ...state.filters, searchQuery: query },
        }));
      },
      
      togglePriorityFilter: (priority) => {
        set((state) => {
          const current = state.filters.priority;
          const updated = current.includes(priority)
            ? current.filter((p) => p !== priority)
            : [...current, priority];
          return {
            filters: { ...state.filters, priority: updated },
          };
        });
      },
      
      toggleStatusFilter: (status) => {
        set((state) => {
          const current = state.filters.status;
          const updated = current.includes(status)
            ? current.filter((s) => s !== status)
            : [...current, status];
          return {
            filters: { ...state.filters, status: updated },
          };
        });
      },
      
      setDueDateRange: (range) => {
        set((state) => ({
          filters: { ...state.filters, dueDateRange: range },
        }));
      },
      
      resetFilters: () => {
        set((state) => ({
          filters: {
            ...initialFilters,
            searchQuery: state.filters.searchQuery,
          },
        }));
        get().addToast('Filters reset', 'info');
      },
      
      setSortBy: (sortBy) => {
        set({ sortBy });
      },
      
      // Theme Actions
      toggleTheme: () => {
        set((state) => {
          const newTheme = state.theme === 'light' ? 'dark' : 'light';
          if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { theme: newTheme };
        });
      },
      
      setTheme: (theme) => {
        set(() => {
          if (theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { theme };
        });
      },
      
      // Toast Actions
      addToast: (message, type) => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({
          toasts: [...state.toasts, { id, message, type, duration: 4000 }],
        }));
      },
      
      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },
      
      // Stats Selector Helper
      getStats: () => {
        const tasks = get().tasks;
        const total = tasks.length;
        const todo = tasks.filter((t) => t.status === 'Todo').length;
        const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
        const completed = tasks.filter((t) => t.status === 'Completed').length;
        
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        const todayStr = new Date().toISOString().split('T')[0];
        
        const upcomingCount = tasks.filter(
          (t) => t.status !== 'Completed' && t.dueDate >= todayStr
        ).length;

        const overdueCount = tasks.filter(
          (t) => t.status !== 'Completed' && t.dueDate < todayStr
        ).length;
        
        return {
          total,
          todo,
          inProgress,
          completed,
          completionRate,
          upcomingCount,
          overdueCount,
        };
      },
    }),
    {
      name: 'task-management-store',
      storage: createJSONStorage(() => localStorage),
      // DO NOT PERSIST TASKS anymore! Only save UI options (theme, sort parameter)
      partialize: (state) => ({
        filters: {
          ...state.filters,
          searchQuery: '',
        },
        sortBy: state.sortBy,
        theme: state.theme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (state.theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      },
    }
  )
);
