import {notFound,redirect} from 'next/navigation';
import {HRDraftForm,HRHeading,HRMessages} from '@/components/hr-requests';
import {requireHRRequests,hrCategories,type HRCategory} from '@/lib/hr-requests';
import {identity} from '@/lib/auth';
export const metadata={title:'Nouvelle demande RH'};
export default async function Page({params,searchParams}:{params:Promise<{category:string}>;searchParams:Promise<Record<string,string|undefined>>}){requireHRRequests();const {employee}=await identity();if(employee.role==='RH_ADMIN')redirect('/demandes-rh');const {category}=await params;if(!(Object.hasOwn(hrCategories,category)))notFound();const c=category as HRCategory;return <><HRHeading title={hrCategories[c].label} description={hrCategories[c].description}/><HRMessages p={await searchParams}/><section className="panel hr-form-panel"><HRDraftForm category={c}/></section></>}
