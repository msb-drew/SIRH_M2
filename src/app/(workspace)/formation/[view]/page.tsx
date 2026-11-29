
import {T} from '@/components/i18n';
import {VoiceTrainingResults} from '@/components/voice-training-results';
import {notFound,redirect} from 'next/navigation';
import Link from 'next/link';
import {loadData} from '@/lib/data';
import {TrainingV3} from '@/components/training-v3';
import {actifEnabled} from '@/lib/actif';import {loadActif} from '@/lib/actif-data';import {ActifNotice} from '@/components/actif-common';
import {personalTrainingViews,TrainingNavigation,ActifTraining,TrainingBudget,CourseRules} from '@/components/actif-training';
const views:Record<string,string>={'mes-formations':'Mes formations',catalogue:'Catalogue de formations',sessions:'Sessions de formation',inscriptions:'Demandes & inscriptions',habilitations:'Habilitations',bilan:'Bilan formation',gestion:'Gestion du catalogue'};
export async function generateMetadata({params}:{params:Promise<{view:string}>}){const {view}=await params;return {title:views[view]||personalTrainingViews[view]||'Formation'}}
export default async function Page({params,searchParams}:{params:Promise<{view:string}>;searchParams:Promise<Record<string,string>>}){
 const [{view},p]=await Promise.all([params,searchParams]);
 if(actifEnabled()&&view==='mes-formations')redirect('/formation/a-venir');
 if(actifEnabled()&&personalTrainingViews[view]){const [d,a]=await Promise.all([loadData('formation'),loadActif('training')]);return <><header className="hr-heading"><Link href="/tableau-de-bord"><T k={"← Accueil"}/></Link>{view!=='mes-demandes'&&<h1>{<T k={personalTrainingViews[view]}/>}</h1>}</header><TrainingNavigation view={view}/><ActifNotice p={p}/><ActifTraining d={d} a={a} view={view} p={p}/></>;}
 if(!views[view])notFound();let d=await loadData('formation');if(view==='gestion'&&!d.rh||view==='bilan'&&!d.rh&&!d.manager)notFound();if(view==='mes-formations')d={...d,employees:[d.employee],enrollments:d.enrollments.filter(e=>e.employee_id===d.employee.id)};
 if(view==='bilan'&&d.manager){const people=d.employees.filter(e=>e.id!==d.employee.id&&e.manager_id===d.employee.id),ids=new Set(people.map(e=>e.id));d={...d,employees:people,enrollments:d.enrollments.filter(e=>ids.has(e.employee_id))};}
 const budget=actifEnabled()&&['bilan','gestion'].includes(view)?await loadActif('training'):null;
 return <><header className="hr-heading"><Link href="/tableau-de-bord"><T k={"← Accueil"}/></Link>{view!=='inscriptions'&&<h1>{<T k={views[view]}/>}</h1>}</header><ActifNotice p={p}/>{actifEnabled()&&view==='catalogue'&&p.assistant==='excel'&&<VoiceTrainingResults d={d}/>} {budget&&view==='gestion'&&<CourseRules d={d} a={budget}/>} {budget&&view==='bilan'&&<TrainingBudget d={d} a={budget} year={p.annee||d.current.slice(0,4)}/>}<TrainingV3 d={d} p={{...p,...(view==='bilan'?{annee:p.annee||d.current.slice(0,4)}:{}),vue:view,dedicated:'1'}}/></>;
}
