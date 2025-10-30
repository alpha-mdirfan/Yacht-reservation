
'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, AlertTriangle, UserCog } from "lucide-react";
import type { AccessWallType } from "@/lib/types";

interface AccessWallProps {
    type: AccessWallType;
    returnUrl?: string;
    ctaText?: string;
    ctaAction?: () => void;
}

const wallConfig: Record<AccessWallType, {
    icon: React.ElementType,
    title: string,
    description: string,
    ctaPrimaryText: string,
    ctaSecondaryText: string,
    ctaPrimaryLink?: string,
    ctaSecondaryLink: string,
}> = {
    kyc: {
        icon: ShieldAlert,
        title: "Verificación de Identidad Requerida",
        description: "Para continuar, primero debes completar tu verificación de identidad (KYC).",
        ctaPrimaryText: "Iniciar Verificación",
        ctaSecondaryText: "Volver al Dashboard",
        ctaPrimaryLink: "/registro/kyc",
        ctaSecondaryLink: "/dashboard",
    },
    login: {
        icon: AlertTriangle,
        title: "Inicio de Sesión Requerido",
        description: "Debes iniciar sesión para acceder a esta página.",
        ctaPrimaryText: "Iniciar Sesión",
        ctaSecondaryText: "Volver al Inicio",
        ctaPrimaryLink: "/login",
        ctaSecondaryLink: "/",
    },
    docusign: {
        icon: AlertTriangle,
        title: "Acceso Denegado",
        description: "Debes completar la firma del documento antes de proceder al siguiente paso.",
        ctaPrimaryText: "", // No se usa
        ctaSecondaryText: "Volver al Dashboard",
        ctaSecondaryLink: "/dashboard",
    },
    invalid: {
        icon: AlertTriangle,
        title: "Sesión Inválida o Expirada",
        description: "La sesión es inválida o ha expirado. Por favor, intenta de nuevo.",
        ctaPrimaryText: "", // No se usa
        ctaSecondaryText: "Volver al Inicio",
        ctaSecondaryLink: "/",
    },
    admin_only: {
        icon: UserCog,
        title: "Acceso Restringido",
        description: "Esta área es exclusiva para administradores autorizados.",
        ctaPrimaryText: "",
        ctaSecondaryText: "Volver al Dashboard",
        ctaSecondaryLink: "/dashboard",
    }
};

export function AccessWall({ type, returnUrl, ctaText, ctaAction }: AccessWallProps) {
    const router = useRouter();
    const config = wallConfig[type];

    const handlePrimaryAction = () => {
        if (ctaAction) {
            ctaAction();
            return;
        }

        if (returnUrl) {
            sessionStorage.setItem('redirectAfterLogin', returnUrl);
            sessionStorage.setItem('redirectAfterKyc', returnUrl);
        }
        if (config.ctaPrimaryLink) {
            router.push(config.ctaPrimaryLink);
        }
    };
    
    return (
        <div className="container py-12 md:py-24">
            <Card className="max-w-2xl mx-auto">
                <CardHeader className="text-center">
                    <config.icon className="w-12 h-12 text-primary mx-auto mb-2" />
                    <CardTitle>{config.title}</CardTitle>
                    <CardDescription>{config.description}</CardDescription>
                </CardHeader>
                <CardFooter className="flex flex-col sm:flex-row gap-2">
                    {config.ctaPrimaryText && (
                         <Button className="w-full" onClick={handlePrimaryAction}>
                            {ctaText || config.ctaPrimaryText}
                        </Button>
                    )}
                    <Button variant="outline" asChild className="w-full">
                        <Link href={config.ctaSecondaryLink}>{config.ctaSecondaryText}</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
