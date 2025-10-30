
'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-provider';
import type { Project, SecondaryMarketPurchase, SaleOrder } from '@/lib/types';
import { Loader2, CreditCard, CheckCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { createStripeCheckoutSession } from '@/app/actions';
import { getSecondaryMarketPurchaseById } from '@/lib/data-service';
import { LoadingState } from '@/components/layout/loading-state';
import { AccessWall } from '@/components/layout/access-wall';

const KIG_SECONDARY_MARKET_COMMISSION_RATE = 0.03; // 3% commission

function PaymentContent() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const { user, loading: authLoading } = useAuth();

    const [details, setDetails] = useState<(SecondaryMarketPurchase & { project: Project; saleOrder: SaleOrder }) | null>(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    
    const purchaseId = params.purchaseId as string;
    const docusignStatus = searchParams.get('status');

    useEffect(() => {
        if (!purchaseId) return;

        async function fetchData() {
            try {
                const fetchedDetails = await getSecondaryMarketPurchaseById(purchaseId);
                setDetails(fetchedDetails);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        }
        fetchData();
    }, [purchaseId]);

    // Maneja el retorno de Stripe
    useEffect(() => {
        const paymentStatus = searchParams.get('payment_status');
        if (paymentStatus === 'success') {
            toast({ title: '¡Pago Exitoso!', description: 'Tu compra en el mercado secundario se ha completado.' });
            router.replace('/dashboard/mis-transacciones');
        } else if (paymentStatus === 'cancelled') {
            toast({ variant: 'destructive', title: 'Pago Cancelado', description: 'Has cancelado el proceso de pago.' });
            router.replace('/dashboard/mis-transacciones');
        }
    }, [searchParams, router, toast]);

    if (!details || authLoading) {
        return <LoadingState message="Cargando información de pago..." />;
    }

    if (!user) {
        return <AccessWall type="login" />;
    }
    
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { project, saleOrder, ...purchase } = details;
    
    if (docusignStatus !== 'docusign_completed') {
       return <AccessWall type="docusign" />;
   }
    
    // El comprador paga el precio de la participación + la comisión
    const brokerageFee = purchase.amount * KIG_SECONDARY_MARKET_COMMISSION_RATE;
    const totalToPay = purchase.amount + brokerageFee; 
    const totalToPayCents = Math.round(totalToPay * 100);

    const handlePayment = async () => {
        if (!user) {
            toast({ variant: "destructive", title: "Error", description: "Debes iniciar sesión para pagar." });
            return;
        }

        setIsProcessingPayment(true);
        try {
            const result = await createStripeCheckoutSession({
                projectId: project.id,
                projectSlug: project.data.slug!,
                projectTitle: project.data.title,
                userId: user.uid,
                userName: user.name,
                userEmail: user.email,
                amountToPay: totalToPayCents,
                transactionId: purchase.purchaseId,
                transactionType: 'SecondaryPurchase',
            });

            if (result.success && result.data?.checkoutUrl) {
                window.location.href = result.data.checkoutUrl;
            } else {
                 toast({
                    variant: "destructive",
                    title: "Error al Iniciar el Pago",
                    description: result.error || "No se pudo conectar con el servicio de pagos."
                });
                setIsProcessingPayment(false);
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error Inesperado" });
            setIsProcessingPayment(false);
        }
    };

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Paso 3: Realizar el Pago (Mercado Secundario)</CardTitle>
                <CardDescription>
                    ¡Contrato de cesión firmado! El último paso es realizar el pago para completar la compra de la participación.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4 text-sm rounded-lg border p-4">
                     <h4 className="font-semibold text-base">Resumen de Compra</h4>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Proyecto:</span>
                        <span className="font-medium">{project.data.title}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Monto de la Participación:</span>
                        <span className="font-medium">${purchase.amount.toLocaleString('es-CO')}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Comisión KIG ({(KIG_SECONDARY_MARKET_COMMISSION_RATE * 100).toFixed(0)}%):</span>
                        <span className="font-medium">${brokerageFee.toLocaleString('es-CO')}</span>
                    </div>
                    <Separator />
                     <div className="flex justify-between font-bold text-lg">
                        <span>Total a Pagar:</span>
                        <span>${totalToPay.toLocaleString('es-CO')}</span>
                    </div>
                </div>
                 <p className="text-xs text-muted-foreground pt-2 text-center">
                    Serás redirigido a Stripe, nuestra pasarela de pagos segura, para completar la transacción. Los fondos serán transferidos al vendedor una vez confirmada la transacción por ambas partes.
                </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
                 <Button className="w-full" size="lg" onClick={handlePayment} disabled={isProcessingPayment}>
                    {isProcessingPayment ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Procesando...</>
                    ) : (
                        <><CreditCard className="mr-2 h-4 w-4" /> Pagar ${totalToPay.toLocaleString('es-CO')} con Stripe</>
                    )}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/mis-transacciones')}>
                    Cancelar y Volver al Mercado
                </Button>
            </CardFooter>
        </Card>
    );
}

export default function SecondaryPaymentPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1 py-12 md:py-24">
                 <div className="container px-4 md:px-6">
                    <Suspense fallback={<LoadingState />}>
                        <PaymentContent />
                    </Suspense>
                </div>
            </main>
            <Footer />
        </div>
    )
}

    