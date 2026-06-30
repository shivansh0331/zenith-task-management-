import { Task, FilterState } from '@/types/task';
import { getLocalDateString } from './date';

export const filterTasks = (tasks: Task[], filters: FilterState): Task[] => {
  const todayStr = getLocalDateString();
  
  const nextWeek = new Date();
  nextWeek.setDate(new Date().getDate() + 7);
  const nextWeekStr = getLocalDateString(nextWeek);

  return tasks.filter((task) => {
    // 1. Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const titleMatch = task.title.toLowerCase().includes(query);
      const descMatch = task.description.toLowerCase().includes(query);
      if (!titleMatch && !descMatch) return false;
    }

    // 2. Priority filter
    if (filters.priority.length > 0) {
      if (!filters.priority.includes(task.priority)) return false;
    }

    // 3. Status filter
    if (filters.status.length > 0) {
      if (!filters.status.includes(task.status)) return false;
    }

    // 4. Due date timeline filter
    if (filters.dueDateRange !== 'all') {
      const dueDate = task.dueDate;
      switch (filters.dueDateRange) {
        case 'overdue':
          // Overdue: due date is strictly in the past, and task is not completed
          if (dueDate >= todayStr || task.status === 'Completed') return false;
          break;
        case 'today':
          if (dueDate !== todayStr) return false;
          break;
        case 'week':
          // This week: from today to next 7 days
          if (dueDate < todayStr || dueDate > nextWeekStr) return false;
          break;
        case 'later':
          // Later: after 7 days
          if (dueDate <= nextWeekStr) return false;
          break;
      }
    }

    return true;
  });
};
