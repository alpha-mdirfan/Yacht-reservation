
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { registerWhatsappLead } from '@/app/actions';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";


const formSchema = z.object({
  name: z.string().min(2, { message: 'El nombre es requerido.' }),
  email: z.string().email({ message: 'Por favor, ingrese un correo electrónico válido.' }).optional().or(z.literal('')),
  phone: z.string().min(7, { message: 'El teléfono debe tener al menos 7 caracteres.' }),
});


interface FloatingWhatsappButtonProps {
    phoneNumber: string;
    projectTitle: string;
}

export function FloatingWhatsappButton({ phoneNumber, projectTitle }: FloatingWhatsappButtonProps) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    
    const tooltipLabel = `Preguntar al asesor especializado en ${projectTitle}`;

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            email: '',
            phone: '',
        },
    });

    const { isSubmitting } = form.formState;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            const plainValues = JSON.parse(JSON.stringify(values));

            const result = await registerWhatsappLead({ 
                ...plainValues,
                title: `Lead por WhatsApp: ${values.name} (${projectTitle})`,
                noteContent: `Inició contacto por WhatsApp para el proyecto ${projectTitle}`
             });

            if (result.success) {
                toast({
                    title: '¡Interés Registrado!',
                    description: "Te estamos redirigiendo a WhatsApp...",
                });
                
                const whatsappMessage = `Hola, estoy interesado/a en el proyecto ${projectTitle} y me gustaría recibir más información. Mi nombre es ${values.name}.`;
                const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(whatsappMessage)}`;
                window.open(whatsappUrl, '_blank');

                form.reset();
                setOpen(false);
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Error de Sincronización',
                    description: result.error || "No pudimos registrar tu interés en nuestro CRM."
                });
            }
        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'Error Inesperado',
                description: "Ocurrió un problema al intentar registrar tu interés."
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DialogTrigger asChild>
                            <Button
                                size="lg"
                                variant="outline"
                                className="fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full shadow-lg p-0 overflow-hidden"
                                aria-label={tooltipLabel}
                            >
                                <Image 
                                    src="/WhatsApp.svg.webp"
                                    alt="WhatsApp Icon"
                                    width={64}
                                    height={64}
                                    className="object-cover"
                                />
                            </Button>
                        </DialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{tooltipLabel}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>

            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Contactar a un Asesor</DialogTitle>
                    <DialogDescription>
                        Déjanos tus datos para registrar tu interés. Luego, te redirigiremos a WhatsApp para que chatees directamente con un asesor.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre Completo</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Tu nombre" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Teléfono</FormLabel>
                                    <FormControl>
                                        <Input placeholder="300 123 4567" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Correo Electrónico (Opcional)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="tu@email.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Chatear en WhatsApp
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
