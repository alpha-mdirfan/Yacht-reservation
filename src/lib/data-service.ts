'use server';

import { getAdminDb, getAdminAuth } from '@/lib/firebase-admin';
import admin from 'firebase-admin';
import { collection, getDocs, query, where } from 'firebase/firestore';
import type { Project, ProjectData, Investment, InvestmentAttempt, SecondaryMarketPurchase, SaleOrder, UserSale, UserBid, User, KycStatus, UserWithAuth, Developer } from '@/lib/types';
import { cache } from 'react';
import { unstable_noStore as noStore } from 'next/cache';
import { generateSlug } from '@/lib/utils';
import { db } from './firebase';

// =================================================================
// ADMIN-ONLY OPERATIONS (uses Admin SDK)
// =================================================================

export const getAllUsersFromAdmin = cache(async (): Promise<UserWithAuth[]> => {
    noStore();
    console.log("[data-service] Fetching all users (admin)...");
    try {
        const [usersSnapshot, listUsersResult] = await Promise.all([
            getAdminDb().collection('users').get(),
            getAdminAuth().listUsers(1000) // Firebase Auth SDK limit
        ]);
        console.log(`[data-service] Found ${usersSnapshot.docs.length} users in Firestore and ${listUsersResult.users.length} in Auth.`);

        const usersData = usersSnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as User));
        const authUsersMap = new Map(listUsersResult.users.map(user => [user.uid, user]));

        const combinedUsers = usersData.map(user => {
            const authUser = authUsersMap.get(user.uid);
            return {
                ...user,
                lastSignInTime: authUser?.metadata.lastSignInTime,
            };
        });
        console.log(`[data-service] Successfully combined ${combinedUsers.length} users.`);
        return combinedUsers;
    } catch (error) {
        console.error("Error fetching all users from admin:", error);
        return [];
    }
});


// =================================================================
// PUBLIC READ OPERATIONS (can use Client SDK if rules allow)
// =================================================================

export const getAllProjects = cache(async (): Promise<Project[]> => {
    try {
        const projectsCol = getAdminDb().collection('projects'); // Use Admin SDK
        const q = projectsCol.where('status', 'in', ['published', 'pending_approval', 'draft']);
        const querySnapshot = await q.get();
        return querySnapshot.docs.map(doc => ({ id: doc.id, data: doc.data() as ProjectData }));
    } catch (error) {
        console.error("Error fetching all projects:", error);
        return [];
    }
});

export const getProjectById = cache(async (projectId: string): Promise<Project | null> => {
    if (!projectId || projectId === 'nuevo') return null;
    try {
        // This is a server action, let's use Admin SDK to bypass rules if needed
        const docSnap = await getAdminDb().collection('projects').doc(projectId).get();
        return docSnap.exists ? { id: docSnap.id, data: docSnap.data() as ProjectData } : null;
    } catch (error) {
        console.error(`Error fetching project by ID ${projectId}:`, error);
        return null;
    }
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
    try {
        const q = query(collection(db, 'projects'), where('slug', '==', slug), where('status', '==', 'published'));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) return null;
        const docSnap = querySnapshot.docs[0];
        return { id: docSnap.id, data: docSnap.data() as ProjectData };
    } catch (error) {
        console.error(`Error fetching project by slug ${slug}:`, error);
        return null;
    }
});

export const getProjectBySlug_AdminPreview = async (slug: string): Promise<Project | null> => {
    noStore();
    try {
        const q = await getAdminDb().collection('projects').where('slug', '==', slug).limit(1).get();
        if (q.empty) return null;
        const docSnap = q.docs[0];
        return { id: docSnap.id, data: docSnap.data() as ProjectData };
    } catch (error) {
        console.error(`Error fetching project by slug for admin preview ${slug}:`, error);
        return null;
    }
};

export const getAllDevelopers = cache(async (): Promise<Developer[]> => {
    try {
        const querySnapshot = await getAdminDb().collection('developers').get();
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Developer));
    } catch (error) {
        console.error("Error fetching all developers:", error);
        return [];
    }
});

