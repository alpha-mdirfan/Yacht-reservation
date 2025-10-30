import type { Project } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export function ProjectCard({ project }: { project: Project }) {
    const { id, data } = project;
    const heroImage = data.images && data.images.length > 0 ? data.images[0] : null;
    const fundingPercentage = data.metrics.fundingGoal > 0 ? (data.metrics.fundsRaised / data.metrics.fundingGoal) * 100 : 0;

    // A project without a slug is not yet ready to be viewed publicly.
    if (!data.slug) {
        return null;
    }

    return (
        <Card className="flex flex-col h-full overflow-hidden">
             {heroImage && (
                 <div className="relative aspect-video">
                    <Image
                        src={heroImage.imageUrl}
                        alt={heroImage.description || data.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        data-ai-hint={heroImage.imageHint}
                    />
                </div>
            )}
            <CardHeader>
                <CardTitle>{data.title}</CardTitle>
                <CardDescription>{data.shortDescription}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Rentabilidad Estimada</p>
                        <p className="font-semibold">{data.estimatedYield}% E.A.</p>
                    </div>
                     <div>
                        <p className="text-muted-foreground">Inversión Mínima</p>
                        <p className="font-semibold">${data.minimumInvestment.toLocaleString('es-CO')}</p>
                    </div>
                </div>
                 {data.metrics.fundingGoal > 0 && (
                    <div>
                        <p className="text-sm text-muted-foreground mb-1">Progreso</p>
                        <Progress value={fundingPercentage} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1 text-right">{Math.round(fundingPercentage)}% financiado</p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button asChild className="w-full">
                    <Link href={`/proyectos/${data.slug}`}>Ver Oportunidad</Link>
                </Button>
            </CardFooter>
        </Card>
    )
}
