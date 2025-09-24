'use client';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  text?: string;
}

export default function LoadingSpinner({ size = 'md', className, text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div className="relative">
        <div className={cn(
          'animate-spin rounded-full border-2 border-secondary-200',
          sizeClasses[size]
        )}>
          <div className={cn(
            'absolute inset-0 rounded-full border-2 border-transparent border-t-primary-600 animate-spin',
            sizeClasses[size]
          )}></div>
        </div>
        <div className={cn(
          'absolute inset-2 rounded-full bg-gradient-to-tr from-primary-400 to-primary-600 opacity-20 animate-pulse',
          size === 'sm' && 'inset-1',
          size === 'lg' && 'inset-3',
          size === 'xl' && 'inset-4'
        )}></div>
      </div>
      {text && (
        <p className="mt-3 text-sm font-medium text-secondary-600 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}