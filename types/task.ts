export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'Todo' | 'In Progress' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // Format: YYYY-MM-DD
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
  order: number;
}

export type SortOption = 'newest' | 'oldest' | 'dueDate' | 'priority' | 'alphabetical';

export interface FilterState {
  searchQuery: string;
  priority: TaskPriority[];
  status: TaskStatus[];
  dueDateRange: 'all' | 'overdue' | 'today' | 'week' | 'later';
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  completed: number;
  completionRate: number;
  upcomingCount: number;
  overdueCount: number;
}
