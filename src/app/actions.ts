'use server';

import { z } from 'zod';
import type { ProjectData, User, KycStatus, UserRole } from '@/lib/types';
import { 
    createProjectInDb, 
    updateProjectInDb, 
    updateUserProfileInDb, 
    createInvestmentAttemptInDb, 
    createSecondaryMarketPurchaseInDb, 
    getUserProfileById, 
    updateUserKycStatusInDb as updateUserKycStatusInDbService, 
    updateUserRoleAndStatusInDb,
    createNewUserInDb
} from '@/lib/data-service';
import { LeadSchema, type LeadInput } from '@/lib/action-types';
import { revalidatePath } from 'next/cache';
import { getAdminAuth } from '@/lib/firebase-admin';

// =================================================================
// ACTION HANDLER
// =================================================================

// Wrapper for handling server action results to ensure a consistent response format.
async function handleAction<T>(action: () => Promise<T>): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const data = await action();
    return { success: true, data };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    console.error("Server Action Error:", errorMessage, error);
    return { success: false, error: errorMessage };
  }
}

// =================================================================
// PIPEDRIVE CRM INTEGRATION
// =================================================================

async function upsertPipedriveLead(leadData: LeadInput): Promise<number | null> {
    const apiToken = process.env.PIPEDRIVE_API_TOKEN;
    const domain = process.env.PIPEDRIVE_DOMAIN;

    if (!apiToken || !domain) {
        console.warn("Pipedrive environment variables not set. Skipping CRM sync.");
        return null;
    }
    
    const cleanPhone = leadData.phone ? leadData.phone.replace(/\D/g, '') : null;
    const pipedriveApiUrl = `https://${domain}.pipedrive.com/api/v1`;
    const headers = { 'Content-Type': 'application/json' };

    try {
        let personId: number | null = null;
        if (cleanPhone) {
             const searchByPhone = await fetch(`${pipedriveApiUrl}/persons/search?term=${cleanPhone}&fields=phone&exact_match=true&api_token=${apiToken}`, { headers });
             if (searchByPhone.ok) {
                 const phoneData = await searchByPhone.json();
                 if (phoneData.success && phoneData.data && phoneData.data.items.length > 0) {
                     personId = phoneData.data.items[0].item.id;
                 }
             }
        }
        if (!personId && leadData.email) {
            const searchByEmail = await fetch(`${pipedriveApiUrl}/persons/search?term=${leadData.email}&fields=email&exact_match=true&api_token=${apiToken}`, { headers });
            if (searchByEmail.ok) {
                const emailData = await searchByEmail.json();
                if (emailData.success && emailData.data && emailData.data.items.length > 0) {
                    personId = emailData.data.items[0].item.id;
                }
            }
        }

        let auditNote = '';
        if (personId) {
            const personDetailsResponse = await fetch(`${pipedriveApiUrl}/persons/${personId}?api_token=${apiToken}`, { headers });
            if (personDetailsResponse.ok) {
                const personDetailsData = await personDetailsResponse.json();
                const existingData = personDetailsData.data;
                const updatePayload: any = {};
                const changes: string[] = [];

                if (leadData.name && leadData.name !== existingData.name) {
                    changes.push(`• Nombre: "${existingData.name || '(vacío)'}" → "${leadData.name}"`);
                    updatePayload.name = leadData.name;
                }
                const existingEmail = existingData.email?.find((e: any) => e.primary)?.value;
                if (leadData.email && leadData.email !== existingEmail) {
                    changes.push(`• Email: "${existingEmail || '(vacío)'}" → "${leadData.email}"`);
                    updatePayload.email = [{ value: leadData.email, primary: true }];
                }
                const existingPhone = existingData.phone?.find((p: any) => p.primary)?.value;
                 if (cleanPhone && cleanPhone !== existingPhone) {
                    changes.push(`• Teléfono: "${existingPhone || '(vacío)'}" → "${cleanPhone}"`);
                    updatePayload.phone = [{ value: cleanPhone, primary: true }];
                }

                if (changes.length > 0) {
                    auditNote = "📝 **Actualización Automática del Sistema**\n" + changes.join("\n");
                    await fetch(`${pipedriveApiUrl}/persons/${personId}?api_token=${apiToken}`, {
                        method: 'PUT', headers, body: JSON.stringify(updatePayload),
                    });
                }
            }
        } else {
            const createPayload = { name: leadData.name, email: leadData.email ? [{ value: leadData.email }] : [], phone: cleanPhone ? [{ value: cleanPhone }] : [], };
            const createPersonResponse = await fetch(`${pipedriveApiUrl}/persons?api_token=${apiToken}`, { method: 'POST', headers, body: JSON.stringify(createPayload) });
            if (createPersonResponse.ok) {
                const createPersonData = await createPersonResponse.json();
                personId = createPersonData.data.id;
            }
        }

        if (!personId) throw new Error("Could not find or create a person in Pipedrive.");
        
        let dealId: number | null = leadData.dealId || null;
        if (!dealId) {
            const dealPayload = { title: leadData.title, person_id: personId };
            const createDealResponse = await fetch(`${pipedriveApiUrl}/deals?api_token=${apiToken}`, { method: 'POST', headers, body: JSON.stringify(dealPayload) });
            if (createDealResponse.ok) {
                const createDealData = await createDealResponse.json();
                dealId = createDealData.data.id;
            }
        }
        if (!dealId) throw new Error("Could not create a deal in Pipedrive.");

        let finalNoteContent = leadData.noteContent || '';
        if (auditNote) {
            finalNoteContent += (finalNoteContent ? "\n\n---\n\n" : "") + auditNote;
        }
        if (finalNoteContent) {
            const notePayload = { content: finalNoteContent, deal_id: dealId };
            await fetch(`${pipedriveApiUrl}/notes?api_token=${apiToken}`, { method: 'POST', headers, body: JSON.stringify(notePayload) });
        }
        return dealId;
    } catch (error) {
        console.error("Error in upsertPipedriveLead:", error instanceof Error ? error.message : String(error));
        return null;
    }
}

