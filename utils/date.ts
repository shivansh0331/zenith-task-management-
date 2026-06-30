/**
 * Compares a date string (YYYY-MM-DD) to local today.
 * Trims off the time parts to compare days only.
 */
export const getLocalDateString = (dateInput: Date = new Date()): string => {
  const year = dateInput.getFullYear();
  const month = String(dateInput.getMonth() + 1).padStart(2, '0');
  const day = String(dateInput.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isToday = (dueDateStr: string): boolean => {
  const todayStr = getLocalDateString();
  return dueDateStr === todayStr;
};

export const isOverdue = (dueDateStr: string): boolean => {
  const todayStr = getLocalDateString();
  return dueDateStr < todayStr;
};

export const isUpcoming = (dueDateStr: string): boolean => {
  const todayStr = getLocalDateString();
  return dueDateStr >= todayStr;
};

export const formatReadableDate = (dateStr: string): string => {
  if (!dateStr) return '';
  
  const todayStr = getLocalDateString();
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = getLocalDateString(tomorrow);
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  if (dateStr === todayStr) {
    return 'Today';
  }
  if (dateStr === tomorrowStr) {
    return 'Tomorrow';
  }
  if (dateStr === yesterdayStr) {
    return 'Yesterday';
  }

  // Parse YYYY-MM-DD manually to avoid timezone shift issues of new Date(str)
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const date = new Date(year, month, day);
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: new Date().getFullYear() !== year ? 'numeric' : undefined,
    });
  }

  return dateStr;
};
