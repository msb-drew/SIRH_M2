import {HRHistory} from '@/components/hr-requests';
export const metadata={title:'Demandes RH à traiter'};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){return <HRHistory p={await searchParams} rh/>}
