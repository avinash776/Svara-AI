import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date) {
  const now = new Date();
  const targetDate = new Date(date);
  const diffInSeconds = (now.getTime() - targetDate.getTime()) / 1000;

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const diffInMinutes = diffInSeconds / 60;
  if (diffInMinutes < 60) {
    return `${Math.floor(diffInMinutes)} minutes ago`;
  }

  const diffInHours = diffInMinutes / 60;
  if (diffInHours < 24) {
    return `${Math.floor(diffInHours)} hours ago`;
  }

  const diffInDays = diffInHours / 24;
  if (diffInDays < 7) {
    return `${Math.floor(diffInDays)} days ago`;
  }

  return formatDate(date);
}

export function isOverdue(deadline: string | Date) {
  return new Date(deadline) < new Date();
}

export function getDaysUntilDeadline(deadline: string | Date) {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffInTime = deadlineDate.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInTime / (1000 * 3600 * 24));
  return diffInDays;
}

export function getPriorityColor(priority: 'low' | 'medium' | 'high') {
  switch (priority) {
    case 'high':
      return 'border-danger-200 bg-danger-50 text-danger-700';
    case 'medium':
      return 'border-warning-200 bg-warning-50 text-warning-700';
    case 'low':
      return 'border-success-200 bg-success-50 text-success-700';
    default:
      return 'border-secondary-200 bg-secondary-50 text-secondary-700';
  }
}

export function getStatusColor(status: 'todo' | 'in-progress' | 'done') {
  switch (status) {
    case 'done':
      return 'border-success-200 bg-success-50 text-success-700';
    case 'in-progress':
      return 'border-primary-200 bg-primary-50 text-primary-700';
    case 'todo':
      return 'border-secondary-200 bg-secondary-50 text-secondary-700';
    default:
      return 'border-secondary-200 bg-secondary-50 text-secondary-700';
  }
}

export function generateAvatarUrl(name: string, size: number = 40) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
  
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(initials)}&size=${size}&backgroundColor=3b82f6&color=ffffff`;
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function calculateTaskProgress(tasks: any[]) {
  if (tasks.length === 0) return 0;
  
  const completedTasks = tasks.filter(task => task.status === 'done').length;
  return Math.round((completedTasks / tasks.length) * 100);
}

export function groupTasksByStatus(tasks: any[]) {
  return {
    todo: tasks.filter(task => task.status === 'todo'),
    'in-progress': tasks.filter(task => task.status === 'in-progress'),
    done: tasks.filter(task => task.status === 'done'),
  };
}