// =================================================================
// BACK-OFFICE ACTIONS
// =================================================================

export async function createProject(
  { projectData, creatorId }: { projectData: ProjectData; creatorId: string }
) {
  return handleAction(async () => {
    const projectId = await createProjectInDb(projectData, creatorId);
    revalidatePath('/admin');
    return { projectId };
  });
}

export async function updateProject(
  { projectId, projectData, updaterId }: { projectId: string; projectData: Partial<ProjectData>, updaterId: string }
) {
  return handleAction(async () => {
    await updateProjectInDb(projectId, projectData);
    revalidatePath('/admin');
    revalidatePath(`/admin/proyectos/${projectId}`);
    if (projectData.slug) {
        revalidatePath(`/proyectos/${projectData.slug}`);
    }
    return { success: true };
  });
}

export async function archiveProject({ projectId, updaterId }: { projectId: string; updaterId: string | undefined }) {
    return handleAction(async () => {
        if (!updaterId) {
            throw new Error("Authentication error: User ID is missing.");
        }
        await updateProjectInDb(projectId, { status: 'archived' });
        revalidatePath('/admin');
        return { success: true };
    });
}

// =================================================================
// LEAD GENERATION ACTIONS
// =================================================================

export async function registerInterestLead(values: z.infer<typeof LeadSchema>) {
    return handleAction(async () => {
        const dealId = await upsertPipedriveLead(values);
        return { message: "Hemos recibido su interés y nos pondremos en contacto en breve.", dealId };
    });
}

export async function registerWhatsappLead(values: z.infer<typeof LeadSchema>) {
    return handleAction(async () => {
        const dealId = await upsertPipedriveLead(values);
        return { message: `¡Gracias! Hemos registrado tu interés en ${values.title}.`, dealId };
    });
}

// =================================================================
// AUTH & USER PROFILE ACTIONS
// =================================================================

