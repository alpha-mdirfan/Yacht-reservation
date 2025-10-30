import { getAllUsersFromAdmin } from '@/lib/data-service';
import { UsersTable } from './_components/users-table';

export default async function AdminUsersPage() {
    // This is a server component, so we can fetch data directly.
    // The data fetching is privileged and uses the Firebase Admin SDK.
    console.log("[ADMIN_PAGE]: Fetching all users for the user management table.");
    const users = await getAllUsersFromAdmin();

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>
                    <p className="text-muted-foreground">
                        Administra los perfiles, roles y estados de todos los usuarios de la plataforma.
                    </p>
                </div>
            </div>
            {/* The initial data is passed as a prop to the client component. */}
            <UsersTable initialUsers={users} />
        </div>
    );
}
