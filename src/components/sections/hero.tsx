'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';

interface HeroProps {
    projectSlug: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    imageHint: string;
}

export function Hero({ projectSlug, title, subtitle, imageUrl, imageHint }: HeroProps) {
  return (
    <section className="relative w-full h-[70vh] min-h-[500px] md:h-[80vh]">
      <Image
        src={imageUrl}
        alt={title}
        fill
        className="object-cover"
        priority
        data-ai-hint={imageHint}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/20" />
      <div className="relative container mx-auto flex h-full items-center text-white">
        <div className="max-w-3xl text-center md:text-left">
          <h1 className="text-4xl font-headline font-bold tracking-tight text-balance md:text-6xl lg:text-7xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl text-neutral-200 text-balance mx-auto md:mx-0">
           {subtitle}
          </p>
          <div className="mt-8">
            <Button size="lg" asChild>
                <Link href={`/invertir/${projectSlug}`}>Invertir Ahora</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
