import type {Data} from './data';
import {addCalendarMonths,validDate} from './adp';
export function individualTraining(d:Pick<Data,'courses'|'sessions'|'enrollments'|'current'>,employeeId:number){
 const sessions=new Map(d.sessions.map(s=>[s.id,s])),courses=new Map(d.courses.map(c=>[c.id,c]));
 const rows=d.enrollments.filter(e=>e.employee_id===employeeId&&e.status==='Suivie').flatMap(enrollment=>{const session=sessions.get(enrollment.session_id),course=courses.get(session?.course_id);return session&&course&&validDate(session.date)&&session.date<=d.current?[{enrollment,session,course}]:[];}).sort((a,b)=>b.session.date.localeCompare(a.session.date)||String(a.enrollment.id).localeCompare(String(b.enrollment.id)));
 const from=addCalendarMonths(d.current,-36)||d.current,recent=rows.filter(r=>r.session.date>=from);
 return {rows,from,to:d.current,hours:recent.reduce((sum,r)=>sum+(Number.isFinite(Number(r.course.hours))?Number(r.course.hours):0),0),missingHours:recent.filter(r=>r.course.hours===null||r.course.hours===undefined).length};
}
export function qualificationExpiry(obtained:string|undefined,months:unknown){const n=Number(months);return obtained&&validDate(obtained)&&Number.isInteger(n)&&n>0?addCalendarMonths(obtained,n)||'':'';}
