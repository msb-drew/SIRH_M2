import {cache} from 'react';
import {notFound} from 'next/navigation';
import {identity} from './auth';
import {v3Enabled} from './v3';
export const hrCategories={transport:{label:'Transport',description:'Demander le remboursement de votre abonnement de transport.',amount:true,period:true,document:true},mobilite:{label:'Mobilités durables',description:'Présenter une demande liée à vos déplacements durables.',amount:true,period:true,document:true},acompte:{label:'Acompte',description:'Demander un acompte et suivre la réponse du service RH.',amount:true,period:false,document:false},arret:{label:'Arrêt de travail',description:'Transmettre votre arrêt de travail aux RH en toute confidentialité.',amount:false,period:true,document:true}} as const;
export type HRCategory=keyof typeof hrCategories;
export type HRRequest={id:string;employee_id:number;category:HRCategory;subject:string;description:string;amount:number|null;starts_on:string|null;ends_on:string|null;status:string;response:string|null;created_at:string;updated_at:string;submitted_at:string|null};
export type HRNotification={id:string;request_id:string;message:string;read_at:string|null;created_at:string};
export function hrRequestsEnabled(){return v3Enabled()&&process.env.SIRH_HR_REQUESTS_ENABLED==='true'}
export function requireHRRequests(){if(!hrRequestsEnabled())notFound()}
export const unreadHRCount=cache(async()=>{if(!hrRequestsEnabled())return 0;const {client,user}=await identity();const {count,error}=await client.from('hr_notifications').select('id',{head:true,count:'exact'}).eq('recipient_id',user.id).is('read_at',null);if(error)throw new Error('Le compteur des notifications n’a pas pu être chargé.');return count??0});
export async function hrNotifications(){requireHRRequests();const {client,user}=await identity();const {data,error}=await client.from('hr_notifications').select('id,request_id,message,read_at,created_at').eq('recipient_id',user.id).order('created_at',{ascending:false}).limit(100);if(error)throw new Error('Les notifications RH n’ont pas pu être chargées.');return data as HRNotification[]}
