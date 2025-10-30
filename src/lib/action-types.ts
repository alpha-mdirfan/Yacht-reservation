
import { z } from 'zod';

// Este esquema se comparte entre el cliente y el servidor,
// por lo que se define aquí para evitar problemas con la directiva 'use server'.
export const LeadSchema = z.object({
  name: z.string().min(2, { message: 'El nombre es requerido.' }),
  email: z.string().email({ message: 'El correo electrónico no es válido.' }).optional().or(z.literal('')),
  phone: z.string().min(7, { message: 'El teléfono debe tener al menos 7 caracteres.' }),
  title: z.string(), 
  noteContent: z.string(),
  dealId: z.number().optional(),
});

export type LeadInput = z.infer<typeof LeadSchema>;
