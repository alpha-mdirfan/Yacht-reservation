'use client';

import { MapPin } from 'lucide-react';

interface LocationProps {
  googleMapsUrl: string;
}

export function Location({ googleMapsUrl }: LocationProps) {
  // Helper function to extract the src from an iframe string
  const extractSrcFromIframe = (iframeString: string): string => {
    if (!iframeString || typeof iframeString !== 'string') return '';
    if (iframeString.startsWith('<iframe')) {
      const match = iframeString.match(/src="([^"]+)"/);
      return match ? match[1] : '';
    }
    return iframeString; // It's already a URL
  };

  const cleanMapUrl = extractSrcFromIframe(googleMapsUrl);

  if (!cleanMapUrl) {
    return null; // Don't render the section if the URL is invalid or empty
  }

  return (
    <section id="location" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl text-balance">Ubicación del Proyecto</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
              Explora la ubicación privilegiada y el entorno del proyecto.
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-5xl py-12 grid gap-8">
            <div className="overflow-hidden rounded-lg border shadow-lg">
                <iframe
                    src={cleanMapUrl}
                    width="100%"
                    height="450"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Mapa de ubicación del proyecto"
                ></iframe>
            </div>
        </div>
      </div>
    </section>
  );
}
