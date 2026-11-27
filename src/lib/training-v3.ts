import type {Row,Employee} from './types';
export const trainingReferences=[
 {title:'Formation à la fonction Ressources Humaines',provider:'Cegos',url:'https://www.cegos.fr/formations/ressources-humaines/formation-a-la-fonction-ressources-humaines',domain:'Ressources humaines',description:'Référence externe pour développer les pratiques de gestion RH et les connaissances en droit du travail.'},
 {title:'Excel perfectionnement',provider:'CNFCE',url:'https://www.cnfce.com/formation-excel-perfectionnement',domain:'Bureautique',description:'Référence externe pour approfondir l’analyse et la présentation de données avec Excel.'},
];
export function trainingView(d:{courses:Row[];sessions:Row[];enrollments:Row[];employees:Employee[];current:string},p:Record<string,string>){
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const courses=d.courses.filter(c=>(!p.q||normalize(c.title+' '+c.provider+' '+c.objectives).includes(normalize(p.q)))&&(!p.hours||Number(c.hours)<=Number(p.hours))&&(!p.duration||Number(c.hours)===Number(p.duration))&&(!p.course||c.id===p.course)&&(!p.domain||c.domain===p.domain)&&(!p.provider||c.provider===p.provider)&&(!p.format||c.format===p.format));
 courses.sort((a,b)=>p.tri==='titre'?String(a.title).localeCompare(String(b.title),'fr'):p.tri==='duree'?Number(a.hours)-Number(b.hours):(p.tri==='recent'?String(b.published_on||'').localeCompare(String(a.published_on||'')):0)||String(a.title).localeCompare(String(b.title),'fr'));
 const employees=d.employees.filter(e=>!p.service||e.service===p.service),employeeIds=new Set(employees.map(e=>e.id)),courseIds=new Set(courses.map(c=>c.id));
 const sessions=d.sessions.filter(s=>courseIds.has(s.course_id)&&(!p.session||s.id===p.session)&&(!p.annee||s.date.startsWith(p.annee)));
 const sessionMap=new Map(sessions.map(s=>[s.id,s])),courseMap=new Map(courses.map(c=>[c.id,c]));
 const enrollments=d.enrollments.filter(e=>employeeIds.has(e.employee_id)&&sessionMap.has(e.session_id)&&(!p.status||e.status===p.status)&&(!p.inscription||e.id===p.inscription)),done=enrollments.filter(e=>e.status==='Suivie');
 const courseOf=(e:Row)=>courseMap.get(sessionMap.get(e.session_id)?.course_id);
 const trained=new Set(done.map(e=>e.employee_id)).size;
 return {courses,sessions,enrollments,done,employees,kpi:{available:courses.filter(c=>c.status!=='Annulée').length,completed:new Set(done.map(e=>courseOf(e)?.id).filter(Boolean)).size,hours:done.reduce((sum,e)=>sum+Number(courseOf(e)?.hours||0),0),budget:enrollments.filter(e=>['Confirmée','Suivie'].includes(e.status)).reduce((sum,e)=>sum+Number(courseOf(e)?.cost||0),0),trained,access:employees.length?100*trained/employees.length:0,pending:enrollments.filter(e=>['Manager','RH'].includes(e.status)).length}};
}
