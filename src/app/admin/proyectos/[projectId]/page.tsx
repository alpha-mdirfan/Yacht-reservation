'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProjectDataSchema, type ProjectData, type Developer } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getProjectById, getAllDevelopers } from '@/lib/data-service';
import { createProject, updateProject } from '@/app/actions';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Trash2, PlusCircle, Info, DollarSign, Building, Images, Megaphone } from 'lucide-react';
import { LoadingState } from '@/components/layout/loading-state';
import { v4 as uuidv4 } from 'uuid';

// Los valores por defecto ahora cumplen estrictamente con el tipo ProjectData.
// Se eliminó el Partial y se completaron todos los campos requeridos.
const defaultProjectValues: ProjectData = {
    id: undefined,
    slug: undefined,
    title: '',
    shortDescription: '',
    longDescription: '',
    location: 'Ciudad, País',
    whatsappNumber: '573001234567',
    googleMapsUrl: 'https://maps.google.com/...',
    minimumInvestment: 0,
    estimatedYield: 0,
    totalExpectedReturn: '',
    investmentTerm: '',
    brokerageFeePercentage: 0,
    developerId: '',
    legalStructure: '',
    fiduciaryEntity: '',
    realEstateRegistration: '',
    assetType: '',
    metrics: { fundsRaised: 0, fundingGoal: 0, investorCount: 0 },
    packages: [],
    financialsDescription: '',
    images: [],
    documents: [],
    faqs: [],
    updates: [],
    cta: { title: '¿Listo para invertir?', subtitle: 'Forma parte de este increíble proyecto.' },
    status: 'draft',
    createdAt: undefined,
    updatedAt: undefined,
    createdBy: undefined,
};

