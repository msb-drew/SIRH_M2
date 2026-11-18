import type {Data} from './data';
export function trainingBreakdown(d:Pick<Data,'enrollments'|'sessions'|'courses'|'by'>){
 const done=d.enrollments.filter(e=>e.status==='Suivie'),sessions=new Map(d.sessions.map(s=>[s.id,s])),courses=new Map(d.courses.map(c=>[c.id,c]));
 const counts=(field:'domain'|'service'|'contrat')=>{const map=new Map<string,number>();for(const e of done){const course=courses.get(sessions.get(e.session_id)?.course_id),person=d.by.get(e.employee_id),key=String((field==='domain'?course?.domain:person?.[field])||'Non renseigné');map.set(key,(map.get(key)||0)+1)}return [...map].sort((a,b)=>b[1]-a[1])};
 return {domains:counts('domain'),services:counts('service'),contracts:counts('contrat')};
}
