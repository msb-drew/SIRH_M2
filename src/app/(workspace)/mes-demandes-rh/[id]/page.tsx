import {HRDetail} from '@/components/hr-requests';
export const metadata={title:'Ma demande RH'};
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string|undefined>>}){return <HRDetail id={(await params).id} p={await searchParams}/>}
