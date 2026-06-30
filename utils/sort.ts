import { Task, SortOption } from '@/types/task';

const priorityWeight = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export const sortTasks = (tasks: Task[], sortBy: SortOption): Task[] => {
  const sorted = [...tasks];

  return sorted.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      
      case 'dueDate':
        // Sort ascending by due date (soonest first)
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      
      case 'priority':
        // Sort descending by priority weight (High -> Medium -> Low)
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      
      case 'alphabetical':
        return a.title.localeCompare(b.title);
      
      default:
        return 0;
    }
  });
};