// =================================================================
// USER-SPECIFIC READ OPERATIONS (Server-side, use Admin SDK)
// =================================================================

export const getInvestmentsByUserId = async (userId: string): Promise<Investment[]> => {
    noStore();
    if (!userId) return [];
    try {
        const q = await getAdminDb().collection('investments').where('userId', '==', userId).get();
        return q.docs.map(doc => ({ id: doc.id, ...doc.data(), projectSlug: doc.data().projectSlug || generateSlug(doc.data().projectTitle) } as Investment));
    } catch (error) {
        console.error(`Error fetching investments for user ${userId}:`, error);
        return [];
    }
};

export const getInvestmentAttemptsByUserId = async (userId: string): Promise<InvestmentAttempt[]> => {
    noStore();
    if (!userId) return [];
    try {
        const q = await getAdminDb().collection('investment_attempts').where('userId', '==', userId).where('status', '!=', 'Completed').get();
        return q.docs.map(doc => ({ attemptId: doc.id, ...doc.data() } as InvestmentAttempt));
    } catch (error) {
        console.error(`Error fetching investment attempts for user ${userId}:`, error);
        return [];
    }
};

export const getInvestmentAttemptById = async (attemptId: string): Promise<InvestmentAttempt | null> => {
    noStore();
    if (!attemptId) return null;
    try {
        const docSnap = await getAdminDb().collection('investment_attempts').doc(attemptId).get();
        return docSnap.exists ? { attemptId: docSnap.id, ...docSnap.data() } as InvestmentAttempt : null;
    } catch (error) {
        console.error(`Error fetching investment attempt ${attemptId}:`, error);
        return null;
    }
};

export const getSecondaryMarketPurchaseById = async (purchaseId: string): Promise<(SecondaryMarketPurchase & { project: Project, saleOrder: SaleOrder }) | null> => {
    noStore();
    if (!purchaseId) return null;
    try {
        const db = getAdminDb();
        const purchaseSnap = await db.collection('secondary_market_purchases').doc(purchaseId).get();
        if (!purchaseSnap.exists) return null;

        const purchaseData = purchaseSnap.data() as SecondaryMarketPurchase;
        const saleOrderSnap = await db.collection('sale_orders').doc(purchaseData.saleOrderId).get();
        if (!saleOrderSnap.exists) throw new Error(`SaleOrder not found for purchase`);
        const saleOrderData = saleOrderSnap.data() as SaleOrder;

        const project = await getProjectById(saleOrderData.projectId);
        if (!project) throw new Error(`Project not found for purchase`);

        return { ...purchaseData, purchaseId: purchaseSnap.id, saleOrder: saleOrderData, project };
    } catch (error) {
        console.error(`Error fetching secondary market purchase ${purchaseId}:`, error);
        return null;
    }
};

export const getSecondaryMarketOrders = cache(async (): Promise<SaleOrder[]> => {
    try {
        const q = await getAdminDb().collection('sale_orders').where('status', '==', 'published').get();
        return q.docs.map(doc => ({ orderId: doc.id, ...doc.data() } as SaleOrder));
    } catch (error) {
        console.error("Error fetching secondary market orders:", error);
        return [];
    }
});

export const getUserSalesByUserId = async (userId: string): Promise<UserSale[]> => {
    noStore();
    if (!userId) return [];
    try {
        const q = await getAdminDb().collection('user_sales').where('userId', '==', userId).get();
        return q.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserSale));
    } catch (error) {
        console.error(`Error fetching user sales for ${userId}:`, error);
        return [];
    }
};

export const getUserBidsByUserId = async (userId: string): Promise<UserBid[]> => {
    noStore();
    if (!userId) return [];
    try {
        const q = await getAdminDb().collection('user_bids').where('userId', '==', userId).get();
        return q.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserBid));
    } catch (error) {
        console.error(`Error fetching user bids for ${userId}:`, error);
        return [];
    }
};

