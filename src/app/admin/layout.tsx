'use client';

import { KnowInvestmentLogo } from "@/components/know-investment-logo";
// import { AccessWall } from "@/components/layout/access-wall";
// import { LoadingState } from "@/components/layout/loading-state";
// import { useAuth } from "@/context/auth-provider";
import { LayoutDashboard, LogOut, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    // const { user, loading } = useAuth();
    const pathname = usePathname();

    // -- LÓGICA DE AUTENTICACIÓN DESACTIVADA --
    // if (loading) {
    //     return <LoadingState message="Verificando credenciales de administrador..." />;
    // }
    //
    // if (!user || user.role !== 'super_admin') {
    //     return <AccessWall type="admin_only" />;
    // }

    const navItems = [
        { href: "/admin", label: "Proyectos", icon: LayoutDashboard },
        { href: "/admin/usuarios", label: "Usuarios", icon: Users },
        { href: "/dashboard", label: "Volver al Dashboard", icon: LogOut },
    ];

    // Mostramos un mensaje indicando que la sección está desactivada
    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            <div className="text-center p-8 border rounded-lg shadow-md">
                <h1 className="text-2xl font-bold mb-4">Sección de Administración Deshabilitada</h1>
                <p>La autenticación está siendo revisada. Esta sección no está accesible temporalmente.</p>
            </div>
        </div>
    );

    /* El layout original se encuentra debajo por si se necesita restaurar
    return (
        <div className="flex min-h-screen w-full">
            <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-muted/40 sm:flex">
                <nav className="flex flex-col gap-4 p-4">
                    <div className="flex h-16 items-center">
                        <KnowInvestmentLogo />
                        <h1 className="ml-2 text-lg font-bold">KIG Admin</h1>
                    </div>

                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${
                                pathname.startsWith(item.href) && item.href !== '/admin/usuarios' || pathname === item.href ? "bg-primary/10 text-primary" : ""
                            }`}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </aside>
            <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-64 w-full">
                <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                    {/* Header content if needed * /}
                </header>
                <main className="p-4 sm:px-6 sm:py-0">
                    {children}
                </main>
            </div>
        </div>
    );*/
}
