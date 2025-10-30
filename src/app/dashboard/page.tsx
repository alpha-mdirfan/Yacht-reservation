
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { MoreHorizontal, ShieldAlert, Loader2, ChevronsRight, AlertCircle, Clock, CheckCircle, Rocket } from "lucide-react";
import { useAuth } from "@/context/auth-provider";
import type { KycStatus, Investment, InvestmentAttempt, InvestmentAttemptStatus } from "@/lib/types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { featureFlags } from '@/lib/config';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { getInvestmentsByUserId, getInvestmentAttemptsByUserId } from '@/lib/data-service';
import { LoadingState } from '@/components/layout/loading-state';

// --- MAPAS DE ESTADO Y COMPONENTES DE UI ---

const kycStatusMap: Record<KycStatus, { text: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    Verified: { text: "Verificado", variant: "default" },
    Pending: { text: "Pendiente", variant: "secondary" },
    Rejected: { text: "Rechazado", variant: "destructive" },
    Unverified: { text: "No Verificado", variant: "outline" },
};

const attemptStatusMap: Record<InvestmentAttemptStatus, { text: string; variant: "default" | "secondary" | "destructive" | "outline", icon: React.ElementType }> = {
    PendingSignature: { text: "Pendiente de Firma", variant: "secondary", icon: Clock },
    PendingPayment: { text: "Pendiente de Pago", variant: "secondary", icon: Clock },
    FailedPayment: { text: "Pago Fallido", variant: "destructive", icon: AlertCircle },
    Completed: { text: "Completado", variant: "default", icon: CheckCircle },
};


function KycVerificationBanner({ status }: { status: KycStatus }) {
    const info = kycStatusMap[status];

    if (status === 'Verified') {
        return (
            <div className="flex items-center gap-4">
                 <span className="text-sm text-muted-foreground">Estado de Verificación (KYC):</span>
                <Badge variant={info.variant}>{info.text}</Badge>
            </div>
        )
    }

    return (
        <Alert variant={status === 'Rejected' ? 'destructive' : 'default'}>
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>
                {status === 'Pending' && 'Verificación Pendiente'}
                {status === 'Rejected' && 'Verificación Rechazada'}
                {status === 'Unverified' && 'Verificación Incompleta'}
            </AlertTitle>
            <AlertDescription className="flex items-center justify-between">
                <span>
                    {status === 'Pending' && 'Estamos revisando tus documentos. Te notificaremos pronto.'}
                    {status === 'Rejected' && 'Hubo un problema con tus documentos. Por favor, revisa y vuelve a intentarlo.'}
                    {status === 'Unverified' && 'Completa la verificación para desbloquear todas las funciones.'}
                </span>
                <Button variant="secondary" size="sm" asChild>
                    <Link href="/registro/kyc">
                        {status === 'Rejected' ? 'Reintentar Verificación' : 'Completar Verificación'}
                    </Link>
                </Button>
            </AlertDescription>
        </Alert>
    );
}


