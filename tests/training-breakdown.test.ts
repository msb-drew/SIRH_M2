import {test} from 'node:test';import assert from 'node:assert/strict';
import {trainingBreakdown} from '../src/lib/training-breakdown';
test('Le bilan répartit les participations suivies et ignore les inscriptions en attente',()=>{
 const d={courses:[{id:'c',domain:'Sécurité'}],sessions:[{id:'s',course_id:'c'}],enrollments:[{employee_id:1,session_id:'s',status:'Suivie'},{employee_id:2,session_id:'s',status:'Suivie'},{employee_id:3,session_id:'s',status:'Manager'}],by:new Map([[1,{service:'RH',contrat:'CDI'}],[2,{service:'IT',contrat:'CDD'}],[3,{service:'RH',contrat:'CDI'}]])};
 const b=trainingBreakdown(d as never);assert.deepEqual(b.domains,[['Sécurité',2]]);assert.deepEqual(b.services,[['RH',1],['IT',1]]);assert.deepEqual(b.contracts,[['CDI',1],['CDD',1]]);
});
