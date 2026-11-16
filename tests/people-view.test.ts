import {test} from 'node:test';
import assert from 'node:assert/strict';
import {absenceStatistics,calendarWindow,dateList,qualificationRows,isWorking} from '../src/lib/people-view';
import {sessionCookieOptions} from '../src/lib/session-cookies';
import {isReadOnlyPreview} from '../src/lib/preview';
import type {Employee} from '../src/lib/types';
const employee={id:1,service:'RH',poste:'Gestionnaire',schedule:[1,2,3,4,5]} as Employee;
const absence={employee_id:1,kind:'CP',status:'Validée',start_date:'2026-11-16',end_date:'2026-11-16',start_half:'AM',end_half:'AM',schedule_plan:[1,2,3,4,5]};
test('Fenêtres semaine, mois et trimestre aux limites du calendrier',()=>{
 assert.deepEqual(calendarWindow('2026-11-16','semaine'),{start:'2026-11-16',end:'2026-11-22'});
 assert.deepEqual(calendarWindow('2028-02-29','mois'),{start:'2028-02-01',end:'2028-02-29'});
 assert.deepEqual(calendarWindow('2026-12-31','trimestre'),{start:'2026-10-01',end:'2026-12-31'});
 assert.equal(dateList('2026-10-01','2026-12-31').length,92);
});
test('Taux calculé en demi-journées, sans doubler une personne',()=>{
 const stats=absenceStatistics([employee],[absence,{...absence,id:'double'}],'2026-11-16','2026-11-22');
 assert.equal(stats.people,1);assert.equal(stats.days,.5);assert.equal(stats.denominator,5);assert.equal(stats.rate,10);
 const twoHalves=absenceStatistics([employee],[absence,{...absence,start_half:'PM',end_half:'PM'}],'2026-11-16','2026-11-22');assert.equal(twoHalves.days,1);
 const half=absenceStatistics([employee],[absence],'2026-11-16','2026-11-22');assert.equal(half.rate,10);
});
test('Demandes en attente, hors périmètre et jours de repos exclus du taux',()=>{
 const stats=absenceStatistics([employee],[{...absence,status:'En attente'},{...absence,employee_id:2},{...absence,start_date:'2026-11-21',end_date:'2026-11-22',end_half:'PM'}],'2026-11-16','2026-11-22');
 assert.equal(stats.people,0);assert.equal(stats.days,0);assert.equal(stats.rate,0);
 assert.equal(isWorking('2026-11-11'),false);
});
test('Périmètre vide et plannings à temps partiel',()=>{
 assert.equal(absenceStatistics([],[],'2026-11-16','2026-11-22').rate,0);
 assert.equal(absenceStatistics([{...employee,schedule:[1,3]}],[],'2026-11-16','2026-11-22').denominator,2);
});
test('Habilitations : mois court, dernier renouvellement, limites des 90 jours, absence de preuve',()=>{
 const d={employees:[employee],current:'2026-11-16',qualifications:[{id:'a',validity_months:1},{id:'b',validity_months:12},{id:'c',validity_months:12}],employee_qualifications:[{qualification_id:'a',employee_id:1,obtained:'2026-01-31'},{qualification_id:'b',employee_id:1,obtained:'2026-02-14'},{qualification_id:'b',employee_id:1,obtained:'2026-11-01'}]};
 const rows=qualificationRows(d);assert.equal(rows[0].expiry,'2026-02-28');assert.equal(rows[0].status,'Expirée');assert.equal(rows[1].expiry,'2027-11-01');assert.equal(rows[1].status,'Valide');assert.equal(rows[2].status,'Non renseignée');
 const renewal=qualificationRows({...d,employee_qualifications:[{qualification_id:'b',employee_id:1,obtained:'2026-02-14'}]});assert.equal(renewal[1].status,'À renouveler');
});
test('Habilitations limitées aux services et postes autorisés',()=>{
 assert.equal(qualificationRows({employees:[employee],current:'2026-11-16',qualifications:[{id:'a',service:'IT'}],employee_qualifications:[]}).length,0);
});
test('Session navigateur ou persistante, y compris suppression des cookies',()=>{
 assert.deepEqual(sessionCookieOptions({maxAge:3600,expires:new Date(),path:'/'},false),{path:'/'});
 assert.deepEqual(sessionCookieOptions({maxAge:3600,path:'/'},true),{maxAge:3600,path:'/'});
 assert.equal(sessionCookieOptions({maxAge:0,path:'/'},false).maxAge,0);
});
test('Les environnements Preview Vercel protègent automatiquement les écritures',()=>{
 const mode=process.env.VERCEL_ENV,flag=process.env.SIRH_PREVIEW_READ_ONLY;
 try{delete process.env.SIRH_PREVIEW_READ_ONLY;process.env.VERCEL_ENV='preview';assert.equal(isReadOnlyPreview(),true);process.env.VERCEL_ENV='production';assert.equal(isReadOnlyPreview(),false);process.env.SIRH_PREVIEW_READ_ONLY='true';assert.equal(isReadOnlyPreview(),true);}
 finally{if(mode===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=mode;if(flag===undefined)delete process.env.SIRH_PREVIEW_READ_ONLY;else process.env.SIRH_PREVIEW_READ_ONLY=flag;}
});
