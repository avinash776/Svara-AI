'use client';

import { Toaster } from 'react-hot-toast';

export default function NotificationToast() {
  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      containerClassName=""
      containerStyle={{}}
      toastOptions={{
        // Define default options
        className: '',
        duration: 4000,
        style: {
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(12px)',
          color: '#374151',
          padding: '12px 16px',
          borderRadius: '12px',
          border: '1px solid rgba(229, 231, 235, 0.5)',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          fontSize: '14px',
          fontWeight: '500',
        },

        // Default options for specific types
        success: {
          duration: 3000,
          style: {
            background: 'rgba(34, 197, 94, 0.1)',
            backdropFilter: 'blur(12px)',
            color: '#15803d',
            border: '1px solid rgba(34, 197, 94, 0.2)',
          },
          iconTheme: {
            primary: '#22c55e',
            secondary: '#ffffff',
          },
        },
        
        error: {
          duration: 4000,
          style: {
            background: 'rgba(239, 68, 68, 0.1)',
            backdropFilter: 'blur(12px)',
            color: '#dc2626',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          },
          iconTheme: {
            primary: '#ef4444',
            secondary: '#ffffff',
          },
        },

        loading: {
          duration: Infinity,
          style: {
            background: 'rgba(59, 130, 246, 0.1)',
            backdropFilter: 'blur(12px)',
            color: '#2563eb',
            border: '1px solid rgba(59, 130, 246, 0.2)',
          },
          iconTheme: {
            primary: '#3b82f6',
            secondary: '#ffffff',
          },
        },
      }}
    />
  );
}