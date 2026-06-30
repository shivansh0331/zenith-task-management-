import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Calendar, Pencil, Trash2, AlertCircle, Play, Check, RotateCcw } from 'lucide-react';
import { Task } from '@/types/task';
import { useTaskStore } from '@/store/useTaskStore';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { formatReadableDate, isOverdue, isToday } from '@/utils/date';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  const updateTask = useTaskStore((state) => state.updateTask);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityVariants = {
    Low: 'low' as const,
    Medium: 'medium' as const,
    High: 'high' as const,
  };

  const statusVariants = {
    Todo: 'todo' as const,
    'In Progress': 'in-progress' as const,
    Completed: 'completed' as const,
  };

  const overdue = isOverdue(task.dueDate) && task.status !== 'Completed';
  const today = isToday(task.dueDate) && task.status !== 'Completed';

  let dateColorClass = 'text-muted-foreground';
  let DateIcon = Calendar;
  if (overdue) {
    dateColorClass = 'text-red-600 dark:text-red-400 font-semibold';
    DateIcon = AlertCircle;
  } else if (today) {
    dateColorClass = 'text-amber-600 dark:text-amber-400 font-semibold';
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex flex-col justify-between rounded-xl border border-border bg-card p-4.5 shadow-xs transition-all duration-200 hover:shadow-md hover:border-border-hover ${
        isDragging
          ? 'opacity-40 border-dashed border-accent ring-2 ring-accent/20 z-50'
          : 'opacity-100'
      }`}
    >
      <div>
        {/* Card Header (Priority Badge + Actions / Drag Handle) */}
        <div className="flex items-center justify-between gap-2">
          <Badge variant={priorityVariants[task.priority]}>{task.priority}</Badge>
          
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(task)}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Edit Task"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(task.id)}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-red-500 cursor-pointer"
              title="Delete Task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
            
            {/* Grip handle for dragging */}
            <div
              {...attributes}
              {...listeners}
              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-accent"
              title="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" />
            </div>
          </div>

          {/* Backup grip handle visible on mobile touch screens */}
          <div
            {...attributes}
            {...listeners}
            className="sm:hidden flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </div>
        </div>

        {/* Card Title */}
        <h4 className="mt-3 text-sm font-semibold tracking-tight text-foreground line-clamp-1">
          {task.title}
        </h4>

        {/* Card Description */}
        {task.description ? (
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground/40 italic">No description provided</p>
        )}
      </div>

      {/* Card Footer (Due Date & Status Action) */}
      <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
        <div className={`flex items-center gap-1.5 text-xs ${dateColorClass}`}>
          <DateIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{formatReadableDate(task.dueDate)}</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Quick status transitions */}
          {task.status === 'Todo' && (
            <button
              onClick={() => updateTask(task.id, { status: 'In Progress' })}
              className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 bg-blue-500/10 hover:bg-blue-500/20 py-1 px-2.5 rounded-md border border-blue-500/10 cursor-pointer transition-colors duration-150"
              title="Start Task"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Start</span>
            </button>
          )}
          {task.status === 'In Progress' && (
            <button
              onClick={() => updateTask(task.id, { status: 'Completed' })}
              className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20 py-1 px-2.5 rounded-md border border-emerald-500/10 cursor-pointer transition-colors duration-150"
              title="Complete Task"
            >
              <Check className="h-3 w-3" />
              <span>Complete</span>
            </button>
          )}
          {task.status === 'Completed' && (
            <button
              onClick={() => updateTask(task.id, { status: 'In Progress' })}
              className="flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:text-slate-500 bg-slate-500/10 hover:bg-slate-500/20 py-1 px-2 rounded-md border border-slate-500/10 cursor-pointer transition-colors duration-150"
              title="Reopen Task"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reopen</span>
            </button>
          )}
          <Badge variant={statusVariants[task.status]}>{task.status}</Badge>
        </div>
      </div>
    </div>
  );
};
