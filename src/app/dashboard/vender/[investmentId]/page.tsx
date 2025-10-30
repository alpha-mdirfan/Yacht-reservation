
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, UploadCloud, FileText, Loader2, Send, Banknote, Landmark, ShieldAlert, CheckCircle, Eye } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/auth-provider';
import { LoadingState } from '@/components/layout/loading-state';

// Simulación de datos de inversión. En una app real, esto vendría de una API.
const getInvestmentData = (id: string) => {
    if (!id) return null;
    return {
        id: id,
        projectTitle: 'Mawala Bahía Secreta',
        currentValue: 78589000,
    };
};

const KIG_COMMISSION_RATE = 0.03; // 3% commission

type Step = 'price' | 'documents' | 'bank_details' | 'review';

async function submitSaleForApproval(data: { investmentId: string, askPrice: number }) {
    console.log("Simulando envío de oferta de venta para aprobación:", data);
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("El proceso simulado en el servidor incluiría:");
    console.log("1. Crear un nuevo documento 'SaleOffer' en Firestore con estado 'pending_approval'.");
    console.log("2. Guardar los documentos subidos en Firebase Storage en la carpeta del usuario.");
    console.log("3. Notificar a los administradores sobre la nueva oferta para revisión.");
    return { success: true, message: "Tu oferta ha sido enviada para revisión. Será publicada en 1-24 horas tras la aprobación." };
}


function KycWall() {
    return (
        <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <ShieldAlert className="w-16 h-16 text-primary" />
                </div>
                <CardTitle>Verificación de Identidad Requerida</CardTitle>
                <CardDescription>Para poder vender tus participaciones, primero necesitamos verificar tu perfil.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">
                    Este es un requisito para garantizar la seguridad de todas las transacciones en el mercado secundario. Una vez verificado, podrás continuar con el proceso de venta.
                </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 sm:flex-row">
                <Button className="w-full sm:w-auto" asChild>
                    <Link href="/registro/kyc">Iniciar Verificación</Link>
                </Button>
                <Button variant="ghost" className="w-full sm:w-auto" asChild>
                    <Link href="/dashboard/mis-transacciones">Volver al Mercado</Link>
                </Button>
            </CardFooter>
        </Card>
    )
}

