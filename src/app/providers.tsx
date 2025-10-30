'use client';

import { Suspense } from 'react';
import { AuthProvider } from '@/context/auth-provider';
import { Toaster } from '@/components/ui/toaster';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <AuthProvider>
        {children}
      </AuthProvider>
      <Toaster />
    </Suspense>
  );
}
