
'use client';

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { ListFilter, Handshake, ShoppingCart, ShieldAlert, FileSignature, Loader2 } from "lucide-react";
import type { SaleOrder, UserSale, SaleStatus, UserBid, BidStatus } from "@/lib/types";
import { useAuth } from "@/context/auth-provider";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { createSecondaryMarketPurchase } from "@/app/actions";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { getSecondaryMarketOrders, getUserSalesByUserId, getUserBidsByUserId } from "@/lib/data-service";
import { LoadingState } from "@/components/layout/loading-state";

const saleStatusMap: Record<SaleStatus, { text: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    pending_approval: { text: "Pendiente", variant: "secondary" },
    published: { text: "Publicada", variant: "default" },
    sold: { text: "Vendida", variant: "outline" },
    rejected: { text: "Rechazada", variant: "destructive" },
};

const bidStatusMap: Record<BidStatus, { text: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    active: { text: "Activa", variant: "default" },
    accepted: { text: "Aceptada", variant: "outline" },
    rejected: { text: "Rechazada", variant: "destructive" },
    cancelled: { text: "Cancelada", variant: "secondary" },
};


function KycRequiredAlert() {
    return (
        <Alert>
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Verificación de Identidad Requerida</AlertTitle>
            <AlertDescription>
                Debes completar tu verificación (KYC) para poder participar en el mercado secundario.
                <Button variant="link" asChild className="p-0 h-auto ml-1">
                    <Link href="/registro/kyc">Completar verificación</Link>
                </Button>
            </AlertDescription>
        </Alert>
    )
}

