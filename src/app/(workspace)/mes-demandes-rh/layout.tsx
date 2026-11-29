import {redirect} from 'next/navigation';
import {identity} from '@/lib/auth';
import {canUsePersonalHR} from '@/lib/personal-hr-access';
export default async function PersonalRequestsLayout({children}:{children:React.ReactNode}){
 const {employee}=await identity();if(!canUsePersonalHR(employee.role))redirect('/demandes-rh');return children;
}
