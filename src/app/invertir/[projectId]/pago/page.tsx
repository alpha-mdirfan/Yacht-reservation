'use client';

import { Suspense } from 'react';
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from '@/components/layout/loading-state';

// El contenido original del componente se ha comentado para desactivar la lógica de pago
/*
import { useEffect, useState } from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-provider';
import type { Project, InvestmentAttempt } from '@/lib/types';
import { Loader2, CreditCard, CheckCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { createStripeCheckoutSession, archiveInvestmentDocuments } from '@/app/actions';
import { v4 as uuidv4 } from 'uuid';
import { getProjectBySlug, getInvestmentAttemptById } from '@/lib/data-service';
import { AccessWall } from '@/components/layout/access-wall';

async function updateInvestmentAttemptStatus(attemptId: string, status: 'Completed' | 'FailedPayment') {
    console.log(`[INFO]: Simulando actualización del intento ${attemptId} al estado: ${status}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    return { success: true };
}
*/

function PaymentContent() {
    // -- LÓGICA DE PAGO DESACTIVADA --
    // La autenticación está deshabilitada, por lo que esta página no puede funcionar.

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Paso 3: Realizar el Pago</CardTitle>
                <CardDescription>
                    La sección de pagos se encuentra temporalmente deshabilitada por mantenimiento del sistema de autenticación.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center text-muted-foreground">
                    <p>Por favor, vuelve más tarde. Disculpa las molestias.</p>
                </div>
            </CardContent>
        </Card>
    );
}

export default function PaymentPage() {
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
    );
}