export default function ProjectFormPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const { toast } = useToast();
    
    const projectId = params.projectId as string;
    const isNewProject = projectId === 'nuevo';
    
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availableDevelopers, setAvailableDevelopers] = useState<Developer[]>([]);

    const form = useForm<ProjectData>({
        resolver: zodResolver(ProjectDataSchema),
        defaultValues: defaultProjectValues, // Ya no se necesita aserción de tipo.
    });
    
    const { fields: images, append: appendImage, remove: removeImage } = useFieldArray({ control: form.control, name: "images" });
    const { fields: faqs, append: appendFaq, remove: removeFaq } = useFieldArray({ control: form.control, name: "faqs" });
    const { fields: documents, append: appendDocument, remove: removeDocument } = useFieldArray({ control: form.control, name: "documents" });

    useEffect(() => {
        async function loadInitialData() {
            try {
                const [developers, project] = await Promise.all([
                    getAllDevelopers(),
                    isNewProject ? Promise.resolve(null) : getProjectById(projectId)
                ]);

                setAvailableDevelopers(developers);

                if (project) {
                    // Hacemos un merge para asegurar que todos los campos, incluyendo los nuevos, estén presentes.
                    const mergedData = { ...defaultProjectValues, ...project.data };
                    form.reset(mergedData);
                } else {
                    form.reset(defaultProjectValues);
                }
            } catch (error) {
                toast({
                    variant: 'destructive',
                    title: 'Error al Cargar Datos',
                    description: 'No se pudieron cargar los desarrolladores o los datos del proyecto.',
                });
            } finally {
                setIsLoading(false);
            }
        }
        loadInitialData();
    }, [projectId, isNewProject, form, toast]);
    
    async function onSubmit(data: ProjectData) {
        if (!user) {
            toast({
                variant: 'destructive',
                title: 'Error de Autenticación',
                description: 'Debes iniciar sesión para guardar un proyecto.',
            });
            return;
        }
        
        setIsSubmitting(true);
        const plainData = JSON.parse(JSON.stringify(data));

        const result = isNewProject 
            ? await createProject({ projectData: plainData, creatorId: user.uid })
            : await updateProject({ projectId, projectData: plainData, updaterId: user.uid });

        setIsSubmitting(false);

        if (result.success) {
            toast({
                title: `Proyecto ${isNewProject ? 'creado' : 'actualizado'}`,
                description: `El proyecto "${data.title}" se ha guardado correctamente.`,
            });
            router.push('/admin');
        } else {
            toast({
                variant: 'destructive',
                title: 'Error al Guardar el Proyecto',
                description: result.error || 'Ocurrió un error desconocido.',
            });
        }
    }
    
    if (isLoading) {
        return <LoadingState message="Cargando datos del proyecto..." />;
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold">{isNewProject ? 'Crear Nuevo Proyecto' : 'Editar Proyecto'}</h1>
                        <p className="text-muted-foreground truncate">{isNewProject ? 'Rellena los campos para añadir un nuevo proyecto.' : `Estás editando: ${form.getValues('title')}`}</p>
                    </div>
                    <Button type="submit" disabled={isSubmitting || !user}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Guardar Proyecto
                    </Button>
                </div>

                <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 md:grid-cols-5">
                        <TabsTrigger value="general"><Info className="mr-2 h-4 w-4" />General</TabsTrigger>
                        <TabsTrigger value="financials"><DollarSign className="mr-2 h-4 w-4" />Financiero</TabsTrigger>
                        <TabsTrigger value="legal"><Building className="mr-2 h-4 w-4" />Legal</TabsTrigger>
                        <TabsTrigger value="media"><Images className="mr-2 h-4 w-4" />Media</TabsTrigger>
                        <TabsTrigger value="content"><Megaphone className="mr-2 h-4 w-4" />Contenido</TabsTrigger>
                    </TabsList>

                    {/* General Tab */}
                    <TabsContent value="general" className="pt-6">
                        <Card>
                             <CardHeader>
                                <CardTitle>Información General</CardTitle>
                                <CardDescription>Datos básicos y descriptivos del proyecto.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                               <FormField control={form.control} name="title" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Título del Proyecto</FormLabel>
                                        <FormControl><Input {...field} placeholder="Ej: Mawala Bahía Secreta" /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="status" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Estado</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="draft">Borrador</SelectItem>
                                                <SelectItem value="pending_approval">Pendiente de Aprobación</SelectItem>
                                                <SelectItem value="published">Publicado</SelectItem>
                                                <SelectItem value="archived">Archivado</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="shortDescription" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Descripción Corta</FormLabel>
                                        <FormControl><Textarea {...field} placeholder="Un paraíso de lujo y exclusividad en el Caribe colombiano..." /></FormControl>
                                        <FormDescription>Aparecerá en las tarjetas de previsualización (1-2 frases).</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="longDescription" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Descripción Larga</FormLabel>
                                        <FormControl><Textarea {...field} rows={6} placeholder="Mawala es un desarrollo turístico y residencial de ultra lujo..." /></FormControl>
                                        <FormDescription>Se mostrará en la sección de detalles de la página del proyecto.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="location" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Ubicación</FormLabel>
                                        <FormControl><Input {...field} placeholder="Ciudad, País" /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="googleMapsUrl" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>URL de Google Maps</FormLabel>
                                        <FormControl><Input {...field} placeholder="Pega aquí la URL completa de Google Maps" /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="whatsappNumber" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Número de WhatsApp para Asesor</FormLabel>
                                        <FormControl><Input {...field} placeholder="573101234567" /></FormControl>
                                         <FormDescription>Incluye el código de país, sin el "+".</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Financials Tab */}
                    <TabsContent value="financials" className="pt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Datos Financieros</CardTitle>
                                <CardDescription>Cifras clave para los inversionistas.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <FormField control={form.control} name="minimumInvestment" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Inversión Mínima (COP)</FormLabel>
                                        <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="estimatedYield" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Rentabilidad Estimada (% E.A.)</FormLabel>
                                        <FormControl><Input type="number" step="0.01" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="totalExpectedReturn" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Retorno Total Esperado (Anual)</FormLabel>
                                        <FormControl><Input {...field} placeholder="Ej: Hasta 21% (incl. valorización)" /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="brokerageFeePercentage" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fee Corretaje (%)</FormLabel>
                                        <FormControl><Input type="number" step="0.1" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="metrics.fundingGoal" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Meta de Financiación (COP)</FormLabel>
                                        <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="metrics.fundsRaised" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fondos Recaudados (COP)</FormLabel>
                                        <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                         <FormDescription>Actualiza este campo manualmente.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="metrics.investorCount" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nº de Inversionistas</FormLabel>
                                        <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                        <FormDescription>Actualiza este campo manualmente.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    
                    {/* Legal Tab */}
                    <TabsContent value="legal" className="pt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Información Legal y Estructural</CardTitle>
                                <CardDescription>Define los actores y la estructura legal del proyecto.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <FormField control={form.control} name="developerId" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Desarrollador Principal</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un desarrollador" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {availableDevelopers.map(dev => (
                                                    <SelectItem key={dev.id} value={dev.id}>{dev.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="fiduciaryEntity" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Entidad Fiduciaria</FormLabel>
                                        <FormControl><Input {...field} placeholder="Ej: Alianza Fiduciaria S.A." /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="legalStructure" render={({ field }) => (
                                    <FormItem className="md:col-span-2">
                                        <FormLabel>Estructura Legal</FormLabel>
                                        <FormControl><Textarea {...field} placeholder="Describe la estructura legal, como Fideicomiso Mercantil..." /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Media Tab */}
                    <TabsContent value="media" className="pt-6 space-y-6">
                         <Card>
                            <CardHeader>
                                <CardTitle>Imágenes del Proyecto</CardTitle>
                                <CardDescription>Gestiona la galería. La primera imagen se usará como imagen principal (hero).</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {images.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start p-4 border rounded-lg">
                                        <FormField control={form.control} name={`images.${index}.imageUrl`} render={({ field }) => (
                                            <FormItem className='md:col-span-2'>
                                                <FormLabel>URL de la Imagen</FormLabel>
                                                <FormControl><Input {...field} placeholder="https://picsum.photos/..." /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`images.${index}.imageHint`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Pista para IA</FormLabel>
                                                <FormControl><Input {...field} placeholder="ej: modern building" /></FormControl>
                                                <FormDescription className="text-xs">1-2 palabras clave.</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`images.${index}.description`} render={({ field }) => (
                                            <FormItem className="md:col-span-3">
                                                <FormLabel>Descripción (Alt text)</FormLabel>
                                                <FormControl><Textarea {...field} rows={2} placeholder="Una breve descripción de la imagen." /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <div className="md:col-span-3 flex justify-end">
                                            <Button type="button" variant="destructive" size="sm" onClick={() => removeImage(index)}>
                                                <Trash2 className="mr-2 h-4 w-4" /> Eliminar Imagen
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                <Button type="button" variant="outline" onClick={() => appendImage({ id: uuidv4(), imageUrl: `https://picsum.photos/seed/${uuidv4()}/1200/800`, description: '', imageHint: '' })}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Añadir Imagen
                                </Button>
                            </CardContent>
                        </Card>
                          <Card>
                            <CardHeader>
                                <CardTitle>Documentos del Proyecto</CardTitle>
                                <CardDescription>Gestiona los documentos descargables. Marcar como protegido requiere que el usuario inicie sesión.</CardDescription>
                            </CardHeader>
                             <CardContent className="space-y-4">
                                {documents.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end p-4 border rounded-lg">
                                        <FormField control={form.control} name={`documents.${index}.name`} render={({ field }) => (
                                            <FormItem className='md:col-span-2'>
                                                <FormLabel>Nombre del Documento</FormLabel>
                                                <FormControl><Input {...field} placeholder="Ej: Contrato Fiduciario" /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`documents.${index}.isProtected`} render={({ field }) => (
                                            <FormItem className="flex flex-row items-center justify-start rounded-lg border p-3 shadow-sm h-10">
                                                <FormControl>
                                                    <input type="checkbox" checked={field.value} onChange={field.onChange} className="mr-2 h-4 w-4" />
                                                </FormControl>
                                                <FormLabel className="text-sm font-normal">¿Es protegido?</FormLabel>
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`documents.${index}.url`} render={({ field }) => (
                                            <FormItem className="md:col-span-3">
                                                <FormLabel>URL del Documento</FormLabel>
                                                <FormControl><Input {...field} placeholder="URL al archivo en Firebase Storage..." /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <div className="md:col-span-3 flex justify-end">
                                             <Button type="button" variant="destructive" size="sm" onClick={() => removeDocument(index)}>
                                                <Trash2 className="mr-2 h-4 w-4" /> Eliminar Documento
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                <Button type="button" variant="outline" onClick={() => appendDocument({ id: uuidv4(), name: '', url: '', isProtected: true })}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Añadir Documento
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    
                    {/* Content Tab */}
                    <TabsContent value="content" className="pt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Preguntas Frecuentes (FAQ)</CardTitle>
                                <CardDescription>Añade preguntas y respuestas que aparecerán en la página del proyecto.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {faqs.map((field, index) => (
                                    <div key={field.id} className="space-y-4 p-4 border rounded-lg relative">
                                        <FormField control={form.control} name={`faqs.${index}.question`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Pregunta</FormLabel>
                                                <FormControl><Input {...field} placeholder="¿Cuál es la rentabilidad esperada?" /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`faqs.${index}.answer`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Respuesta</FormLabel>
                                                <FormControl><Textarea {...field} placeholder="La rentabilidad proyectada se basa en..." /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <div className="flex justify-end">
                                            <Button type="button" variant="ghost" size="sm" onClick={() => removeFaq(index)}>
                                                <Trash2 className="mr-2 h-4 w-4" /> Eliminar FAQ
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                <Button type="button" variant="outline" onClick={() => appendFaq({ id: uuidv4(), question: '', answer: '' })}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Añadir Pregunta
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </form>
        </Form>
    );
}