export const getUserProfileById = async (userId: string): Promise<User | null> => {
    noStore();
    if (!userId) {
        console.warn("[data-service] getUserProfileById called with a null or undefined userId.");
        return null;
    }
    try {
        const userDoc = await getAdminDb().collection('users').doc(userId).get();
        if (!userDoc.exists) {
            console.warn(`[data-service] No Firestore profile document found for UID: ${userId}.`);
            return null;
        }
        const data = userDoc.data()!;
        const createdAt = data.createdAt.toDate(); // Convert Firestore Timestamp
        
        return { uid: userId, ...data, createdAt } as User;
    } catch (error) {
        console.error(`[data-service] Error fetching user profile for UID ${userId}:`, error);
        return null;
    }
};


// =================================================================
// WRITE OPERATIONS (Server-side, use Admin SDK)
// =================================================================

export async function createProjectInDb(projectData: ProjectData, creatorId: string): Promise<string> {
  const slug = generateSlug(projectData.title);
  const newProjectData = {
    ...projectData,
    slug,
    createdBy: creatorId,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const docRef = await getAdminDb().collection('projects').add(newProjectData);
  return docRef.id;
}

export async function updateProjectInDb(projectId: string, projectData: Partial<ProjectData>): Promise<void> {
  const projectRef = getAdminDb().collection('projects').doc(projectId);
  const updatePayload: any = { ...projectData, updatedAt: admin.firestore.FieldValue.serverTimestamp() };

  if (projectData.title) {
      updatePayload.slug = generateSlug(projectData.title);
  }

  await projectRef.update(updatePayload);
}

export async function updateUserProfileInDb(userId: string, data: Partial<Omit<User, 'uid'>>): Promise<void> {
    const userDocRef = getAdminDb().collection('users').doc(userId);
    await userDocRef.update(data);
}

export async function updateUserKycStatusInDb(userId: string, kycStatus: KycStatus): Promise<void> {
    const userDocRef = getAdminDb().collection('users').doc(userId);
    await userDocRef.update({ kycStatus });
}

export async function updateUserRoleAndStatusInDb(userId: string, data: Partial<User>) {
    console.log(`[data-service] Updating user role/status in Firestore for ${userId}`);
    const userDocRef = getAdminDb().collection('users').doc(userId);
    await userDocRef.update(data);

    if (data.role) {
        console.log(`[data-service] Setting custom claim 'role: ${data.role}' for ${userId}`);
        await getAdminAuth().setCustomUserClaims(userId, { role: data.role });
    }
}

export async function createInvestmentAttemptInDb(
    data: { userId: string; projectId: string; projectTitle: string; amount: number; projectSlug: string; }
): Promise<string> {
    const db = getAdminDb();
    const q = await db.collection('investment_attempts')
        .where('userId', '==', data.userId)
        .where('projectId', '==', data.projectId)
        .where('status', '!=', 'Completed')
        .get();

    if (!q.empty) {
        return q.docs[0].id;
    }

    const newAttempt = {
        ...data,
        status: 'PendingSignature' as const,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    const docRef = await db.collection('investment_attempts').add(newAttempt);
    return docRef.id;
}

export async function createSecondaryMarketPurchaseInDb(data: {
    buyerUserId: string,
    saleOrderId: string,
    askPrice: number,
    projectTitle: string,
}): Promise<string> {
    const newPurchase = {
        ...data,
        status: 'PendingSignature' as const,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    const docRef = await getAdminDb().collection('secondary_market_purchases').add(newPurchase);
    return docRef.id;
}

export async function createNewUserInDb(uid: string, userData: Omit<User, 'uid' | 'createdAt'>): Promise<User> {
    const userDocRef = getAdminDb().collection('users').doc(uid);
    const createdAt = admin.firestore.FieldValue.serverTimestamp();
    
    await userDocRef.set({ ...userData, createdAt });
    
    if (userData.role === 'super_admin') {
        await getAdminAuth().setCustomUserClaims(uid, { role: 'super_admin' });
    }

    return {
        uid,
        ...userData,
        createdAt: new Date() // Return a Date object for immediate use
    } as User;
}
