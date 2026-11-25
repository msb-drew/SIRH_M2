import { LogOut } from 'lucide-react';
import { logout } from '@/app/actions';
import { WorkspaceNavigation } from '@/components/workspace-navigation';
import { identity } from '@/lib/auth';
import { productName } from '@/lib/product';
import { nameOf } from '@/lib/types';

const roleLabels = {
  RH_ADMIN: 'RH ADMIN',
  MANAGER: 'Manager',
  COLLABORATEUR: 'Collaborateur',
};

export default async function Workspace({ children }: { children: React.ReactNode }) {
  const { employee, user } = await identity();
  const role = roleLabels[employee.role];

  return <WorkspaceNavigation product={productName()} role={employee.role}
    header={<>
      <span className="workspace-context">{employee.service || 'Ressources humaines'}</span>
      <span className="environment-label">Données d’exercice</span>
      <span className="role-flag">{role}</span>
    </>}
    profile={<div className="profile">
      <span className="avatar" aria-hidden="true">{employee.prenom[0]}{employee.nom[0]}</span>
      <div className="profile-identity"><strong>{user.user_metadata.display_name || nameOf(employee)}</strong><small>{role}</small></div>
      <form action={logout}><button aria-label="Se déconnecter" className="icon-button"><LogOut size={17} /></button></form>
    </div>}>
    {children}
  </WorkspaceNavigation>;
}