export default function SellParticipationPage() {
    const router = useRouter();
    const params = useParams();
    const { toast } = useToast();
    const { user, loading } = useAuth();
    const investmentId = params.investmentId as string;
    
    const investment = getInvestmentData(investmentId);

    const [step, setStep] = useState<Step>('price');
    const [askPrice, setAskPrice] = useState(investment?.currentValue || 0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (loading) {
        return <LoadingState message="Verificando sesión..." />;
    }

    if (!user) return null;

    if (!investment) {
        return (
            <main className="flex-1 p-4 sm:px-6 sm:py-0">
                <div className="py-6 text-center">
                    <p>No se encontraron datos para esta inversión.</p>
                     <Button variant="link" asChild><Link href="/dashboard">Volver al portafolio</Link></Button>
                </div>
            </main>
        )
    }

    const commission = askPrice * KIG_COMMISSION_RATE;
    const netProceeds = askPrice - commission;

    const handleSubmitForApproval = async () => {
        setIsSubmitting(true);
        
        try {
            const result = await submitSaleForApproval({
                investmentId,
                askPrice,
            });

            if (result.success) {
                toast({
                    title: 'Solicitud Enviada para Aprobación',
                    description: result.message || 'Tu oferta de venta ha sido enviada. Serás notificado en 1-24 horas cuando sea revisada y publicada.',
                    action: <CheckCircle className="text-green-500" />
                });
                router.push('/dashboard/mis-transacciones');
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Error al enviar',
                    description: result.message || 'No se pudo procesar tu solicitud.',
                });
                 setIsSubmitting(false);
            }
        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'Error de Red',
                description: 'No se pudo conectar con el servidor.',
            });
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 'price':
                return (
                    <CardContent>
                        <div className="space-y-4 py-4">
                            <div className="flex items-baseline justify-between rounded-lg border p-4">
                                <span className="text-sm text-muted-foreground">Valor Actual Estimado</span>
                                <span className="font-semibold text-lg">${investment.currentValue.toLocaleString('es-CO')}</span>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="ask-price">¿A qué precio quieres vender tu participación? (COP)</Label>
                                <Input
                                    id="ask-price"
                                    type="number"
                                    value={askPrice}
                                    onChange={(e) => setAskPrice(Number(e.target.value))}
                                    className="text-lg"
                                />
                                {askPrice < investment.currentValue && askPrice > 0 && (
                                    <p className="text-xs text-destructive">Estás vendiendo por debajo del valor actual estimado.</p>
                                )}
                                 {askPrice <= 0 && (
                                    <p className="text-xs text-destructive">El precio de venta debe ser mayor a cero.</p>
                                )}
                            </div>
                            <Separator />
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Comisión KIG ({(KIG_COMMISSION_RATE * 100).toFixed(0)}%)</span>
                                    <span className="font-medium">- ${commission.toLocaleString('es-CO')}</span>
                                </div>
                                <div className="flex justify-between font-bold text-base">
                                    <span>Recibido Neto (Estimado)</span>
                                    <span>${netProceeds.toLocaleString('es-CO')}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                );
            case 'documents':
                 return (
                    <CardContent>
                        <div className="space-y-6 py-4">
                            <p className="text-sm text-muted-foreground">
                                Para dar transparencia y confianza a los compradores, necesitamos que subas los siguientes documentos. Estos serán revisados por nuestro equipo antes de publicar la oferta.
                            </p>
                            <div className="space-y-4">
                                <Label>Documentos Requeridos</Label>
                                 <div className="flex items-center justify-between rounded-md border p-4">
                                    <div className='flex items-center gap-3'>
                                        <FileText className='h-6 w-6 text-primary' />
                                        <span className="font-medium text-sm">Extracto Fiduciario (titularidad)</span>
                                    </div>
                                    <Button variant="outline" size="sm"><UploadCloud className="mr-2 h-4 w-4" />Subir Archivo</Button>
                                </div>
                                <div className="flex items-center justify-between rounded-md border p-4">
                                    <div className='flex items-center gap-3'>
                                        <FileText className='h-6 w-6 text-primary' />
                                        <span className="font-medium text-sm">Extractos de rendimientos (últimos 24m si aplica)</span>
                                    </div>
                                    <Button variant="outline" size="sm"><UploadCloud className="mr-2 h-4 w-4" />Subir Archivo</Button>
                                </div>
                                <div className="flex items-center justify-between rounded-md border p-4">
                                    <div className='flex items-center gap-3'>
                                        <FileText className='h-6 w-6 text-primary' />
                                        <span className="font-medium text-sm">Presentación de resultados del operador</span>
                                    </div>
                                    <Button variant="outline" size="sm"><UploadCloud className="mr-2 h-4 w-4" />Subir Archivo</Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                );
            case 'bank_details':
                return (
                    <CardContent>
                        <div className="space-y-6 py-4">
                            <div className="flex items-start gap-4">
                                <Landmark className='h-8 w-8 text-primary mt-1' />
                                <div>
                                    <h4 className="font-medium">Detalles Bancarios para el Desembolso</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Ingresa la cuenta donde recibirás los fondos una vez se complete la venta. Esta información se mantendrá segura y solo se usará para el pago.
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bank-name">Banco</Label>
                                    <Select required>
                                        <SelectTrigger id="bank-name">
                                            <SelectValue placeholder="Selecciona tu banco" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="bancolombia">Bancolombia</SelectItem>
                                            <SelectItem value="davivienda">Davivienda</SelectItem>
                                            <SelectItem value="bbva">BBVA</SelectItem>
                                            <SelectItem value="nequi">Nequi</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="account-type">Tipo de Cuenta</Label>
                                    <Select required>
                                        <SelectTrigger id="account-type">
                                            <SelectValue placeholder="Selecciona el tipo" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ahorros">Ahorros</SelectItem>
                                            <SelectItem value="corriente">Corriente</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="account-number">Número de Cuenta</Label>
                                    <Input id="account-number" type="text" placeholder="000-000000-00" required />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="account-holder-name">Nombre del Titular de la Cuenta</Label>
                                    <Input id="account-holder-name" type="text" placeholder="Juan Pérez" defaultValue={user.name} required />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                );
            case 'review':
                return (
                     <CardContent>
                        <div className="space-y-6 py-4">
                             <div className="flex items-start gap-4">
                                <Eye className='h-8 w-8 text-primary mt-1' />
                                <div>
                                    <h4 className="font-medium">Revisa y Confirma tu Oferta</h4>
                                     <p className="text-sm text-muted-foreground">
                                        Revisa los detalles de tu oferta de venta. Una vez enviada, nuestro equipo la revisará en un plazo de 1 a 24 horas antes de publicarla.
                                    </p>
                                </div>
                            </div>
                           
                            <div className="space-y-4 rounded-md border p-4">
                                <h4 className="font-medium">Resumen de la Oferta</h4>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Proyecto:</span>
                                    <span>{investment.projectTitle}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Precio de Venta:</span>
                                    <span className="font-semibold">${askPrice.toLocaleString('es-CO')}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Comisión KIG:</span>
                                    <span>- ${commission.toLocaleString('es-CO')}</span>
                                 </div>
                                <Separator />
                                <div className="flex justify-between font-semibold">
                                    <span>Recibirás (neto estimado):</span>
                                    <span>${netProceeds.toLocaleString('es-CO')}</span>
                                </div>
                            </div>
                             <div className="space-y-3 rounded-md border p-4">
                                <h4 className="font-medium">Detalles Adicionales (Simulado)</h4>
                                <p className="text-sm text-muted-foreground flex items-center gap-2">
                                    <Banknote className="h-4 w-4 text-green-600"/> Cuenta Bancaria: Bancolombia - Ahorros - **** 1234
                                </p>
                                <p className="text-sm text-green-600 flex items-center gap-2">
                                    <FileText className="h-4 w-4"/> Documentos Cargados: 3 de 3
                                </p>
                            </div>
                             <p className="text-xs text-muted-foreground text-center pt-2">
                                Al hacer clic en "Enviar para Aprobación", confirmas que la información es correcta y aceptas los términos y condiciones de venta en el mercado secundario.
                            </p>
                        </div>
                    </CardContent>
                )
        }
    }

    const handleNext = () => {
        if (step === 'price') setStep('documents');
        else if (step === 'documents') setStep('bank_details');
        else if (step === 'bank_details') setStep('review');
    }

     const handleBack = () => {
        if (step === 'documents') setStep('price');
        else if (step === 'bank_details') setStep('documents');
        else if (step === 'review') setStep('bank_details');
    }

    return (
        <main className="flex-1 p-4 sm:px-6 sm:py-0">
            <div className="py-6">
                {user && user.kycStatus !== 'Verified' ? (
                    <KycWall />
                ) : (
                    <Card className="max-w-3xl mx-auto">
                        <CardHeader>
                            <div className='flex items-center gap-2 mb-2'>
                                <Button variant="ghost" size="icon" className='h-8 w-8' onClick={() => router.back()} aria-label="Volver a la página anterior">
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                                <CardTitle>Ofrecer Participación a la Venta</CardTitle>
                            </div>
                            <CardDescription>
                                Paso {step === 'price' ? 1 : step === 'documents' ? 2 : step === 'bank_details' ? 3 : 4} de 4: {step === 'price' ? 'Define el precio' : step === 'documents' ? 'Sube los documentos' : step === 'bank_details' ? 'Ingresa tus datos bancarios' : 'Revisa y envía'}
                            </CardDescription>
                        </CardHeader>
                        
                        {renderStep()}

                        <CardFooter className="flex justify-between">
                            <Button variant="outline" onClick={handleBack} disabled={step === 'price' || isSubmitting}>
                                Atrás
                            </Button>
                            {step !== 'review' ? (
                                <Button onClick={handleNext} disabled={askPrice <= 0}>
                                    Siguiente
                                </Button>
                            ) : (
                                <Button onClick={handleSubmitForApproval} disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-2 h-4 w-4" />
                                            Enviar para Aprobación
                                        </>
                                    )}
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                )}
            </div>
        </main>
    )
}

    