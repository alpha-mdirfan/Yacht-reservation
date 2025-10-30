'use client';

import Link from 'next/link';
import { Button } from '../ui/button';
import { useAuth } from '@/context/auth-provider';
import { KnowInvestmentLogo } from '../know-investment-logo';
import { Skeleton } from '../ui/skeleton';

export function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
          <KnowInvestmentLogo />
        </div>
        <nav className="flex items-center gap-4 text-sm lg:gap-6">
           <Link
              href="/#projects"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              Proyectos
            </Link>
             <Link
              href="/nosotros"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              Quiénes Somos
            </Link>
             <Link
              href="/faq"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              FAQs
            </Link>
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {loading ? (
            <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
            </div>
          ) : (
            <>
              {user ? (
                <>
                  <Button variant="ghost" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                  <Button onClick={() => logout()}>Cerrar Sesión</Button>
                </>
              ) : (
                <>
                    <Button variant="ghost" asChild>
                        <Link href="/login">Ingresar</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/registro">Registrarse</Link>
                    </Button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
