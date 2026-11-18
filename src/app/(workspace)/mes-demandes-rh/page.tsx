import {HRHome} from '@/components/hr-requests';
export const metadata={title:'Mes demandes RH'};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){return <HRHome p={await searchParams}/>}
