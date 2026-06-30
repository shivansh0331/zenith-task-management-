import React from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { Button } from './ui/Button';
import { TaskPriority, TaskStatus, SortOption } from '@/types/task';

interface FilterPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ isOpen, onToggle }) => {
  const {
    filters,
    sortBy,
    togglePriorityFilter,
    toggleStatusFilter,
    setDueDateRange,
    resetFilters,
    setSortBy,
  } = useTaskStore();

  const activePriorities = filters.priority;
  const activeStatuses = filters.status;
  const activeDueDateRange = filters.dueDateRange;

  const priorities: TaskPriority[] = ['Low', 'Medium', 'High'];
  const statuses: TaskStatus[] = ['Todo', 'In Progress', 'Completed'];
  const dateRanges: { label: string; value: typeof filters.dueDateRange }[] = [
    { label: 'All', value: 'all' },
    { label: 'Overdue', value: 'overdue' },
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'week' },
    { label: 'Later', value: 'later' },
  ];

  const sortOptions: { label: string; value: SortOption }[] = [
    { label: 'Newest Created', value: 'newest' },
    { label: 'Oldest Created', value: 'oldest' },
    { label: 'Due Date', value: 'dueDate' },
    { label: 'Priority (High to Low)', value: 'priority' },
    { label: 'Alphabetical (A-Z)', value: 'alphabetical' },
  ];

  const hasActiveFilters =
    activePriorities.length > 0 ||
    activeStatuses.length > 0 ||
    activeDueDateRange !== 'all';

  return (
    <div className="space-y-4">
      {/* Controls Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onToggle}
            className={`h-10 cursor-pointer ${isOpen ? 'bg-muted border-accent text-accent' : ''}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                {(activePriorities.length ? 1 : 0) + (activeStatuses.length ? 1 : 0) + (activeDueDateRange !== 'all' ? 1 : 0)}
              </span>
            )}
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-10 text-xs text-muted-foreground hover:text-red-500 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          )}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Sort by</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:border-accent focus:ring-1 focus:ring-accent focus:outline-hidden transition-colors cursor-pointer"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Collapsible Filter Panel Content */}
      {isOpen && (
        <div className="grid grid-cols-1 gap-5 rounded-xl border border-border bg-card p-5 shadow-xs transition-colors sm:grid-cols-3">
          {/* Priority Filters */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Priority
            </h4>
            <div className="flex flex-wrap gap-2">
              {priorities.map((priority) => {
                const isActive = activePriorities.includes(priority);
                return (
                  <button
                    key={priority}
                    onClick={() => togglePriorityFilter(priority)}
                    className={`inline-flex h-9 items-center justify-center rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-accent bg-accent/10 text-accent font-semibold'
                        : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {priority}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Filters */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Status
            </h4>
            <div className="flex flex-wrap gap-2">
              {statuses.map((status) => {
                const isActive = activeStatuses.includes(status);
                return (
                  <button
                    key={status}
                    onClick={() => toggleStatusFilter(status)}
                    className={`inline-flex h-9 items-center justify-center rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-accent bg-accent/10 text-accent font-semibold'
                        : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due Date Filters */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Timeline
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {dateRanges.map((range) => {
                const isActive = activeDueDateRange === range.value;
                return (
                  <button
                    key={range.value}
                    onClick={() => setDueDateRange(range.value)}
                    className={`inline-flex h-9 items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-accent bg-accent text-accent-foreground font-semibold'
                        : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