export default function DashboardPage() {
    const { user, loading: authLoading } = useAuth();
    const [investments, setInvestments] = useState<Investment[]>([]);
    const [attempts, setAttempts] = useState<InvestmentAttempt[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        if (authLoading) {
            return;
        }
        if (!user) {
            setIsLoading(false);
            return;
        }

        async function fetchData() {
            setIsLoading(true);
            try {
                if (!user) return; // Explicit guard
                const [userInvestments, userAttempts] = await Promise.all([
                    getInvestmentsByUserId(user.uid),
                    getInvestmentAttemptsByUserId(user.uid)
                ]);
                setInvestments(userInvestments);
                setAttempts(userAttempts);
            } catch(error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchData();
    }, [user, authLoading]);

    if (authLoading) {
        return <LoadingState message="Verificando sesión..." />;
    }

    if (!user) {
        // The layout should handle the redirect, but this is a safeguard.
        return <LoadingState message="Sesión no encontrada. Redirigiendo..." />;
    }

    const portfolioValue = investments.reduce((acc, inv) => acc + inv.currentValue, 0);
    const totalInvested = investments.reduce((acc, inv) => acc + inv.investedAmount, 0);
    const portfolioReturn = totalInvested > 0 ? ((portfolioValue - totalInvested) / totalInvested) * 100 : 0;
    
    const userKycStatus = user.kycStatus;
    const isKycVerified = userKycStatus === 'Verified';

    const getContinueUrl = (attempt: InvestmentAttempt) => {
        switch (attempt.status) {
            case 'PendingSignature':
                return `/invertir/${attempt.projectSlug}/firmar?attemptId=${attempt.attemptId}`;
            case 'PendingPayment':
            case 'FailedPayment':
                 return `/invertir/${attempt.projectSlug}/pago?attemptId=${attempt.attemptId}&status=${attempt.status === 'FailedPayment' ? 'retry' : 'docusign_completed'}`;
            default:
                return '#';
        }
    };

    return (
        <main className="flex-1 space-y-6">
            <Card>
                <CardHeader className="pb-4">
                    <CardTitle>Bienvenido de nuevo, {user.name}!</CardTitle>
                    <CardDescription>Este es tu centro de control de inversiones.</CardDescription>
                </CardHeader>
                <CardContent>
                    <KycVerificationBanner status={userKycStatus} />
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Valor del Portafolio</CardTitle>
                        <span className="text-muted-foreground">$</span>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        ) : (
                            <>
                                <div className="text-2xl font-bold">${portfolioValue.toLocaleString('es-CO')}</div>
                                <p className={`text-xs ${portfolioReturn >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                                    {portfolioReturn >= 0 ? '+' : ''}{portfolioReturn.toFixed(2)}% de retorno total
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Invertido</CardTitle>
                        <span className="text-muted-foreground">#</span>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        ) : (
                            <>
                                <div className="text-2xl font-bold">${totalInvested.toLocaleString('es-CO')}</div>
                                <p className="text-xs text-muted-foreground">
                                    en {investments.length} {investments.length === 1 ? 'proyecto' : 'proyectos'}
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>
                 {investments.length === 0 && !isLoading && (
                    <Card className="flex flex-col items-center justify-center text-center">
                        <CardHeader>
                            <Rocket className="h-8 w-8 text-primary mx-auto mb-2" />
                            <CardTitle>Inicia tu Portafolio</CardTitle>
                            <CardDescription>¡Es el momento de poner tu dinero a trabajar!</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild>
                                <Link href="/#projects">Explorar Proyectos</Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
            
            {/* --- Inversiones en Proceso --- */}
            <Card>
                <CardHeader>
                    <CardTitle>Inversiones en Proceso</CardTitle>
                    <CardDescription>Aquí puedes ver y continuar con las inversiones que aún no has completado.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Proyecto</TableHead>
                                <TableHead className="hidden sm:table-cell">Monto</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={4} className="h-24 text-center"><LoadingState message="Cargando intentos..."/></TableCell></TableRow>
                            ) : attempts.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="h-24 text-center">No tienes inversiones en proceso.</TableCell></TableRow>
                            ) : (
                                attempts.map((attempt) => {
                                    const statusInfo = attemptStatusMap[attempt.status];
                                    const StatusIcon = statusInfo.icon;
                                    return (
                                    <TableRow key={attempt.attemptId}>
                                        <TableCell className="font-medium">{attempt.projectTitle}</TableCell>
                                        <TableCell className="hidden sm:table-cell">${attempt.amount.toLocaleString('es-CO')}</TableCell>
                                        <TableCell>
                                            <Badge variant={statusInfo.variant} className="gap-1">
                                                <StatusIcon className="h-3 w-3" />
                                                {statusInfo.text}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild size="sm">
                                                <Link href={getContinueUrl(attempt)}>
                                                    Continuar Proceso <ChevronsRight className="ml-2 h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Mis Inversiones Completadas</CardTitle>
                    <CardDescription>Un resumen de los proyectos en los que has invertido.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Proyecto</TableHead>
                                <TableHead className="hidden md:table-cell">Monto Invertido</TableHead>
                                <TableHead>Valor Actual</TableHead>
                                <TableHead>
                                    <span className="sr-only">Acciones</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        <LoadingState message="Cargando inversiones..." />
                                    </TableCell>
                                </TableRow>
                            ) : investments.length === 0 ? (
                                    <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        Aún no tienes inversiones. ¡Explora nuestros proyectos!
                                    </TableCell>
                                </TableRow>
                            ) : (
                                investments.map((investment) => (
                                    <TableRow key={investment.id}>
                                        <TableCell className="font-medium">{investment.projectTitle}</TableCell>
                                        <TableCell className="hidden md:table-cell">${investment.investedAmount.toLocaleString('es-CO')}</TableCell>
                                        <TableCell>${investment.currentValue.toLocaleString('es-CO')}</TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                        <span className="sr-only">Toggle menu</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/proyectos/${investment.projectSlug}`}>
                                                            Ver Proyecto
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    {featureFlags.secondaryMarket && (
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    {/* This div is necessary for the tooltip to work on a disabled item */}
                                                                    <div className={!isKycVerified ? 'relative' : ''}>
                                                                        <DropdownMenuItem
                                                                            disabled={!isKycVerified}
                                                                            onSelect={(e) => !isKycVerified && e.preventDefault()}
                                                                            asChild
                                                                        >
                                                                            <Link href={`/dashboard/vender/${investment.id}`}>
                                                                                Poner a la Venta
                                                                            </Link>
                                                                        </DropdownMenuItem>
                                                                    </div>
                                                                </TooltipTrigger>
                                                                {!isKycVerified && (
                                                                    <TooltipContent>
                                                                        <p>Verifica tu identidad para vender.</p>
                                                                    </TooltipContent>
                                                                )}
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
                    <CardFooter>
                    <div className="text-xs text-muted-foreground">
                        { !isLoading && `Mostrando ${investments.length} de ${investments.length} inversiones.`}
                    </div>
                </CardFooter>
            </Card>
        </main>
    );
}
