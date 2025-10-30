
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
import { registerInterestLead } from '@/app/actions';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
  email: z.string().email({ message: 'Por favor, ingrese un correo electrónico válido.' }).optional().or(z.literal('')),
  phone: z.string().min(7, { message: 'El teléfono debe tener al menos 7 caracteres.' }),
});

interface RegisterInterestFormProps {
  children: React.ReactNode;
  isDeveloperForm?: boolean;
}

export function RegisterInterestForm({ children, isDeveloperForm = false }: RegisterInterestFormProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
    },
  });
  
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const leadTitle = isDeveloperForm
        ? `Lead Desarrollador: ${values.name}`
        : `Lead Formulario: ${values.name}`;

      const leadNote = isDeveloperForm
        ? 'Registró interés a través del formulario de contacto en la página "Para Desarrolladores".'
        : 'Mostró interés a través del formulario "Registrar Interés" de la página web.';
      
      const plainValues = JSON.parse(JSON.stringify(values));

      const result = await registerInterestLead({
        ...plainValues,
        title: leadTitle,
        noteContent: leadNote
      });

      if (result.success) {
        toast({
          title: '¡Éxito!',
          description: result.data?.message,
        });
        form.reset();
        setOpen(false);
      } else {
        toast({
          variant: 'destructive',
          title: '¡Oh, oh! Algo salió mal.',
          description: result.error || 'Hubo un problema con su solicitud.',
        });
      }
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error de Red',
        description: 'No se pudo procesar la solicitud. Por favor, inténtelo de nuevo más tarde.',
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isDeveloperForm ? 'Contacta con Nuestro Equipo' : 'Registre su interés'}
          </DialogTitle>
          <DialogDescription>
            {isDeveloperForm 
              ? 'Déjanos tus datos y un especialista en alianzas se pondrá en contacto contigo a la brevedad.'
              : 'Proporcione sus datos a continuación para obtener más información sobre esta oportunidad de inversión.'
            }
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
                    <Input placeholder="Juan Pérez" {...field} />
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
                  <FormLabel>Número de Teléfono</FormLabel>
                  <FormControl>
                    <Input placeholder="300 1234567" {...field} />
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
                    <Input placeholder="juan.perez@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
