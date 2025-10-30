
'use client';

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ContractDisplay } from "@/components/contract-display";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/context/auth-provider";
import { getProjectBySlug, getInvestmentAttemptById } from "@/lib/data-service";
import type { Project, InvestmentAttempt } from "@/lib/types";
import { LoadingState } from "@/components/layout/loading-state";
import { AccessWall } from "@/components/layout/access-wall";

function SignContractContent() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    
    const [project, setProject] = useState<Project | null>(null);
    const [attempt, setAttempt] = useState<InvestmentAttempt | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const slug = params.projectId as string;
    const attemptId = searchParams.get('attemptId');
    
    useEffect(() => {
        if (authLoading) {
            return;
        }

        if (!user) {
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname + window.location.search);
            router.push('/login');
            return;
        }
        
        if (!attemptId || !slug) {
            setError("Faltan datos de la transacción (ID de intento o slug).");
            setIsLoading(false);
            return;
        }

        async function fetchData() {
            setIsLoading(true);
            try {
                const [fetchedProject, fetchedAttempt] = await Promise.all([
                    getProjectBySlug(slug),
                    getInvestmentAttemptById(attemptId as string)
                ]);

                if (!fetchedProject || !fetchedAttempt) {
                    throw new Error("Intento o Proyecto no encontrado.");
                }
                
                if (fetchedProject.id !== fetchedAttempt.projectId) {
                    throw new Error("Inconsistencia de datos: El intento de inversión no corresponde a este proyecto.");
                }

                if (!user) { // Explicit guard
                    throw new Error("User not authenticated.");
                }
                if (fetchedAttempt.userId !== user.uid) {
                    throw new Error("No estás autorizado para ver este intento de inversión.");
                }

                setProject(fetchedProject);
                setAttempt(fetchedAttempt);

            } catch (error) {
                console.error("Error fetching data for signing:", error);
                setError(error instanceof Error ? error.message : "Ocurrió un error desconocido.");
            } finally {
                setIsLoading(false);
            }
        }
        
        fetchData();

    }, [slug, attemptId, user, authLoading, router]);


    if (isLoading || authLoading) {
        return <LoadingState message="Verificando estado y preparando contrato..." />;
    }

    if (!user) {
        return <LoadingState message="Redirigiendo al inicio de sesión..." />;
    }

    if (user.kycStatus !== 'Verified') {
        return <AccessWall type="kyc" returnUrl={window.location.pathname + window.location.search} />;
    }
    
    if (error || !attempt || !project) {
        return <AccessWall type="invalid" returnUrl={`/proyectos/${slug}`} />;
    }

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
                    id: attempt.attemptId,
                    type: 'PrimaryInvestment',
                    amount: attempt.amount
                }}
                user={user} 
            />
        </div>
    )
}

export default function SignContractPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1">
                <Suspense fallback={<LoadingState message="Cargando página de firma..." />}>
                    <SignContractContent />
                </Suspense>
            </main>
            <Footer />
        </div>
    )
}
