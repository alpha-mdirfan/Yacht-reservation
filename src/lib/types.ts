import type { Timestamp } from 'firebase/firestore';
import { z } from 'zod';

// NOTE: Se ha eliminado el uso de .default() en todos los esquemas anidados y en los campos de ProjectDataSchema
// para evitar conflictos de tipo `T | undefined` con `zodResolver`.
// La responsabilidad de proveer valores por defecto ahora recae exclusivamente en la UI que consume estos esquemas.

export type KycStatus = 'Pending' | 'Verified' | 'Rejected' | 'Unverified';

export type UserRole = 'super_admin' | 'admin' | 'user';

export interface User {
  uid: string;
  name: string;
  email: string;
  kycStatus: KycStatus;
  role: UserRole;
  createdAt: Timestamp | Date;
}

export type UserWithAuth = User & {
    lastSignInTime?: string;
};


export interface Developer {
    id: string;
    name: string;
    logoUrl?: string;
    description?: string;
}

export interface KycDocument {
  id: string;
  userId: string;
  url: string; 
  type: 'cedula_frontal' | 'cedula_trasera' | 'selfie' | 'other';
  status: 'Pending' | 'Verified' | 'Rejected';
  createdAt: Timestamp | Date;
}

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  paymentProviderId: string; 
  status: 'Pending' | 'Completed' | 'Failed';
  createdAt: Timestamp | Date;
  relatedEntityId: string; 
  relatedEntityType: string; 
}


export interface Investment {
  id: string;
  userId: string;
  projectId: string;
  projectSlug: string;
  projectTitle: string;
  investedAmount: number;
  purchaseDate: string;
  currentValue: number;
  ownershipPercentage: number;
}


export type InvestmentAttemptStatus = 'PendingSignature' | 'PendingPayment' | 'FailedPayment' | 'Completed';


export interface InvestmentAttempt {
  attemptId: string;
  userId: string;
  projectId: string;
  projectSlug: string;
  projectTitle: string;
  amount: number;
  status: InvestmentAttemptStatus;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
  docusignEnvelopeId?: string;
  stripePaymentIntentId?: string;
}


export interface SaleOrder {
  orderId: string;
  investmentId: string;
  sellerId: string;
  sellerName: string;
  projectId: string;
  projectTitle: string;
  askPrice: number;
  ownershipPercentage: number;
  currentValue: number;
  listingDate: string;
  status: 'published' | 'sold';
}


export interface BidOrder {
  orderId: string;
  projectTitle: string;
  buyerName: string;
  bidPrice: number;
  ownershipPercentage: number;
  listingDate: string;
}


export type SaleStatus = 'pending_approval' | 'published' | 'sold' | 'rejected';


export interface UserSale {
  id: string;
  investmentId: string;
  projectTitle: string;
  askPrice: number;
  submissionDate: string;
  status: SaleStatus;
  userId: string;
}


export type BidStatus = 'active' | 'accepted' | 'rejected' | 'cancelled';


export interface UserBid {
    id: string;
    projectTitle: string;
    bidPrice: number;
    submissionDate: string;
    status: BidStatus;
    userId: string;
}


export interface SecondaryMarketPurchase {
    purchaseId: string;
    buyerUserId: string;
    saleOrderId: string;
    projectTitle: string;
    amount: number;
    status: 'PendingSignature' | 'PendingPayment' | 'FailedPayment' | 'Completed';
    createdAt: Timestamp | Date;
}


export const ProjectPackageSchema = z.object({
    name: z.string().min(1, "El nombre del paquete es requerido."),
    rights: z.number().optional(),
    investment: z.number(),
    monthlyIncome: z.number().optional(),
    monthlyYield: z.string().optional(),
    annualYield: z.string().optional(),
    totalAnnualYield: z.string().optional(),
    isSoldOut: z.boolean(),
});

export const ProjectFaqSchema = z.object({
    id: z.string(),
    question: z.string().min(1, 'La pregunta no puede estar vacía.'),
    answer: z.string().min(1, 'La respuesta no puede estar vacía.'),
});

export const ProjectUpdateSchema = z.object({
    id: z.number().optional(),
    title: z.string().min(1, "El título es requerido."),
    content: z.string().min(1, "El contenido es requerido."),
    date: z.string().min(1, "La fecha es requerida."),
});

export const ProjectDocumentSchema = z.object({
    id: z.string(),
    name: z.string().min(1, 'El nombre del documento es requerido.'),
    url: z.string().url('La URL debe ser válida.').min(1, 'La URL es requerida.'),
    isProtected: z.boolean(),
});

export const ProjectImageSchema = z.object({
    id: z.string(),
    description: z.string(),
    imageUrl: z.string().url('La URL de la imagen debe ser válida.').min(1, 'La URL de la imagen es requerida.'),
    imageHint: z.string(),
});


// Zod Schema for robust validation
export const ProjectDataSchema = z.object({
  id: z.string().optional(),
  slug: z.string().optional(),
  title: z.string().min(1, 'El título es requerido'),
  shortDescription: z.string().min(1, 'La descripción corta es requerida'),
  longDescription: z.string().min(1, 'La descripción larga es requerida'),
  location: z.string().min(1, 'La ubicación es requerida'),
  whatsappNumber: z.string().optional(),
  googleMapsUrl: z.string().url().optional().or(z.literal('')),
  
  minimumInvestment: z.number().min(0, 'La inversión mínima no puede ser negativa'),
  estimatedYield: z.number().min(0, 'La rentabilidad estimada no puede ser negativa'),
  totalExpectedReturn: z.string().optional(),
  investmentTerm: z.string().optional(),
  brokerageFeePercentage: z.number().min(0, 'La comisión no puede ser negativa'),

  developerId: z.string().optional(), 
  
  legalStructure: z.string().optional(),
  fiduciaryEntity: z.string().optional(),
  realEstateRegistration: z.string().optional(),
  assetType: z.string().optional(),

  metrics: z.object({
    fundsRaised: z.number(),
    fundingGoal: z.number(),
    investorCount: z.number(),
  }),
  
  packages: z.array(ProjectPackageSchema),
  financialsDescription: z.string().optional(),
  
  images: z.array(ProjectImageSchema),
  documents: z.array(ProjectDocumentSchema),
  faqs: z.array(ProjectFaqSchema),
  updates: z.array(ProjectUpdateSchema),
  
  cta: z.object({
    title: z.string(),
    subtitle: z.string(),
  }),
  
  status: z.enum(['draft', 'pending_approval', 'published', 'archived']),
  
  createdAt: z.any().optional(), 
  updatedAt: z.any().optional(),
  createdBy: z.string().optional(),
});

export type ProjectPackage = z.infer<typeof ProjectPackageSchema>;
export type ProjectFaq = z.infer<typeof ProjectFaqSchema>;
export type ProjectUpdate = z.infer<typeof ProjectUpdateSchema>;
export type ProjectDocument = z.infer<typeof ProjectDocumentSchema>;
export type ProjectImage = z.infer<typeof ProjectImageSchema>;
export type ProjectData = z.infer<typeof ProjectDataSchema>;
export type ProjectStatus = z.infer<typeof ProjectDataSchema>['status'];


export interface Project {
  id: string;
  data: ProjectData;
}

export type AccessWallType = 'kyc' | 'login' | 'docusign' | 'invalid' | 'admin_only';
