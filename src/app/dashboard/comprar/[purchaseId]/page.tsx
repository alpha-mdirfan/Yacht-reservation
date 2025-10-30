
'use client';

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ContractDisplay } from "@/components/contract-display";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/context/auth-provider";
import type { Project, SecondaryMarketPurchase, SaleOrder } from "@/lib/types";
import { getSecondaryMarketPurchaseById } from "@/lib/data-service";
import { LoadingState } from "@/components/layout/loading-state";
import { AccessWall } from "@/components/layout/access-wall";

function PurchaseContent() {
    const params = useParams();
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    
    const [transactionData, setTransactionData] = useState<(SecondaryMarketPurchase & { project: Project, saleOrder: SaleOrder }) | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const purchaseId = params.purchaseId as string;
    
    useEffect(() => {
        if (authLoading) return;
        
        if (!user) {
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            router.push('/login');
            return;
        }

        if (!purchaseId) {
            setError("ID de compra no encontrado.");
            setIsLoading(false);
            return;
        }

        async function fetchData() {
            setIsLoading(true);
            try {
                const fetchedData = await getSecondaryMarketPurchaseById(purchaseId);
                if (!fetchedData) {
                    throw new Error("Purchase not found or you don't have permission to view it.");
                }
                // Security check: ensure the logged-in user is the buyer
                if (!user) { // Explicit guard
                    throw new Error("User not authenticated.");
                }
                if (fetchedData.buyerUserId !== user.uid) {
                    throw new Error("You are not authorized to view this purchase.");
                }
                setTransactionData(fetchedData);
            } catch (error) {
                console.error("Error fetching data for secondary purchase:", error);
                setError(error instanceof Error ? error.message : "An unknown error occurred.");
            } finally {
                setIsLoading(false);
            }
        }
        
        fetchData();

    }, [purchaseId, user, authLoading, router]);


    if (isLoading || authLoading) {
        return <LoadingState message="Verificando estado y preparando contrato de cesión..." />;
    }

    if (!user) {
        return <LoadingState message="Redirigiendo al inicio de sesión..." />;
    }

    if (user.kycStatus !== 'Verified') {
        return <AccessWall type="kyc" returnUrl={window.location.pathname} />;
    }
    
    if (error || !transactionData) {
        return <AccessWall type="invalid" returnUrl="/dashboard/mis-transacciones" />;
    }

    const { project, ...purchase } = transactionData;

    return (
         <div className="container py-12 md:py-24">
            <ContractDisplay 
                project={{
                    id: project.id,
                    slug: project.data.slug!,
                    title: project.data.title,
                    brokerageFeePercentage: project.data.brokerageFeePercentage, 
                }}
                transaction={{
                    id: purchase.purchaseId,
                    type: 'SecondaryPurchase',
                    amount: purchase.amount,
                }}
                user={user} 
            />
        </div>
    )
}

export default function SecondaryMarketPurchasePage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1">
                <Suspense fallback={<LoadingState />}>
                    <PurchaseContent />
                </Suspense>
            </main>
            <Footer />
        </div>
    )
}
