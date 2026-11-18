import {notFound} from 'next/navigation';import {loadData} from '@/lib/data';import {loadActif,teamDirectory,requireActif} from '@/lib/actif-data';
import {ActifHeading,ActifNotice} from '@/components/actif-common';import {ReviewList,ReviewDetail,Campaigns} from '@/components/reviews';import {Objectives,Feedback,TrainingWishes,ReviewPilotage} from '@/components/review-extras';
const titles:Record<string,string>={'mes-entretiens':'Mes entretiens','a-venir':'Mes entretiens à venir',preparer:'Préparer un entretien',historique:'Mes anciens entretiens',equipe:'Entretiens de mon équipe',campagnes:'Campagnes d’entretiens',objectifs:'Objectifs et autoévaluation',feedback:'Feedbacks','souhaits-formation':'Souhaits de formation',pilotage:'Pilotage des entretiens','9-box':'Matrice 9-box'};
export async function generateMetadata({params}:{params:Promise<{segments:string[]}>}){return {title:titles[(await params).segments[0]]||'Entretiens'};}
export default async function Page({params,searchParams}:{params:Promise<{segments:string[]}>;searchParams:Promise<Record<string,string>>}){
 requireActif();const [{segments},p]=await Promise.all([params,searchParams]);const [view,id]=segments;if(!titles[view]||segments.length>2||id&&!/^[a-f0-9-]{36}$/.test(id))notFound();
 const [d,a]=await Promise.all([loadData('formation'),loadActif('reviews')]);if(['equipe','campagnes','pilotage','9-box'].includes(view)&&!d.rh&&!d.manager)notFound();
 if(id&&['mes-entretiens','equipe'].includes(view))return <><ActifNotice p={p}/><ReviewDetail d={d} a={a} id={id}/></>;
 if(id&&view!=='feedback')notFound();
 return <><ActifHeading title={titles[view]}/><ActifNotice p={p}/>{view==='campagnes'?<Campaigns d={d} a={a}/>:view==='objectifs'?<Objectives d={d} a={a} p={p}/>:view==='feedback'?<Feedback d={d} a={a} id={id} team={await teamDirectory()}/>:view==='souhaits-formation'?<TrainingWishes d={d} a={a}/>:view==='pilotage'||view==='9-box'?<ReviewPilotage d={d} a={a} p={p} matrix={view==='9-box'}/>:<ReviewList d={d} a={a} view={view} p={p}/>}</>;
}
