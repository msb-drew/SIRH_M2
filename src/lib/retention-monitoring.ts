export type RetentionPerson={id:number;service:string;hired:string};
export type RetentionAttendance={employee:number;date:string};
export function retentionMonitoring(people:RetentionPerson[],attendance:RetentionAttendance[],start:string,end:string,current:string,service=''){
 const services=[...new Set(people.map(p=>p.service))].filter(s=>people.filter(p=>p.service===s).length>=10).sort();
 const selected=people.filter(p=>(!service||p.service===service)&&p.hired&&p.hired<=current),suppressed=selected.length<10;
 if(suppressed)return {services,suppressed:true,count:null,tenure:null,trained:null,trainingRate:null,trainingSuppressed:true,eligible:null};
 const eligible=selected.filter(p=>p.hired<=end),ids=new Set(eligible.map(p=>p.id)),hired=new Map(eligible.map(p=>[p.id,p.hired]));
 const trained=new Set(attendance.filter(a=>ids.has(a.employee)&&a.date>=start&&a.date<=end&&a.date>=hired.get(a.employee)!).map(a=>a.employee)).size;
 const trainingSuppressed=trained>0&&trained<5||eligible.length-trained>0&&eligible.length-trained<5||eligible.length<10;
 const tenures=selected.map(p=>(Date.parse(current+'T12:00Z')-Date.parse(p.hired+'T12:00Z'))/31557600000).filter(n=>Number.isFinite(n)&&n>=0);
 return {services,suppressed:false,count:selected.length,tenure:tenures.length>=10?tenures.reduce((s,n)=>s+n,0)/tenures.length:null,trained:trainingSuppressed?null:trained,trainingRate:trainingSuppressed||!eligible.length?null:trained/eligible.length,trainingSuppressed,eligible:eligible.length>=10?eligible.length:null};
}
