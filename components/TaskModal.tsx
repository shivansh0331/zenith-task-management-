import React, { useState } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { Task, TaskPriority, TaskStatus } from '@/types/task';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { getLocalDateString } from '@/utils/date';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, task }) => {
  const { addTask, updateTask } = useTaskStore();
  
  const [title, setTitle] = useState(task ? task.title : '');
  const [description, setDescription] = useState(task ? task.description : '');
  const [priority, setPriority] = useState<TaskPriority>(task ? task.priority : 'Medium');
  const [status, setStatus] = useState<TaskStatus>(task ? task.status : 'Todo');
  const [dueDate, setDueDate] = useState(task ? task.dueDate : getLocalDateString());
  const [errors, setErrors] = useState<{ title?: string }>({});

  const isEditMode = !!task;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrors({ title: 'Task title is required' });
      return;
    }

    if (isEditMode && task) {
      updateTask(task.id, {
        title: trimmedTitle,
        description: description.trim(),
        priority,
        status,
        dueDate,
      });
    } else {
      addTask(trimmedTitle, description.trim(), priority, status, dueDate);
    }

    onClose();
  };

  const priorities: TaskPriority[] = ['Low', 'Medium', 'High'];
  const statuses: TaskStatus[] = ['Todo', 'In Progress', 'Completed'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Task' : 'Create New Task'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Task Title */}
        <div className="space-y-1.5">
          <label htmlFor="task-title" className="text-xs font-bold text-foreground uppercase tracking-wider">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (e.target.value.trim()) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            placeholder="e.g. Write unit tests"
            className={`block w-full rounded-lg border bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:outline-hidden transition-colors ${
              errors.title
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-border focus:border-accent focus:ring-accent'
            }`}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'title-error' : undefined}
          />
          {errors.title && (
            <p id="title-error" className="text-xs font-semibold text-red-500 mt-1">
              {errors.title}
            </p>
          )}
        </div>

        {/* Task Description */}
        <div className="space-y-1.5">
          <label htmlFor="task-desc" className="text-xs font-bold text-foreground uppercase tracking-wider">
            Description
          </label>
          <textarea
            id="task-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add detailed task notes here..."
            rows={3.5}
            className="block w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:ring-1 focus:ring-accent focus:outline-hidden transition-colors resize-none"
          />
        </div>

        {/* Due Date picker */}
        <div className="space-y-1.5">
          <label htmlFor="task-due" className="text-xs font-bold text-foreground uppercase tracking-wider">
            Due Date
          </label>
          <input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="block w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground focus:border-accent focus:ring-1 focus:ring-accent focus:outline-hidden transition-colors cursor-pointer"
            required
          />
        </div>

        {/* Priority selection pills */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-foreground uppercase tracking-wider">Priority</span>
          <div className="grid grid-cols-3 gap-2">
            {priorities.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`inline-flex h-10 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  priority === p
                    ? p === 'Low'
                      ? 'border-green-500 bg-green-500/10 text-green-700 dark:text-green-400'
                      : p === 'Medium'
                      ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      : 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-400'
                    : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Status Selection pills (only in Edit mode, or also in Create mode to set initial) */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-foreground uppercase tracking-wider">Status</span>
          <div className="grid grid-cols-3 gap-2">
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`inline-flex h-10 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  status === s
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Actions Footer */}
        <div className="flex justify-end gap-3 border-t border-border pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditMode ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
