'use client';

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User, KycStatus } from '@/lib/types';

// INTERFACES Y CONTEXTO SIMULADOS
interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  updateUserKycStatus: (status: KycStatus) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// HOOK SIMULADO
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// PROVEEDOR NEUTRALIZADO
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  
  // Siempre devuelve un usuario nulo y finaliza la carga inmediatamente.
  const user: User | null = null;
  const loading = false;

  // Las funciones de acción ahora no hacen nada o redirigen de forma segura.
  const logout = useCallback(async () => {
    console.log("[AUTH PROVIDER NEUTRALIZADO] Logout llamado. Redirigiendo a /login.");
    router.push('/login');
  }, [router]);

  const updateUserKycStatus = useCallback(async (status: KycStatus) => {
    console.log(`[AUTH PROVIDER NEUTRALIZADO] Se intentó actualizar KYC a ${status}. No se realiza ninguna acción.`);
    // No hacer nada, ya que no hay usuario.
  }, []);
  
  // Proporciona el estado simulado al resto de la aplicación.
  return (
    <AuthContext.Provider value={{ user, loading, logout, updateUserKycStatus }}>
      {children}
    </AuthContext.Provider>
  );
}
