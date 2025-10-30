'use client';

// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { cn } from "@/lib/utils";
// import { useAuth } from "@/context/auth-provider";
// import { useState, useEffect } from "react";
// import { featureFlags } from "@/lib/config";
// import { Button } from "@/components/ui/button";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
// import { User, LogOut, Loader2, Wrench } from "lucide-react";
// import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { useToast } from "@/hooks/use-toast";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
// import { updateUserProfile } from "@/app/actions";
// import { LoadingState } from "@/components/layout/loading-state";

// const profileFormSchema = z.object({
//   name: z.string().min(2, { message: "El nombre debe tener al menos 2 caracteres." }),
// });

// function ProfileEditDialog() { 
//     return null; // Componente completamente desactivado
// }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // const pathname = usePathname();
  // const router = useRouter();
  // const { user, logout, loading } = useAuth();
  
  // -- LÓGICA DE AUTENTICACIÓN Y REDIRECCIÓN DESACTIVADA --
  // useEffect(() => {
  //   if (!loading && !user) {
  //       console.log("[DashboardLayout] Carga finalizada, pero no hay usuario. Redirigiendo a /login...");
  //       sessionStorage.setItem('redirectAfterLogin', pathname);
  //       router.push('/login');
  //   }
  // }, [user, loading, pathname, router]);

  // -- ESTADOS DE CARGA DESACTIVADOS --
  // if (loading) {
  //     return <LoadingState message="Cargando tu dashboard..." />;
  // }
  // if (!user) {
  //     return <LoadingState message="Verificando sesión..." />;
  // }
  
  // Mostramos un mensaje indicando que la sección está desactivada
  return (
    <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center p-8 border rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Dashboard Deshabilitado</h1>
            <p>La autenticación está siendo revisada. Esta sección no está accesible temporalmente.</p>
        </div>
    </div>
  );

  /* El layout original se encuentra debajo
  const navItems = [
    { href: "/dashboard", label: "Portafolio" },
    ...(featureFlags.secondaryMarket ? [{ href: "/dashboard/mis-transacciones", label: "Mercado Secundario" }] : []),
    { href: "/#projects", label: "Explorar Proyectos" },
  ];

  const getInitials = (name: string | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  return (
    <div className="flex flex-col min-h-screen bg-muted/40">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 justify-between">
           <div className="flex items-center gap-4">
              
            </div>
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <ProfileEditDialog />
                  {user.role === 'super_admin' && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="flex items-center">
                        <Wrench className="mr-2 h-4 w-4" />
                        Back-Office
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
        </header>
        <div className="px-4 sm:px-6">
            <nav className="flex flex-wrap items-center space-x-2 border-b">
                {navItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                    "border-b-2 py-3 px-4 text-sm font-medium transition-colors",
                    pathname.startsWith(item.href) && item.href !== "/" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                >
                    {item.label}
                </Link>
                ))}
            </nav>
        </div>
      <main className="p-4 sm:p-6">{children}</main>
    </div>
  )
  */
}
