'use client';

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { InvestmentSummary } from "@/components/investment-summary";
import { getProjectBySlug } from "@/lib/data-service";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/types";
import { LoadingState } from "@/components/layout/loading-state";

export default function InvestPage() {
    const params = useParams();
    const slug = params.projectId as string;
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (slug) {
            getProjectBySlug(slug)
                .then(proj => {
                    if (!proj) {
                        notFound();
                    } else {
                        setProject(proj);
                    }
                })
                .catch(() => notFound())
                .finally(() => setLoading(false));
        }
    }, [slug]);

    if (loading) {
        return <LoadingState message="Cargando proyecto..." />;
    }
    
    if (!project) {
        return notFound();
    }

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1 py-12 md:py-24">
                <div className="container px-4 md:px-6">
                    <InvestmentSummary project={project} />
                </div>
            </main>
            <Footer />
        </div>
    )
}
