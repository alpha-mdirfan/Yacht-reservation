
'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
// import { uploadProjectFile } from '@/app/actions'; // TODO: Implementar y re-activar

interface ImageUploaderProps {
  projectId: string;
  onUploadComplete: (url: string) => void;
  currentUrl?: string;
}

export function ImageUploader({ projectId, onUploadComplete, currentUrl }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    // TODO: La siguiente lógica está desactivada hasta que se implemente la función de subida en el backend.
    toast({
        variant: 'destructive',
        title: 'Funcionalidad no implementada',
        description: 'La subida de archivos aún no está disponible.',
    });
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsUploading(false);

    // try {
    //   const formData = new FormData();
    //   formData.append('file', file);
    //   formData.append('projectId', projectId);

    //   const result = await uploadProjectFile(formData);

    //   if (result.success && result.data?.url) {
    //     toast({
    //       title: 'Imagen Subida',
    //       description: 'La imagen se ha subido y la URL se ha actualizado.',
    //     });
    //     onUploadComplete(result.data.url);
    //   } else {
    //     throw new Error(result.error || 'Error desconocido durante la subida.');
    //   }
    // } catch (error) {
    //   console.error('[CRITICAL_ERROR]: Falló la subida de archivo.', error);
    //   toast({
    //     variant: 'destructive',
    //     title: 'Error de Subida',
    //     description: error instanceof Error ? error.message : 'No se pudo subir la imagen.',
    //   });
    // } finally {
    //   setIsUploading(false);
    //   if(inputRef.current) {
    //     inputRef.current.value = '';
    //   }
    // }
  };

  return (
    <div className="space-y-2">
        <div className="flex gap-2">
            <Input
                readOnly
                value={currentUrl || 'No se ha subido ninguna imagen.'}
                className="flex-grow bg-muted/50"
            />
            <Button
                type="button"
                variant="outline"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading || !projectId}
            >
                {isUploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                <UploadCloud className="mr-2 h-4 w-4" />
                )}
                {isUploading ? 'Subiendo...' : 'Subir Imagen'}
            </Button>
            <input
                type="file"
                ref={inputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                disabled={isUploading || !projectId}
            />
        </div>
        {!projectId && <p className="text-xs text-destructive">Guarda el proyecto primero para poder subir imágenes.</p>}
    </div>
  );
}
