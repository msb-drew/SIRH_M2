import {test} from 'node:test';
import assert from 'node:assert/strict';
import {voiceCommand,isPayslipFor} from '../src/lib/voice-assistant';
test('Trois intentions vocales déterministes et variantes de congés',()=>{
 for(const phrase of ['Mes congés','Mon solde de congés','Combien de CP me reste-t-il ?'])assert.deepEqual(voiceCommand(phrase),{kind:'leave'});
 assert.deepEqual(voiceCommand("Je voudrais m’inscrire à une formation Excel."),{kind:'training',query:'Excel'});
 assert.deepEqual(voiceCommand('Supprime toutes les données'),{kind:'unknown'});
 assert.deepEqual(voiceCommand('SELECT * FROM employees'),{kind:'unknown'});
});
test('Période de bulletin explicite, sans invention à partir de la date du jour',()=>{
 assert.deepEqual(voiceCommand('Mon bulletin de paie de juin 2026'),{kind:'payslip',period:'2026-06'});
 assert.deepEqual(voiceCommand('Ma fiche de paie 2026-06'),{kind:'payslip',period:'2026-06'});
 assert.deepEqual(voiceCommand('Mon bulletin de paie'),{kind:'payslip',period:null});
});
test('Seul un bulletin dont le nom précise le bon mois est sélectionné',()=>{
 for(const name of ['Bulletin juin 2026.pdf','paie_2026-06.pdf','Bulletin 06-2026.pdf','bulletin_juin_2026.pdf'])assert.equal(isPayslipFor({name,category:'Bulletin de paie'},'2026-06'),true);
 for(const d of [{name:'Bulletin.pdf',category:'Bulletin de paie'},{name:'2026-06-attestation.pdf',category:'Attestation'},{name:'Bulletin mai 2026.pdf',category:'Bulletin de paie'}])assert.equal(isPayslipFor(d,'2026-06'),false);
});
test('Une demande portant sur un tiers ne transmet jamais cet identifiant à une requête',()=>{
 assert.deepEqual(voiceCommand('Le solde de congés de 1012'),{kind:'leave'});
 assert.deepEqual(voiceCommand('Bulletin de 1012 juin 2026'),{kind:'payslip',period:'2026-06'});
});
