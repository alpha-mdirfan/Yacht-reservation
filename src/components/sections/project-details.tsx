'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import { FileText, Download, DollarSign, Lock, Users, Megaphone, CheckCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import type { ProjectData } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';

export function ProjectDetails({ project, projectSlug }: { project: ProjectData, projectSlug: string }) {
  const { user } = useAuth();
  const fundingPercentage = (project.metrics.fundingGoal > 0) ? (project.metrics.fundsRaised / project.metrics.fundingGoal) * 100 : 0;
  
  const FinancialsSection = project.packages && project.packages.length > 0 && (
    <TabsContent value="financials">
        <Card>
            <CardHeader>
                <CardTitle>Análisis Financiero y Proyecciones de Rentabilidad</CardTitle>
                {project.financialsDescription && <CardDescription>{project.financialsDescription}</CardDescription>}
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold mb-4">Rentabilidad por Paquete de Derechos Fiduciarios</h3>
                    <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                        {project.packages.filter(p => !p.isSoldOut).map((pkg, index) => (
                            <Card key={index} className="flex flex-col">
                                <CardHeader className="pb-4">
                                    <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                                    {pkg.rights && <CardDescription>{pkg.rights} Derechos Fiduciarios</CardDescription>}
                                </CardHeader>
                                <CardContent className="flex-grow space-y-3">
                                    <div className="text-3xl font-bold text-primary">${pkg.investment.toLocaleString('es-CO')} <span className="text-sm font-normal text-muted-foreground">COP</span></div>
                                    <ul className="space-y-2 text-sm text-muted-foreground">
                                        <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Renta Libre (proy.): ${pkg.monthlyIncome?.toLocaleString('es-CO')} COP</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Rentabilidad Mensual: {pkg.monthlyYield}</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Rentabilidad Anual: {pkg.annualYield}</li>
                                        <li className="flex items-center gap-2 font-semibold text-foreground"><CheckCircle className="h-4 w-4 text-green-500" /> Rent. + Valorización Anual: {pkg.totalAnnualYield}</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full" asChild>
                                        <Link href={`/invertir/${projectSlug}`}>Invertir</Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                        {project.packages.filter(p => p.isSoldOut).map((pkg, index) => (
                            <Card key={index} className="flex flex-col bg-muted/50 border-dashed">
                                <CardHeader className="pb-4">
                                <CardTitle className="text-2xl text-muted-foreground">{pkg.name}</CardTitle>
                                <CardDescription>Paquete {pkg.name}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow flex flex-col items-center justify-center space-y-3 text-center">
                                    <XCircle className="h-12 w-12 text-muted-foreground" />
                                    <p className="font-semibold text-muted-foreground">Actualmente agotado</p>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full" disabled>Agotado</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-muted-foreground pt-4 text-center">
                    Es importante considerar que estas proyecciones son estimaciones y pueden variar. La rentabilidad final depende de factores del sector turístico, la economía y la oferta y demanda del mercado, entre otros.
                </p>
            </CardContent>
        </Card>
    </TabsContent>
  );

  const DocumentsSection = project.documents && project.documents.length > 0 && (
    <TabsContent value="documents">
        <Card>
            <CardHeader>
                <CardTitle>Documentación del Proyecto</CardTitle>
                <CardDescription>Aquí puedes encontrar todos los documentos oficiales y multimedia del proyecto.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {project.documents.map((doc, index) => (
                    <div key={doc.id || index} className="flex items-center justify-between rounded-md border p-4">
                        <div className="flex items-center gap-4">
                            <FileText className="h-6 w-6 text-primary" />
                            <p className="font-medium">{doc.name}</p>
                        </div>
                         <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    {/* The div wrapper is necessary for the tooltip to work on a disabled button */}
                                    <div className="relative">
                                         <Button asChild variant="outline" size="icon" disabled={doc.isProtected && !user}>
                                             <a href={doc.isProtected && !user ? undefined : doc.url || '#'} target="_blank" rel="noopener noreferrer">
                                                 {doc.isProtected ? <Lock className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                                             </a>
                                         </Button>
                                    </div>
                                </TooltipTrigger>
                                {doc.isProtected && !user && (
                                    <TooltipContent>
                                        <p>Inicia sesión para descargar</p>
                                    </TooltipContent>
                                )}
                                {(!doc.isProtected || user) && (
                                    <TooltipContent>
                                        <p>Descargar documento</p>
                                    </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                ))}
            </CardContent>
        </Card>
    </TabsContent>
  );
  
  const UpdatesSection = project.updates && project.updates.length > 0 && (
     <TabsContent value="updates">
        <Card>
            <CardHeader>
                <CardTitle>Actualizaciones del Proyecto</CardTitle>
                <CardDescription>Sigue el progreso de la construcción y las últimas noticias.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {project.updates.map((update, index) => (
                    <div key={index} className="relative pl-6 before:absolute before:left-0 before:top-2 before:h-full before:w-px before:bg-border last:before:h-0">
                        <div className="absolute -left-1.5 top-2 h-3 w-3 rounded-full bg-primary ring-4 ring-background"></div>
                        <p className="text-xs text-muted-foreground">{update.date}</p>
                        <h4 className="font-semibold mt-1">{update.title}</h4>
                        <p className="mt-1 text-muted-foreground">{update.content}</p>
                    </div>
                ))}
            </CardContent>
        </Card>
    </TabsContent>
  );

  return (
    <section id="details" className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Detalles del Proyecto</div>
            <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl text-balance">{project.title}</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
              {project.longDescription}
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-5xl py-12 space-y-12">
            {project.metrics.fundingGoal > 0 && (
                 <Card>
                    <CardHeader>
                        <CardTitle>Métricas Clave</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-3">
                        <div className="md:col-span-2">
                            <Label className="text-sm font-medium text-muted-foreground">Progreso del Financiamiento</Label>
                            <div className="flex items-center gap-4 mt-2">
                                <Progress value={fundingPercentage} className="h-3" />
                                <span className="font-semibold text-primary">{Math.round(fundingPercentage)}%</span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                                ${project.metrics.fundsRaised.toLocaleString('es-CO')} de ${project.metrics.fundingGoal.toLocaleString('es-CO')}
                            </p>
                        </div>
                        <div className="flex flex-col items-start md:items-end">
                            <Label className="text-sm font-medium text-muted-foreground">Inversionistas</Label>
                            <div className="flex items-center gap-2 mt-2">
                                <Users className="h-6 w-6 text-primary" />
                                <span className="text-2xl font-bold">{project.metrics.investorCount}</span>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button size="lg" asChild>
                        <Link href={`/invertir/${projectSlug}`}>Invertir Ahora</Link>
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {project.images && project.images.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Galería del Proyecto</CardTitle>
                        <CardDescription>Visuales del sitio del proyecto, representaciones arquitectónicas y progreso.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Carousel className="w-full max-w-4xl mx-auto" opts={{ loop: true }}>
                        <CarouselContent>
                            {project.images.map((image, index) => (
                            <CarouselItem key={index}>
                                <div className="p-1">
                                <Card className="overflow-hidden">
                                    <CardContent className="flex aspect-video items-center justify-center p-0 relative">
                                    <Image
                                        src={image.imageUrl}
                                        alt={image.description}
                                        fill
                                        className="object-cover transition-transform duration-300 hover:scale-105"
                                        data-ai-hint={image.imageHint}
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    />
                                    </CardContent>
                                </Card>
                                </div>
                            </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="hidden sm:flex" />
                        <CarouselNext className="hidden sm:flex" />
                        </Carousel>
                    </CardContent>
                </Card>
            )}
            
          <Tabs defaultValue="financials" className="w-full">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3">
              {FinancialsSection && <TabsTrigger value="financials"><DollarSign className="mr-2 h-4 w-4" />Finanzas</TabsTrigger>}
              {DocumentsSection && <TabsTrigger value="documents"><FileText className="mr-2 h-4 w-4" />Documentos</TabsTrigger>}
              {UpdatesSection && <TabsTrigger value="updates" className="hidden sm:inline-flex"><Megaphone className="mr-2 h-4 w-4" />Actualizaciones</TabsTrigger>}
            </TabsList>

            {FinancialsSection}
            {DocumentsSection}
            {UpdatesSection}

          </Tabs>
        </div>
      </div>
    </section>
  );
}
