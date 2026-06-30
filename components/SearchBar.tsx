import React, { forwardRef } from 'react';
import { Search } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';

export const SearchBar = forwardRef<HTMLInputElement>((_, ref) => {
  const searchQuery = useTaskStore((state) => state.filters.searchQuery);
  const setSearchQuery = useTaskStore((state) => state.setSearchQuery);

  return (
    <div className="relative flex-1">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <Search className="h-4.5 w-4.5 text-muted-foreground" />
      </div>
      <input
        ref={ref}
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search tasks by title or description..."
        className="block w-full rounded-lg border border-border bg-card py-2.5 pl-10 pr-16 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:ring-1 focus:ring-accent focus:outline-hidden transition-colors"
      />
      {/* Keyboard Shortcut Indicator */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground shadow-xs select-none">
          Alt + S
        </kbd>
      </div>
    </div>
  );
});

SearchBar.displayName = 'SearchBar';
