import React, { useState, useMemo } from 'react';
import {
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  DragEndEvent,
  DragOverEvent,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { Plus, ListTodo, Play, CheckCircle } from 'lucide-react';
import { Task, TaskStatus } from '@/types/task';
import { useTaskStore } from '@/store/useTaskStore';
import { TaskCard } from './TaskCard';
import { Button } from './ui/Button';

interface KanbanBoardProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onOpenCreateModal: () => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onEditTask,
  onDeleteTask,
  onOpenCreateModal,
}) => {
  const reorderTasks = useTaskStore((state) => state.reorderTasks);
  const moveTaskToStatus = useTaskStore((state) => state.moveTaskToStatus);

  // For responsive mobile column toggles
  const [activeMobileColumn, setActiveMobileColumn] = useState<TaskStatus>('Todo');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Crucial: Prevents click intercept on Edit/Delete buttons
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Group tasks by status and sort them by order
  const todoTasks = useMemo(
    () => tasks.filter((t) => t.status === 'Todo').sort((a, b) => a.order - b.order),
    [tasks]
  );
  const inProgressTasks = useMemo(
    () => tasks.filter((t) => t.status === 'In Progress').sort((a, b) => a.order - b.order),
    [tasks]
  );
  const completedTasks = useMemo(
    () => tasks.filter((t) => t.status === 'Completed').sort((a, b) => a.order - b.order),
    [tasks]
  );

  const columns: { status: TaskStatus; label: string; tasks: Task[]; color: string; icon: React.ReactNode }[] = [
    {
      status: 'Todo',
      label: 'Todo',
      tasks: todoTasks,
      color: 'bg-slate-400 dark:bg-slate-500',
      icon: <ListTodo className="h-4 w-4 text-slate-500" />,
    },
    {
      status: 'In Progress',
      label: 'In Progress',
      tasks: inProgressTasks,
      color: 'bg-blue-500',
      icon: <Play className="h-4 w-4 text-blue-500" />,
    },
    {
      status: 'Completed',
      label: 'Completed',
      tasks: completedTasks,
      color: 'bg-emerald-500',
      icon: <CheckCircle className="h-4 w-4 text-emerald-500" />,
    },
  ];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    reorderTasks(activeId, overId);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if dragging over a column container to immediately update status (visual feedback)
    const isColumn = ['Todo', 'In Progress', 'Completed'].includes(overId);
    if (isColumn) {
      const activeTask = tasks.find(t => t.id === activeId);
      if (activeTask && activeTask.status !== overId) {
        moveTaskToStatus(activeId, overId as TaskStatus);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      {/* Mobile Column Navigation Tabs */}
      <div className="flex border-b border-border bg-card rounded-xl p-1.5 shadow-xs transition-colors sm:hidden">
        {columns.map((col) => {
          const isActive = activeMobileColumn === col.status;
          return (
            <button
              key={col.status}
              onClick={() => setActiveMobileColumn(col.status)}
              className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-accent text-accent-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {col.icon}
              <span>{col.label}</span>
              <span
                className={`ml-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                  isActive
                    ? 'bg-accent-foreground/20 text-accent-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {col.tasks.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Column Layout & Mobile Toggle Render */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {columns.map((col) => {
          // In mobile, only display the active tab column
          const isMobileVisible = activeMobileColumn === col.status;
          
          return (
            <div
              key={col.status}
              className={`flex-col gap-4.5 sm:flex ${isMobileVisible ? 'flex' : 'hidden'}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.color}`} />
                  <h3 className="text-sm font-bold tracking-tight text-foreground">
                    {col.label}
                  </h3>
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-bold text-muted-foreground transition-colors">
                    {col.tasks.length}
                  </span>
                </div>
                
                {col.status === 'Todo' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onOpenCreateModal}
                    className="h-8 w-8 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Add task to Todo"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Droppable Column Area */}
              <KanbanColumn
                id={col.status}
                tasks={col.tasks}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            </div>
          );
        })}
      </div>
    </DndContext>
  );
};

interface KanbanColumnProps {
  id: TaskStatus;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, tasks, onEdit, onDelete }) => {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card/45 p-3 min-h-[500px] transition-colors"
    >
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-3.5">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
          ))}
          
          {/* Empty State placeholder within column */}
          {tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border/80 px-4 py-12 text-center transition-colors">
              <p className="text-xs font-medium text-muted-foreground">No tasks here</p>
              <p className="mt-1 text-[10px] text-muted-foreground/60 max-w-[150px]">
                Create a task or drag an existing one here.
              </p>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};
