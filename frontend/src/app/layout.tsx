import NotificationToast from '@/components/ui/NotificationToast';
import { AuthProvider } from '@/context/AuthContext';
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SvaraAI - Task & Project Management',
  description: 'Beautiful and powerful task and project management system built with Next.js 15 and Express.js',
  keywords: ['task management', 'project management', 'productivity', 'kanban', 'dashboard'],
  authors: [{ name: 'SvaraAI Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-secondary-50 antialiased">
                <AuthProvider>
          {children}
          <NotificationToast />
        </AuthProvider>
      </body>
    </html>
  );
}