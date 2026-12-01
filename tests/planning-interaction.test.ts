import {test} from 'node:test';import assert from 'node:assert/strict';
import {isPlanningRestDay,assertPlanningKind,planningSelectableKinds} from '../src/lib/planning-interaction';
test('Repos / Férié distingue les week-ends, fêtes fixes et mobiles des jours ordinaires',()=>{
 for(const day of ['2026-12-05','2026-12-06','2026-12-25','2027-03-29','2027-05-06','2027-05-17'])assert.equal(isPlanningRestDay(day),true,day);
 for(const day of ['2026-12-07','2026-12-08','2026-02-31','invalid'])assert.equal(isPlanningRestDay(day),false,day);
});
test('OFF et les fausses saisies de repos sont refusés ; CP et RTT restent des motifs distincts',()=>{
 assert.equal(planningSelectableKinds.includes('OFF' as never),false);
 assert.throws(()=>assertPlanningKind('OFF','2026-12-07'));
 assert.throws(()=>assertPlanningKind('Repos / Férié','2026-12-07'),/week-ends/);
 assert.throws(()=>assertPlanningKind('Repos / Férié','2026-12-06'),/sans nouvelle saisie/);
 assert.doesNotThrow(()=>assertPlanningKind('CP','2026-12-07'));assert.doesNotThrow(()=>assertPlanningKind('RTT','2026-12-07'));
 assert.throws(()=>assertPlanningKind('inconnu','2026-12-07'));
});
