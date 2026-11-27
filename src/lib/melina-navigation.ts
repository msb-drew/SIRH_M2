import {actifNavigation} from './actif-navigation';
import type {NavigationGroup,NavigationItem} from './navigation';
import type {Role} from './types';
const management:Role[]=['RH_ADMIN','MANAGER'],rh:Role[]=['RH_ADMIN'];
const item=(label:string,href:string,roles?:Role[]):NavigationItem=>({label,href,roles});
/** Compact entry points; the complete previous navigation remains available inside each module. */
export function melinaNavigation(role:Role,employeeId:number):NavigationGroup[]{
 return [
  {title:'Accueil',icon:'home',items:[item('Mon accueil','/tableau-de-bord')]},
  {title:'Administration du personnel',icon:'folder',items:[item(role==='COLLABORATEUR'?'Mon dossier':'Dossiers salariés',role==='COLLABORATEUR'?'/collaborateurs/'+employeeId:'/collaborateurs'),item('Alertes & échéances','/administration/alertes',management),item('Documents types','/administration/documents'),item('Organigramme','/collaborateurs/organigramme'),item('Visites médicales','/administration/visites-medicales',rh),item('Tableau de bord RH','/administration/statistiques',management)]},
  {title:'Temps et activités',icon:'calendar',items:[item('Planning','/gta/planning'),item('Demandes','/gta/demandes'),item('Compteurs','/gta/compteurs'),item('Tableau de bord','/gta/statistiques',management),item('Nouvelle absence','/gta/nouvelle-demande'),item('Historique','/gta/historique'),item('Équipe & validations','/gta/validations',rh)]},
  {title:'Formation',icon:'training',items:[item('Catalogue','/formation/catalogue'),item('Demandes & inscriptions',role==='COLLABORATEUR'?'/formation/mes-demandes':'/formation/inscriptions'),item('Habilitations','/formation/habilitations'),item('Bilan & suivi',role==='COLLABORATEUR'?'/formation/historique':'/formation/bilan')]},
  {title:'Entretiens & performance',icon:'performance',items:[item('Campagnes','/entretiens/campagnes',rh),item('Entretiens',role==='COLLABORATEUR'?'/entretiens/a-venir':'/entretiens/equipe'),item('Objectifs','/entretiens/objectifs'),item('Historique & 9-box','/entretiens/historique')]},
  {title:'Recrutement',icon:'jobs',items:[item('Offres d’emploi','/recrutement/offres'),item('Candidats','/recrutement/kanban',management),item('Entretiens','/recrutement/entretiens',management),item('Intégration','/recrutement/integration',management),item('Statistiques','/recrutement/statistiques',management)]},
  {title:'Reporting RH',icon:'reporting',items:[item('Rapports & analyses','/reporting',management),item('Simulations','/reporting/simulations',management),item("Prévention de l’attrition et fidélisation",'/reporting/fidelisation',rh)]},
  {title:'Applications RH',icon:'apps',items:[item('Assistant IA','/applications-rh/assistant'),item('Rédaction IA','/applications-rh/redaction'),item('Traduction IA','/applications-rh/traduction')]},
  {title:'Santé au travail',icon:'health',items:[item('Prendre rendez-vous','/sante-au-travail/rendez-vous'),item('Mes rendez-vous','/sante-au-travail/mes-rendez-vous',['COLLABORATEUR']),item('Mes visites','/sante-au-travail/mes-visites',['COLLABORATEUR']),item('Informations & démarches','/sante-au-travail/informations',['COLLABORATEUR'])]},
  ...actifNavigation().filter(g=>['requests','news','settings'].includes(g.icon)),
 ];
}
export function moduleLinks(path:string,role:Role,employeeId:number){
 const groups=melinaNavigation(role,employeeId),key=path.startsWith('/collaborateurs')?'folder':path.startsWith('/formations/')?'training':path.startsWith('/entretiens')?'performance':path.startsWith('/administration')?'folder':path.startsWith('/gta')?'calendar':path.startsWith('/formation')?'training':path.startsWith('/recrutement')?'jobs':path.startsWith('/reporting')?'reporting':path.startsWith('/applications-rh')?'apps':path.startsWith('/sante-au-travail')?'health':null;
 if(!key)return null;
 const group=groups.find(g=>g.icon===key)!;
 const legacy=actifNavigation().filter(g=>g.icon===key||(key==='folder'&&g.icon==='people')).flatMap(g=>g.items);
 const extras:NavigationItem[]=key==='apps'?[item('Toutes les applications','/applications-rh')]:key==='performance'?[item('Matrice 9-box','/entretiens/9-box',management)]:[];
 const all=[...group.items,...legacy,...extras].filter(i=>(!i.roles||i.roles.includes(role))&&(role!=='MANAGER'||i.href!=='/gta/validations')&&(role==='RH_ADMIN'||i.href!=='/administration/visites-medicales'));
 return {...group,items:all.filter((x,i)=>all.findIndex(y=>y.href===x.href)===i)};
}
