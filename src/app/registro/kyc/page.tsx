'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ShieldCheck, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/context/auth-provider';
import { KnowInvestmentLogo } from '@/components/know-investment-logo';
import { createTruoraIdentityProcess } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function KycPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const handleStartVerification = async () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "Error de Autenticación",
                description: "Debes iniciar sesión para verificar tu identidad.",
            });
            router.push('/login');
            return;
        }

        setIsLoading(true);

        try {
            const returnUrl = sessionStorage.getItem('redirectAfterKyc');
            if (returnUrl) {
              sessionStorage.setItem('redirectAfterLogin', returnUrl);
            }
            
            const result = await createTruoraIdentityProcess({ userId: user.uid });

            if (result.success && result.data?.processUrl) {
                window.location.href = result.data.processUrl;
            } else {
                toast({
                    variant: "destructive",
                    title: "Error al Iniciar Verificación",
                    description: result.error || "No se pudo iniciar el proceso. Por favor, inténtalo de nuevo más tarde.",
                });
                setIsLoading(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error Inesperado",
                description: "Ocurrió un problema técnico. Por favor, contacta a soporte.",
            });
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-background px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <KnowInvestmentLogo />
                    </div>
                    <CardTitle>Verificación de Identidad (KYC)</CardTitle>
                    <CardDescription>Un último paso para proteger tu cuenta y tus inversiones. Serás redirigido a nuestro socio de verificación Truora.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col items-center text-center space-y-4 p-4 rounded-lg bg-muted/50 border">
                        <UserCheck className="h-12 w-12 text-primary" />
                        <h3 className="font-semibold">Proceso Seguro y Rápido</h3>
                        <p className="text-sm text-muted-foreground">
                            Utilizamos a Truora, un líder en verificación de identidad, para garantizar que tus datos estén siempre protegidos. El proceso solo toma unos minutos.
                        </p>
                    </div>
                    <Alert>
                        <ShieldCheck className="h-4 w-4" />
                        <AlertTitle>¿Qué necesitas?</AlertTitle>
                        <AlertDescription>
                            Ten a la mano tu documento de identidad (Cédula de Ciudadanía, Extranjería o Pasaporte) y asegúrate de estar en un lugar con buena iluminación.
                        </AlertDescription>
                    </Alert>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                    <Button className="w-full" onClick={handleStartVerification} disabled={isLoading || !user}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Redirigiendo...
                            </>
                        ) : (
                            'Iniciar Verificación Segura'
                        )}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                        Al continuar, serás redirigido al portal seguro de Truora para completar el proceso.
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