const newUserSchema = z.object({
    uid: z.string(),
    name: z.string(),
    email: z.string().email(),
    phone: z.string().optional().or(z.literal('')),
});

const SUPER_ADMIN_EMAIL = 'nicolasmondragon@knowinv.com';

export async function handleNewUser(values: z.infer<typeof newUserSchema>) {
    return handleAction(async () => {
        const { uid, name, email, phone } = values;
        console.log('[ACTION_handleNewUser] START', { uid, email });

        const existingUser = await getUserProfileById(uid);
        if (existingUser) {
            console.log('[ACTION_handleNewUser] FOUND_EXISTING', { uid });
            return { user: existingUser };
        }

        console.log('[ACTION_handleNewUser] CREATE_NEW', { uid });
        const role: UserRole = email === SUPER_ADMIN_EMAIL ? 'super_admin' : 'user';
        
        const createdUser = await createNewUserInDb(uid, {
            name,
            email,
            role,
            kycStatus: 'Unverified',
        });
        
        console.log('[ACTION_handleNewUser] CREATED in Firestore', { uid });

        await upsertPipedriveLead({
            name: name,
            email: email,
            phone: phone || '',
            title: `Nuevo Usuario Registrado: ${name}`,
            noteContent: 'Se ha registrado como nuevo usuario en la plataforma KIG.'
        });
        
        console.log('[ACTION_handleNewUser] FINISHED', { uid });
        return { user: createdUser };
    });
}


const userProfileSchema = z.object({
    uid: z.string(),
    name: z.string().min(2, { message: "El nombre debe tener al menos 2 caracteres." }),
});

export async function updateUserProfile(values: z.infer<typeof userProfileSchema>) {
    return handleAction(async () => {
        if (!values.uid) {
            throw new Error("User ID is missing.");
        }
        await updateUserProfileInDb(values.uid, { name: values.name });
        return { success: true };
    });
}

export async function updateUserKycStatus(userId: string, status: KycStatus) {
    return handleAction(async () => {
        if (!userId) {
            throw new Error("User ID is missing.");
        }
        await updateUserKycStatusInDbService(userId, status);
        return { success: true };
    });
}

const updateUserRoleAndStatusSchema = z.object({
    uid: z.string(),
    name: z.string(),
    role: z.enum(['super_admin', 'admin', 'user']),
    kycStatus: z.enum(['Unverified', 'Pending', 'Verified', 'Rejected']),
});

export async function updateUserRoleAndStatus(values: z.infer<typeof updateUserRoleAndStatusSchema>) {
    return handleAction(async () => {
        console.log(`[updateUserRoleAndStatus_ACTION]: Updating user ${values.uid} with data:`, values);
        await updateUserRoleAndStatusInDb(values.uid, {
            name: values.name,
            role: values.role,
            kycStatus: values.kycStatus,
        });
        revalidatePath('/admin/usuarios');
        return { success: true };
    });
}


// =================================================================
// INVESTMENT & TRANSACTION FLOW ACTIONS
// =================================================================

export async function startInvestmentProcess(
  data: { userId: string; projectId: string; projectTitle: string; amount: number; projectSlug: string;}
) {
    return handleAction(async () => {
        const attemptId = await createInvestmentAttemptInDb(data);
        return { attemptId };
    });
}

const truoraInputSchema = z.object({ userId: z.string() });
export async function createTruoraIdentityProcess(values: z.infer<typeof truoraInputSchema>) {
    return handleAction(async () => {
        if (!process.env.TRUORA_API_KEY) throw new Error('Servicio de verificación no disponible.');
        // Simulation
        await new Promise(resolve => setTimeout(resolve, 1000));
        const processUrl = `https://d.truora.com/flow/xxxxxxxx`;
        return { processUrl };
    });
}

