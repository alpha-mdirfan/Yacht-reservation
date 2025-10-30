'use client';

import { useEffect, useRef } from 'react';
// import 'firebaseui/dist/firebaseui.css';
import {
  EmailAuthProvider,
  setPersistence,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  fetchSignInMethodsForEmail,
} from 'firebase/auth';
import { auth as firebaseAuth } from '@/lib/firebase';
import type { auth as uiNS } from 'firebaseui';
import { auth as firebaseUiAuth } from 'firebaseui';

// Singleton a nivel de módulo
let uiSingleton: any | null = null;

export default function FirebaseUiAuth() {
  const startedRef = useRef(false);

  useEffect(() => {
    let unmounted = false;

    const run = async () => {
      const firebaseui = await import('firebaseui');

      // Persistencia con fallback
      try {
        await setPersistence(firebaseAuth, indexedDBLocalPersistence);
        console.log('[AUTH] Persistencia = indexedDBLocalPersistence');
      } catch {
        try {
          await setPersistence(firebaseAuth, browserLocalPersistence);
          console.log('[AUTH] Persistencia = browserLocalPersistence (fallback)');
        } catch {
          await setPersistence(firebaseAuth, inMemoryPersistence);
          console.warn('[AUTH] Persistencia = inMemoryPersistence (último recurso)');
        }
      }

      // Iframe → redirect; pestaña normal → popup
      const inIframe =
        typeof window !== 'undefined' && window.self !== window.top;
      const signInFlow: uiNS.Config['signInFlow'] = inIframe ? 'redirect' : 'popup';

      // Instancia sana (evita “deleted”)
      const Existing = (firebaseui as any).auth.AuthUI.getInstance();
      if (Existing && (Existing as any).isDeleted_) {
        uiSingleton = new (firebaseui as any).auth.AuthUI(firebaseAuth);
      } else {
        uiSingleton = Existing || new (firebaseui as any).auth.AuthUI(firebaseAuth);
      }

      // IMPORTANTE: si no usas One Tap, desactiva auto sign-in
      uiSingleton.disableAutoSignIn?.();

      const uiConfig: uiNS.Config = {
        callbacks: {
          signInSuccessWithAuthResult: () => {
            console.log('[AUTH] success: delego a AuthProvider');
            // devolvemos false => NO usar signInSuccessUrl
            return false;
          },
          signInFailure: async (error: any) => {
            console.error('[AUTH] signInFailure', error);
            const code = error?.code || '';
            const email = error?.customData?.email;
            if (
              email &&
              (code === 'firebaseui/anonymous-upgrade-merge-conflict' ||
                code === 'auth/account-exists-with-different-credential')
            ) {
              try {
                const methods = await fetchSignInMethodsForEmail(firebaseAuth, email);
                console.warn('[AUTH] Métodos existentes para', email, methods);
                // TODO: aquí podremos disparar flujo de "link credentials"
              } catch (e) {
                console.error('[AUTH] fetchSignInMethodsForEmail falló', e);
              }
            }
          },
          uiShown: () => console.log('[AUTH] UI mostrada'),
        },
        signInFlow,
        // NO usar signInSuccessUrl si devolvemos false arriba
        credentialHelper: firebaseUiAuth.CredentialHelper.NONE,
        signInOptions: [
          { provider: EmailAuthProvider.PROVIDER_ID, requireDisplayName: true },
        ],
      };

      const containerSelector = '#firebaseui-auth-container';
      const el = document.querySelector(containerSelector);
      if (!el) {
        console.warn('[AUTH] No hay contenedor', containerSelector, '— skip.');
        return;
      }

      if (!startedRef.current) {
        try {
          // Limpia estado visual si ya estaba iniciado
          try { uiSingleton?.reset?.(); } catch {}
          uiSingleton.start(containerSelector, uiConfig);
          startedRef.current = true;
        } catch (e: any) {
          // Reparación si venía “deleted”
          if (String(e?.message || '').includes('deleted')) {
            uiSingleton = new (firebaseui as any).auth.AuthUI(firebaseAuth);
            uiSingleton.start(containerSelector, uiConfig);
            startedRef.current = true;
          } else {
            throw e;
          }
        }
      }

      // Helpers de depuración en dev o ?debug=1
      const debugOn =
        process.env.NODE_ENV !== 'production' ||
        (typeof window !== 'undefined' && window.location.search.includes('debug=1'));
      if (debugOn) {
        (window as any).__authMethods = async (email: string) => {
          console.log('[DBG] fetchSignInMethodsForEmail:', email);
          const methods = await fetchSignInMethodsForEmail(firebaseAuth, email);
          console.log('[DBG] Métodos =>', methods);
          return methods;
        };
        (window as any).__authProject = () => {
          const { options } = firebaseAuth.app as any;
          const info = {
            projectId: options.projectId,
            authDomain: options.authDomain,
            apiKey: options.apiKey,
            appId: options.appId,
            storageBucket: options.storageBucket,
          };
          console.log('[DBG project]', info);
          return info;
        };
        console.log('[DBG helpers] __authMethods/__authProject disponibles');
      }
    };

    run();

    // Cleanup al desmontar (navegación fuera de /login)
    return () => {
      unmounted = true;
      try { uiSingleton?.reset?.(); } catch {}
    };
  }, []);

  return <div id="firebaseui-auth-container" />;
}
