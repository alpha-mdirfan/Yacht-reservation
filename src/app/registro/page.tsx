'use client';

import NextDynamic from 'next/dynamic';
import { LoadingState } from '@/components/layout/loading-state';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const FirebaseUiAuth = NextDynamic(
  () => import('@/app/auth/firebase-ui-auth'),
  {
    ssr: false,
    loading: () => <LoadingState message="Cargando autenticación..." />,
  }
);

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md p-6 rounded-xl shadow-lg border bg-card text-card-foreground">
        <h1 className="text-xl font-semibold mb-4 text-center">Crear cuenta</h1>
        <FirebaseUiAuth />
      </div>
    </main>
  );
}