const docusignInputSchema = z.object({
  signerName: z.string(),
  signerEmail: z.string().email(),
  redirectUrl: z.string().url(),
  documentBase64: z.string(),
  transactionType: z.enum(['PrimaryInvestment', 'SecondaryPurchase']),
  transactionId: z.string(),
  projectId: z.string(),
  projectSlug: z.string(),
  investmentAmount: z.number(),
});
export async function createDocusignEnvelope(values: z.infer<typeof docusignInputSchema>) {
     return handleAction(async () => {
        // Simulation
        await upsertPipedriveLead({
            name: values.signerName, email: values.signerEmail, phone: '',
            title: `Inversión en ${values.projectId}: ${values.signerName}`,
            noteContent: `Inició proceso de firma del contrato para una inversión de $${values.investmentAmount.toLocaleString('es-CO')}.`,
        });
        const finalRedirectUrl = values.transactionType === 'PrimaryInvestment'
            ? `${process.env.NEXT_PUBLIC_BASE_URL}/invertir/${values.projectSlug}/pago?attemptId=${values.transactionId}&status=docusign_completed`
            : `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/comprar/${values.transactionId}/pago?status=docusign_completed`;
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        const signingUrl = `https://demo.docusign.net/Signing/Start-InSession.aspx?t=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`;
        return { signingUrl, finalRedirectUrl };
    });
}

const stripeInputSchema = z.object({
  projectId: z.string(),
  projectSlug: z.string(),
  projectTitle: z.string(),
  userId: z.string(),
  userName: z.string(),
  userEmail: z.string().email(),
  amountToPay: z.number(),
  transactionId: z.string(),
  transactionType: z.enum(['PrimaryInvestment', 'SecondaryPurchase']),
});
export async function createStripeCheckoutSession(values: z.infer<typeof stripeInputSchema>) {
    return handleAction(async () => {
        if (!process.env.STRIPE_SECRET_KEY) throw new Error('Servicio de pagos no disponible.');
        // Simulation
        await upsertPipedriveLead({
            name: values.userName, email: values.userEmail, phone: '',
            title: `Inversión en ${values.projectTitle}: ${values.userName}`,
            noteContent: `Inició intento de pago por $${(values.amountToPay / 100).toLocaleString('es-CO')} para el Fee de Corretaje.`,
        });
        await new Promise(resolve => setTimeout(resolve, 1000));
        const successUrl = values.transactionType === 'PrimaryInvestment'
            ? `${process.env.NEXT_PUBLIC_BASE_URL}/invertir/${values.projectSlug}/pago?payment_status=success&attempt_id=${values.transactionId}&user_id=${values.userId}`
            : `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/comprar/${values.transactionId}/pago?payment_status=success&purchase_id=${values.transactionId}&user_id=${values.userId}`;
        
        const cancelUrl = values.transactionType === 'PrimaryInvestment'
            ? `${process.env.NEXT_PUBLIC_BASE_URL}/invertir/${values.projectSlug}/pago?payment_status=cancelled&attempt_id=${values.transactionId}`
            : `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/comprar/${values.transactionId}/pago?payment_status=cancelled`;

        const checkoutUrl = `https://checkout.stripe.com/c/pay/cs_test_xxxxxxxxxx#fidkdidooooStripeSimulado`;
        return { checkoutUrl, successUrl, cancelUrl };
    });
}

export async function createSecondaryMarketPurchase(data: {
    buyerUserId: string,
    saleOrderId: string,
    askPrice: number,
    projectTitle: string,
}) {
    return handleAction(async () => {
        const purchaseId = await createSecondaryMarketPurchaseInDb(data);
        return { purchaseId };
    });
}

export async function setPasswordForEmail(email: string, newPassword: string) {
  const adminAuth = getAdminAuth();
  const user = await adminAuth.getUserByEmail(email);
  await adminAuth.updateUser(user.uid, { password: newPassword });
  console.log('[ADMIN] password set for', email, 'uid', user.uid);
  return { ok: true, uid: user.uid };
}

// SIMULATED ACTION
export async function archiveInvestmentDocuments(data: any) {
    console.log("Simulating archiving documents for:", data);
    return { success: true };
}
