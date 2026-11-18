import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeActionReturn} from '../src/lib/action-return';
import {canonicalSection} from '../src/lib/canonical-navigation';
test('Les anciens favoris gardent leurs filtres et ouvrent une destination dédiée',()=>{
 assert.equal(canonicalSection('gta',{vue:'paie',period:'p'}),'/evp/planning?period=p');
 assert.equal(canonicalSection('formation',{vue:'habilitations',service:'RH'}),'/formation/habilitations?service=RH');
 assert.equal(canonicalSection('recrutement',{vue:'entretiens',date:'2026-11-18'}),'/recrutement/entretiens?date=2026-11-18');
 assert.equal(canonicalSection('tableau-de-bord',{}),null);
});
test('Les retours autorisent les nouvelles pages mais refusent leurs fausses variantes',()=>{
 for(const path of ['/evp/saisie?period=p&page=2','/gta/validations','/formation/inscriptions','/administration/documents','/collaborateurs/organigramme'])assert.equal(safeActionReturn(path),path);
 for(const path of ['/evp/saisie/inconnu','/formation/supprimer','/recrutement/entretiens/../../api/documents','//externe.test/evp/saisie'])assert.equal(safeActionReturn(path),'/tableau-de-bord');
});
