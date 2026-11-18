import {test} from 'node:test';import assert from 'node:assert/strict';
import {safeActionReturn,actionResultURL} from '../src/lib/action-return';
test('Retour d’action : conserve les onglets et les dates des pages dédiées',()=>{
 assert.equal(safeActionReturn('/gta/planning/1003?date=2026-11-01&jour=2026-11-17'),'/gta/planning/1003?date=2026-11-01&jour=2026-11-17');
 assert.equal(actionResultURL('/formation?vue=gestion'),'/formation?vue=gestion&succes=1');
 assert.equal(actionResultURL('/formation?vue=gestion&erreur=ancienne','Refus motivé'),'/formation?vue=gestion&erreur=Refus+motiv%C3%A9');
});
test('Retour d’action : refuse les destinations externes et les API',()=>{
 for(const value of ['//evil.test','/\\evil.test','https://evil.test','/api/documents','/inconnu'])assert.equal(safeActionReturn(value),'/tableau-de-bord');
});
