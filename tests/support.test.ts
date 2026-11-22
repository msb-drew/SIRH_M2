import {test} from 'node:test';
import assert from 'node:assert/strict';
import {supportKpis,supportPeriod,supportDuration,allowedSupportTransitions,type SupportTicket,type SupportCatalog} from '../src/lib/support';
const catalog:SupportCatalog={categories:[{id:'a',label:'Paie',active:true,asks_date:true,needs_qualification:false,help_text:'',sort_order:1}],subcategories:[{id:'b',category_id:'a',label:'Bulletin manquant',active:true}],priorities:[]};
const ticket=(p:Partial<SupportTicket>):SupportTicket=>({id:'one',number:'RH-2026-000001',employee_id:1,requester_name:'Fictif',requester_service:'TEST',category_id:'a',subcategory_id:'b',subject:'Un document manque',description:'Description de test suffisamment détaillée.',issue_date:null,related_request_id:null,status:'Nouveau',priority_id:'p',priority_reason:'',assignee:null,manager_authorized:false,created_at:'2026-06-01T00:00:00.000Z',updated_at:'2026-06-01T00:00:00.000Z',first_response_at:null,resolved_at:null,closed_at:null,reopened_count:0,...p});
test('Les délais courts restent lisibles et les absences de mesure ne deviennent pas zéro',()=>{assert.equal(supportDuration(null),'—');assert.equal(supportDuration(0.0002),'< 1 min');assert.equal(supportDuration(0.5),'30 min');assert.equal(supportDuration(1.5),'1,5 h')});
test('Périodes réelles bornées, incluent la journée de fin sans accepter le 31 février',()=>{
 assert.equal(supportPeriod('2026-06-01','2026-06-30').end,'2026-07-01T00:00:00.000Z');
 for(const dates of [['2026-02-31','2026-03-01'],['2026-06-02','2026-06-01'],['2024-01-01','2026-01-01']])assert.throws(()=>supportPeriod(dates[0],dates[1]));
});
test('Zéro ticket n’invente ni délai ni classement',()=>{
 const k=supportKpis([],catalog,'2026-06-01','2026-06-30');assert.equal(k.total,0);assert.equal(k.firstResponseHours,null);assert.equal(k.resolutionHours,null);assert.deepEqual(k.recurring,[]);assert.deepEqual(k.months,[{month:'2026-06',count:0}]);
});
test('Cohorte, attentes, résolutions et dénominateurs concordent avec les tickets',()=>{
 const k=supportKpis([ticket({status:'Résolu',first_response_at:'2026-06-01T02:00:00.000Z',resolved_at:'2026-06-02T00:00:00.000Z'}),ticket({id:'two',status:'En attente du collaborateur',reopened_count:2,first_response_at:'2026-06-01T06:00:00.000Z'}),ticket({id:'excluded',created_at:'2026-07-01T00:00:00.000Z'})],catalog,'2026-06-01','2026-06-30');
 assert.equal(k.total,2);assert.equal(k.open,1);assert.equal(k.resolved,1);assert.equal(k.waiting,1);assert.equal(k.reopened,1);assert.equal(k.reopenEpisodes,2);assert.equal(k.firstResponseHours,4);assert.equal(k.firstResponseSample,2);assert.equal(k.resolutionHours,24);assert.equal(k.resolutionSample,1);assert.equal(k.categories[0].count,2);assert.equal(k.recurring[0].count,2);
});
test('Un ticket réouvert ne contribue plus à la moyenne des résolutions',()=>{
 const k=supportKpis([ticket({status:'Réouvert',reopened_count:1,resolved_at:null})],catalog,'2026-06-01','2026-06-30');assert.equal(k.resolutionHours,null);assert.equal(k.open,1);
});
test('Les dates PostgreSQL avec offset UTC conservent les bornes de la cohorte',()=>{
 const k=supportKpis([ticket({created_at:'2026-06-01T00:00:00+00:00'}),ticket({created_at:'2026-07-01T00:00:00+00:00'}),ticket({created_at:'2026-07-01T01:00:00+02:00'})],catalog,'2026-06-01','2026-06-30');assert.equal(k.total,2);assert.equal(k.months[0].count,2);
});
test('Transitions : le demandeur peut rouvrir mais ne traite pas seul sa demande',()=>{
 assert.deepEqual(allowedSupportTransitions('Nouveau',false,true),[]);
 assert.deepEqual(allowedSupportTransitions('Fermé',false,true),['Réouvert']);
 assert.deepEqual(allowedSupportTransitions('Résolu',false,false),[]);
 assert.deepEqual(allowedSupportTransitions('Résolu',true,false),['Fermé','Réouvert']);
 assert.ok(allowedSupportTransitions('En cours',true,false).includes('En attente du collaborateur'));
});
