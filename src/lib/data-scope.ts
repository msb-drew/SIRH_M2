export const dataTables=['employees','absences','balance_movements','pay_periods','pay_variables','courses','sessions','enrollments','qualifications','employee_qualifications','jobs','candidates','applications','application_events','interviews','onboarding','documents','medical_visits','settings'] as const;
export type DataTable=typeof dataTables[number];
const sections:Record<string,readonly DataTable[]>={
 collaborateurs:['employees','balance_movements','settings'],
 gta:['employees','absences','balance_movements','enrollments','sessions','courses','pay_periods','pay_variables','documents','settings'],
 evp:['employees','pay_periods','pay_variables','absences','settings'],
 formation:['employees','courses','sessions','enrollments','qualifications','employee_qualifications','settings'],
 recrutement:['employees','jobs','candidates','applications','application_events','interviews','onboarding','documents','settings'],
 administration:['employees','medical_visits','documents','qualifications','employee_qualifications','settings'],
 acces:['employees','settings'],parametres:['employees','settings'],import:['employees','settings'],
};
export function tablesFor(section?:string,tab?:string):readonly DataTable[]{
 if(section==='dossier'){
  const base:DataTable[]=['employees','balance_movements','settings'];
  if(tab==='temps'||tab==='historique')base.push('absences');
  if(tab==='formation'||tab==='historique')base.push('courses','sessions','enrollments','qualifications','employee_qualifications');
  if(tab==='documents')base.push('documents');
  return base;
 }
 return section&&sections[section]||dataTables;
}
