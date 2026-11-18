import {requireActif} from '@/lib/actif-data';
import {AccountActivation} from '@/components/account-activation';
export const metadata={title:'Activation de mon accès',referrer:'no-referrer'};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string>>}){requireActif();const p=await searchParams;return <AccountActivation failed={!!p.erreur}/>}
