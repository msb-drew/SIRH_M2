export const dataTables=['employees','absences','balance_movements','pay_periods','pay_variables','courses','sessions','enrollments','qualifications','employee_qualifications','jobs','candidates','applications','application_events','interviews','onboarding','documents','medical_visits','settings'] as const;
export type DataTable=typeof dataTables[number];
const sections:Record<string,readonly DataTable[]>={
 accueil:['employees','absences','balance_movements','courses','sessions','enrollments','qualifications','employee_qualifications','documents','settings'],
 'gta-lists':['employees','absences','balance_movements','settings'],
 'gta-planning':['employees','absences','courses','sessions','enrollments','settings'],
 collaborateurs:['employees','balance_movements','settings'],
 gta:['employees','absences','balance_movements','enrollments','sessions','courses','pay_periods','pay_variables','documents','settings'],
 evp:['employees','pay_periods','pay_variables','absences','settings'],
 formation:['employees','courses','sessions','enrollments','qualifications','employee_qualifications','settings'],
 recrutement:['employees','jobs','candidates','applications','application_events','interviews','onboarding','documents','settings'],
 administration:['employees','medical_visits','documents','qualifications','employee_qualifications','settings'],
 'adp-documents':['employees','documents','settings'],
 'adp-alertes':['employees','settings'],
 'adp-medical':['employees','medical_visits','settings'],
 'adp-analytics':['employees','medical_visits','documents','settings'],
 acces:['employees','settings'],parametres:['employees','settings'],import:['employees','settings'],
};
export function tablesFor(section?:string,tab?:string):readonly DataTable[]{
 if(section?.startsWith('report-')){
  const required:Record<string,DataTable[]>={effectifs:[],absences:['absences'],formation:['courses','sessions','enrollments'],entretiens:[],recrutement:['jobs','candidates','applications'],administration:['documents'],demandes:[],soldes:['balance_movements'],habilitations:['qualifications','employee_qualifications'],objectifs:[],echeances:[],sante:['medical_visits']};
  const category=section.slice(7);
  if(category in required)return ['employees','settings',...required[category]];
 }
 if(section==='dossier'){
  const base:DataTable[]=['employees','balance_movements','settings','documents'];
  if(tab==='temps'||tab==='historique')base.push('absences');
  if(tab==='formation'||tab==='historique')base.push('courses','sessions','enrollments','qualifications','employee_qualifications');
  return base;
 }
 return section&&sections[section]||dataTables;
}
