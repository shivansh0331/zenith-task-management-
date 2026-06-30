import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Flame, CalendarClock, CheckCircle, Hourglass } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';

export const StatsWidget: React.FC = () => {
  const getStats = useTaskStore((state) => state.getStats);
  const {
    total,
    todo,
    inProgress,
    completed,
    completionRate,
    upcomingCount,
    overdueCount,
  } = getStats();

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  const statCards = [
    {
      title: 'Total Tasks',
      value: total,
      icon: <ClipboardList className="h-5 w-5 text-accent" />,
      colorClass: 'bg-card text-foreground border-border',
      subtext: `${todo} todo • ${inProgress} active`,
    },
    {
      title: 'Active Progress',
      value: inProgress,
      icon: <Hourglass className="h-5 w-5 text-blue-500" />,
      colorClass: 'bg-card text-foreground border-border',
      subtext: 'Tasks currently in development',
    },
    {
      title: 'Completed Tasks',
      value: completed,
      icon: <CheckCircle className="h-5 w-5 text-emerald-500" />,
      colorClass: 'bg-card text-foreground border-border',
      subtext: `${completionRate}% completion rate`,
    },
    {
      title: 'Overdue Items',
      value: overdueCount,
      icon: <Flame className="h-5 w-5 text-red-500" />,
      colorClass: overdueCount > 0 
        ? 'bg-red-50/40 dark:bg-red-950/10 border-red-200 dark:border-red-900/40 text-foreground'
        : 'bg-card text-foreground border-border',
      subtext: overdueCount > 0 ? 'Action required immediately' : 'All clear!',
    },
    {
      title: 'Upcoming Tasks',
      value: upcomingCount,
      icon: <CalendarClock className="h-5 w-5 text-amber-500" />,
      colorClass: 'bg-card text-foreground border-border',
      subtext: 'Due today or in the future',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card, i) => (
          <motion.div
            key={card.title}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: i * 0.05 }}
            className={`flex flex-col justify-between rounded-xl border p-4.5 shadow-xs transition-colors ${card.colorClass}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {card.title}
              </span>
              {card.icon}
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight">{card.value}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{card.subtext}</p>
          </motion.div>
        ))}
      </div>

      {/* Progress Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="rounded-xl border border-border bg-card p-5 shadow-xs transition-colors"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Task Completion Rate</h3>
            <p className="text-xs text-muted-foreground">
              Overall completion rate of the current task list.
            </p>
          </div>
          <span className="text-lg font-bold text-accent sm:text-right">{completionRate}%</span>
        </div>

        {/* Progress Bar */}
        <div className="relative mt-4 h-2.5 w-full rounded-full bg-muted overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full rounded-full bg-accent"
          />
        </div>
      </motion.div>
    </div>
  );
};