function SaleOrdersTable() {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [saleOrders, setSaleOrders] = useState<SaleOrder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        async function fetchOrders() {
            setIsLoading(true);
            try {
                const orders = await getSecondaryMarketOrders();
                setSaleOrders(orders);
            } catch (error) {
                console.error("Error fetching sale orders:", error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchOrders();
    }, []);
    
    if (!user) {
        return <LoadingState message="Verificando sesión..." />;
    }

    const currentUserId = user.uid;
    const isKycVerified = user.kycStatus === 'Verified';

    const handlePurchase = async (order: SaleOrder) => {
        if (!user) {
             toast({ variant: 'destructive', title: 'Error', description: 'Debes iniciar sesión para comprar.' });
            return;
        }
        setIsSubmitting(true);
        
        try {
            const result = await createSecondaryMarketPurchase({
                buyerUserId: user.uid,
                saleOrderId: order.orderId,
                askPrice: order.askPrice,
                projectTitle: order.projectTitle,
            });

            if (result.success && result.data?.purchaseId) {
                toast({
                    title: 'Iniciando Compra',
                    description: 'Serás redirigido para firmar el contrato de cesión de derechos.',
                });
                router.push(`/dashboard/comprar/${result.data.purchaseId}`);
            } else {
                toast({ variant: 'destructive', title: 'Error', description: result.error || 'No se pudo iniciar el proceso de compra.' });
                setIsSubmitting(false);
            }

        } catch (error) {
            toast({ variant: 'destructive', title: 'Error de Red', description: 'No se pudo conectar con el servidor.' });
            setIsSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Participaciones a la Venta</CardTitle>
                <CardDescription>
                    Participaciones que los inversionistas actuales están ofreciendo a la venta.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!isKycVerified && <div className="mb-6"><KycRequiredAlert /></div>}
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Proyecto</TableHead>
                        <TableHead className="hidden sm:table-cell">Vendedor</TableHead>
                        <TableHead>Precio de Venta</TableHead>
                        <TableHead className="hidden md:table-cell">Prima / Descuento</TableHead>
                        <TableHead>
                        <span className="sr-only">Acciones</span>
                        </TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
                            </TableCell>
                        </TableRow>
                    ) : saleOrders.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                No hay participaciones a la venta en este momento.
                            </TableCell>
                        </TableRow>
                    ) : (
                    saleOrders.map((order) => {
                        const premium = order.askPrice - order.currentValue;
                        const premiumPercentage = (premium / order.currentValue) * 100;
                        const isOwnOrder = order.sellerId === currentUserId;
                        const actionDisabled = isOwnOrder || !isKycVerified;

                        return (
                        <TableRow key={order.orderId}>
                            <TableCell className="font-medium">
                            <div className="font-medium">{order.projectTitle}</div>
                            <div className="text-xs text-muted-foreground">{order.ownershipPercentage}% de participación</div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{order.sellerName}</TableCell>
                            <TableCell className="font-semibold">${order.askPrice.toLocaleString('es-CO')}</TableCell>
                            <TableCell className="hidden md:table-cell">
                                <Badge variant={premium >= 0 ? "secondary" : "destructive"}>
                                    {premium > 0 ? "+" : ""}{premiumPercentage.toFixed(2)}%
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                 <AlertDialog>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <AlertDialogTrigger asChild>
                                                    <Button size="sm" disabled={actionDisabled}>
                                                        Hacer Oferta
                                                    </Button>
                                                </AlertDialogTrigger>
                                            </TooltipTrigger>
                                            {actionDisabled && (
                                                <TooltipContent>
                                                    <p>
                                                        {!isKycVerified 
                                                            ? "Debes verificar tu identidad (KYC) para hacer una oferta." 
                                                            : "No puedes ofertar en tu propia venta."
                                                        }
                                                    </p>
                                                </TooltipContent>
                                            )}
                                        </Tooltip>
                                    </TooltipProvider>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Confirmar Compra</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                Estás a punto de iniciar la compra de la participación en <strong>{order.projectTitle}</strong> por un valor de <strong>${order.askPrice.toLocaleString('es-CO')}</strong>. 
                                                Serás redirigido para firmar el contrato de cesión y luego realizar el pago. ¿Deseas continuar?
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel disabled={isSubmitting}>Cancelar</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handlePurchase(order)} disabled={isSubmitting}>
                                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                                Continuar
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                        );
                    }))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function BidOrdersTable() {
    const { user } = useAuth();

    if (!user) {
        return <LoadingState message="Verificando sesión..." />;
    }

    const isKycVerified = user.kycStatus === 'Verified';

    return (
        <Card>
             <CardHeader>
                <CardTitle>Ofertas de Compra</CardTitle>
                <CardDescription>
                    Ofertas activas de compradores que buscan adquirir participaciones.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!isKycVerified && <div className="mb-6"><KycRequiredAlert /></div>}
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Proyecto</TableHead>
                            <TableHead className="hidden sm:table-cell">Comprador</TableHead>
                            <TableHead>Precio Ofertado</TableHead>
                            <TableHead>
                                <span className="sr-only">Acciones</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">
                                No hay ofertas de compra activas en este momento.
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

function MyTransactions() {
 const { user } = useAuth();
    const [userSales, setUserSales] = useState<UserSale[]>([]);
    const [userBids, setUserBids] = useState<UserBid[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setIsLoading(false);
            return;
        };

        async function fetchData() {
            setIsLoading(true);
            try {
                if (!user) return; // Explicit guard
                const [sales, bids] = await Promise.all([
                    getUserSalesByUserId(user.uid),
                    getUserBidsByUserId(user.uid),
                ]);
                setUserSales(sales);
                setUserBids(bids);
            } catch (error) {
                console.error("Error fetching user transactions:", error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [user]);

    if (!user) {
        return <LoadingState message="Verificando sesión..." />;
    }

    return (
        <div className="grid gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Mis Ofertas de Venta (Asks)</CardTitle>
                    <CardDescription>
                        Aquí puedes rastrear el estado de las participaciones que has puesto a la venta.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Proyecto</TableHead>
                                <TableHead>Precio de Venta</TableHead>
                                <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                                <TableHead>Estado</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={4} className="h-24 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                            ) : userSales.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        No tienes participaciones a la venta actualmente.
                                    </TableCell>
                                </TableRow>
                            ) : (
                            userSales.map((sale) => (
                                <TableRow key={sale.id}>
                                    <TableCell className="font-medium">{sale.projectTitle}</TableCell>
                                    <TableCell>${sale.askPrice.toLocaleString('es-CO')}</TableCell>
                                    <TableCell className="hidden sm:table-cell">{new Date(sale.submissionDate).toLocaleDateString('es-ES')}</TableCell>
                                    <TableCell>
                                        <Badge variant={saleStatusMap[sale.status].variant}>
                                            {saleStatusMap[sale.status].text}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            )))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Mis Ofertas de Compra (Bids)</CardTitle>
                    <CardDescription>
                        Ofertas que has realizado para adquirir participaciones de otros inversionistas.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Proyecto</TableHead>
                                <TableHead>Precio Ofertado</TableHead>
                                <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                                <TableHead>Estado</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={4} className="h-24 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                            ) : userBids.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        No has realizado ninguna oferta de compra.
                                    </TableCell>
                                </TableRow>
                            ) : (
                            userBids.map((bid) => (
                                <TableRow key={bid.id}>
                                    <TableCell className="font-medium">{bid.projectTitle}</TableCell>
                                    <TableCell>${bid.bidPrice.toLocaleString('es-CO')}</TableCell>
                                    <TableCell className="hidden sm:table-cell">{new Date(bid.submissionDate).toLocaleDateString('es-ES')}</TableCell>
                                    <TableCell>
                                        <Badge variant={bidStatusMap[bid.status].variant}>
                                            {bidStatusMap[bid.status].text}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            )))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}


export default function SecondaryMarketPage() {
    return (
        <main className="flex-1 space-y-6">
             <div>
                <h1 className="text-2xl font-bold">Mercado Secundario</h1>
                <p className="text-muted-foreground">
                    Compra y vende participaciones de proyectos con otros inversionistas de la comunidad KIG.
                </p>
            </div>
            <div className="flex items-center gap-2">
                <Input placeholder="Buscar por proyecto..." className="max-w-xs" />
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-10 gap-1">
                    <ListFilter className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                        Filtrar
                    </span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Filtrar por</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem checked>
                    Todos los proyectos
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
                </DropdownMenu>
            </div>
            
             <Tabs defaultValue="asks" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="asks"><ShoppingCart className="mr-2 h-4 w-4" />Mercado de Venta</TabsTrigger>
                    <TabsTrigger value="bids"><Handshake className="mr-2 h-4 w-4" />Mercado de Compra</TabsTrigger>
                    <TabsTrigger value="my-transactions"><FileSignature className="mr-2 h-4 w-4" />Mis Transacciones</TabsTrigger>
                </TabsList>
                <TabsContent value="asks" className="pt-6">
                    <SaleOrdersTable />
                </TabsContent>
                <TabsContent value="bids" className="pt-6">
                     <BidOrdersTable />
                </TabsContent>
                <TabsContent value="my-transactions" className="pt-6">
                    <MyTransactions />
                </TabsContent>
            </Tabs>
        </main>
    );
}
