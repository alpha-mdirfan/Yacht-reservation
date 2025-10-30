
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { createDocusignEnvelope } from '@/app/actions';
import type { User } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface ProjectInfo {
    id: string;
    slug: string;
    title: string;
    brokerageFeePercentage: number;
}

interface ContractDisplayProps {
    project: ProjectInfo;
    user: User;
    transaction: {
      id: string; // InvestmentAttemptId or SecondaryPurchaseId
      type: 'PrimaryInvestment' | 'SecondaryPurchase';
      amount: number;
    };
}


export function ContractDisplay({ project, user, transaction }: ContractDisplayProps) {
    const [signingUrl, setSigningUrl] = useState<string | null>(null);
    const [finalRedirectUrl, setFinalRedirectUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const getSigningUrl = async () => {
            if (!user) return;
            
            setIsLoading(true);
            setError(null);

            try {
                const documentContent = transaction.type === 'PrimaryInvestment'
                    ? `Contrato de Vinculación para ${project.title} por ${transaction.amount}. Firmado por ${user.name}.`
                    : `Contrato de Cesión de Derechos para ${project.title} por ${transaction.amount}. Comprador: ${user.name}.`;

                const documentBase64 = Buffer.from(documentContent).toString('base64');
                
                const result = await createDocusignEnvelope({
                    signerName: user.name,
                    signerEmail: user.email,
                    redirectUrl: window.location.href, // La action lo sobreescribirá
                    documentBase64,
                    projectId: project.id,
                    projectSlug: project.slug,
                    investmentAmount: transaction.amount,
                    transactionId: transaction.id,
                    transactionType: transaction.type,
                });

                if (result.success && result.data?.signingUrl && result.data?.finalRedirectUrl) {
                    setSigningUrl(result.data.signingUrl);
                    setFinalRedirectUrl(result.data.finalRedirectUrl);
                } else {
                    setError(result.error || 'No se pudo preparar el documento para la firma.');
                    toast({
                        variant: 'destructive',
                        title: 'Error de Firma',
                        description: result.error || 'No se pudo preparar el documento para la firma.',
                    });
                }
            } catch (e) {
                setError('Ocurrió un error inesperado al conectar con el servicio de firma.');
                 toast({
                    variant: 'destructive',
                    title: 'Error de Conexión',
                    description: 'No se pudo conectar con el servicio de firma. Intenta de nuevo más tarde.',
                });
            } finally {
                setIsLoading(false);
            }
        };

        getSigningUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [project.id, transaction.id, user]);

    const handleFinishedSigning = async () => {
        if (!finalRedirectUrl) {
            toast({
                variant: 'destructive',
                title: 'Error de Redirección',
                description: 'No se pudo determinar el siguiente paso. Por favor, contacta a soporte.'
            });
            return;
        }
        
        toast({
            title: "¡Contrato Firmado!",
            description: "Serás redirigido al paso final: el pago.",
            action: <CheckCircle className="text-green-500" />
        });
        router.push(finalRedirectUrl);
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Estamos generando tu contrato seguro con DocuSign...</p>
                <p className="text-sm text-muted-foreground mt-2">(Registrando el inicio del proceso en tu perfil de inversionista...)</p>
            </div>
        );
    }

    if (error) {
        return (
             <Alert variant="destructive" className="max-w-xl mx-auto">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error al generar el contrato</AlertTitle>
                <AlertDescription>
                    {error}
                    <div className="mt-4">
                         <Button onClick={() => window.location.reload()}>Reintentar</Button>
                    </div>
                </AlertDescription>
            </Alert>
        );
    }
    
    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Paso 2: Revisa y Firma el Contrato</CardTitle>
                <CardDescription>
                    {transaction.type === 'PrimaryInvestment'
                      ? `Estás a punto de firmar tu acuerdo de vinculación para el proyecto ${project.title}.`
                      : `Estás a punto de firmar el acuerdo de cesión de derechos para adquirir una participación en ${project.title}.`
                    } La firma se realiza de forma segura a través de DocuSign.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                {signingUrl && (
                    <div className="w-full aspect-video md:aspect-[4/3] lg:h-[700px] border-y">
                         <iframe src={signingUrl} className="w-full h-full border-0" title="Firma de Contrato con DocuSign"></iframe>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex-col items-center gap-4 pt-6">
                <p className="text-sm text-muted-foreground text-center">Una vez que hayas completado todos los pasos de firma en la ventana de DocuSign, haz clic en el botón de abajo para continuar al pago.</p>
                 <Button 
                    className="w-full sm:w-auto" 
                    size="lg" 
                    onClick={handleFinishedSigning}
                >
                    He Terminado de Firmar y quiero Continuar al Pago
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}
