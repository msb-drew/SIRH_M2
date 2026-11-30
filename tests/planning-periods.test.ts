import {test} from 'node:test';import assert from 'node:assert/strict';
import {plannedPresence,planningWithinContract} from '../src/lib/planning-periods';
const periods=[{employee_id:1001,from_date:'2026-11-30',to_date:'2026-12-04',schedule:[1,2,3,4,5],hours_per_day:5.6,source_reference:'pedagogical'}];
test('La présence planifiée respecte les bornes du contrat et les jours de travail',()=>{assert.equal(plannedPresence(periods,'2026-11-29'),undefined);assert.equal(plannedPresence(periods,'2026-11-30')?.hours_per_day,5.6);assert.equal(plannedPresence(periods,'2026-12-04')?.hours_per_day,5.6);assert.equal(plannedPresence(periods,'2026-12-05'),undefined)});

test('Un jour férié ne devient pas une présence planifiée',()=>assert.equal(plannedPresence([{...periods[0],to_date:'2027-01-03'}],'2026-12-25'),undefined));
test('Le calendrier théorique respecte aussi les dates du contrat',()=>{assert.equal(planningWithinContract('2026-11-30',{date_embauche:'2027-01-01'}),false);assert.equal(planningWithinContract('2026-11-30',{date_fin_contrat:'2026-11-01'}),false);assert.equal(planningWithinContract('2026-11-30',{}),true)});
