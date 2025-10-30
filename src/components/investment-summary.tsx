
'use client';

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/auth-provider";
import { Loader2 } from "lucide-react";
import type { Project } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { startInvestmentProcess } from "@/app/actions";
import { LoadingState } from "@/components/layout/loading-state";
import { AccessWall } from "@/components/layout/access-wall";

export function InvestmentSummary({ project }: { project: Project }) {
    const [investmentAmount, setInvestmentAmount] = useState(project.data.minimumInvestment);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    const { user, loading } = useAuth();
    const { toast } = useToast();
    
    const brokerageFee = useMemo(() => {
        if (!project.data.brokerageFeePercentage) return 0;
        return (investmentAmount * project.data.brokerageFeePercentage) / 100;
    }, [investmentAmount, project.data.brokerageFeePercentage]);

    const totalToFiduciary = investmentAmount;

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        setInvestmentAmount(isNaN(value) ? 0 : value);
    };

    const isAmountValid = investmentAmount >= project.data.minimumInvestment;

    const handleContinue = async () => {
        if (!isAmountValid) return;
        
        if (!user) {
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            router.push('/login');
            return;
        }
        
        if (user.kycStatus !== 'Verified') {
            sessionStorage.setItem('redirectAfterKyc', window.location.pathname);
            router.push('/registro/kyc');
            return;
        }
        
        setIsSubmitting(true);
        
        const result = await startInvestmentProcess({
            userId: user.uid,
            projectId: project.id,
            projectTitle: project.data.title,
            projectSlug: project.data.slug!,
            amount: investmentAmount,
        });

        setIsSubmitting(false);

        if (result.success && result.data?.attemptId) {
            router.push(`/invertir/${project.data.slug}/firmar?attemptId=${result.data.attemptId}`);
        } else {
            toast({ 
                variant: "destructive", 
                title: "Error", 
                description: result.error || "No se pudo iniciar el proceso de inversión." 
            });
        }
    };

    if (loading) {
        return <LoadingState message="Verificando sesión..." />;
    }
    
    if (user && user.kycStatus !== 'Verified') {
        return <AccessWall type="kyc" returnUrl={window.location.pathname} />;
    }

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Paso 1: Confirma tu Inversión</CardTitle>
                <CardDescription>Estás a punto de invertir en {project.data.title}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="investment-amount">Monto de Inversión (COP)</Label>
                    <Input
                        id="investment-amount"
                        type="number"
                        value={investmentAmount}
                        onChange={handleAmountChange}
                        min={project.data.minimumInvestment}
                        step="10000"
                        className="text-lg"
                        disabled={isSubmitting}
                    />
                    {!isAmountValid && investmentAmount > 0 && (
                        <p className="text-sm text-destructive">
                            El monto debe ser igual o superior a la inversión mínima de ${project.data.minimumInvestment.toLocaleString('es-CO')}.
                        </p>
                    )}
                </div>
                
                <Separator />

                <div className="space-y-4 text-sm">
                    <h4 className="font-semibold text-base">Resumen del Compromiso</h4>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Capital para la Fiducia:</span>
                        <span className="font-medium">${totalToFiduciary.toLocaleString('es-CO')}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Fee de Corretaje ({project.data.brokerageFeePercentage}%):</span>
                        <span className="font-medium">${brokerageFee.toLocaleString('es-CO')}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-base">
                        <span>Total a Pagar (Paso 2, vía Stripe):</span>
                        <span>${brokerageFee.toLocaleString('es-CO')}</span>
                    </div>
                     <p className="text-xs text-muted-foreground pt-2">
                        Nota: En el siguiente paso, pagarás el 'Fee de Corretaje' a través de nuestra pasarela de pagos segura (Stripe). Luego, recibirás un documento con instrucciones detalladas para transferir el 'Capital para la Fiducia' directamente a la cuenta del patrimonio autónomo.
                    </p>
                </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full" size="lg" disabled={!isAmountValid || isSubmitting} onClick={handleContinue}>
                    {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : (user ? 'Continuar a la Firma de Contrato' : 'Iniciar Sesión para Continuar')}
                </Button>
            </CardFooter>
        </Card>
    )
}
