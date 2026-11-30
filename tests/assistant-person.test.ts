import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveAssistantPerson} from '../src/lib/assistant-person';
const people=[{id:101,prenom:'Alice',nom:'Martin',email:'alice@example.test'},{id:102,prenom:'Élodie',nom:'Durand',email:'elodie@example.test'},{id:103,prenom:'Luc',nom:'Martin',email:'luc@example.test'}];
test('Un nom explicite ne retourne jamais les soldes du compte connecté',()=>{
 assert.deepEqual(resolveAssistantPerson('Quel est le solde de ÉLODIE DURAND ?',101,people),{kind:'person',id:102});
 assert.deepEqual(resolveAssistantPerson('RTT de Durand Elodie',101,people),{kind:'person',id:102});
 assert.deepEqual(resolveAssistantPerson('Congés du matricule 102',101,people),{kind:'person',id:102});
});
test('Un homonyme demande une précision dans le seul périmètre autorisé',()=>{
 const r=resolveAssistantPerson('Solde de Martin',101,people);assert.equal(r.kind,'clarify');if(r.kind==='clarify')assert.deepEqual(r.candidates.map(p=>p.id),[101,103]);
});
test('Une cible inconnue ou hors périmètre ne retombe pas sur soi',()=>{
 for(const q of ['Solde de Nathalie Inconnue','Congés pour Inconnue','Solde du matricule 999','Solde de elodie@example.test','Combien de congés possède Nathalie ?','Le solde de ma collègue'])assert.equal(resolveAssistantPerson(q,101,[people[0]]).kind,'unavailable');
});
test('Les questions personnelles restent disponibles',()=>{
 for(const q of ['Combien de CP me reste-t-il ?','Mon solde de congés','My leave balance','Mes formations','Mon bulletin de paie de juin 2026'])assert.deepEqual(resolveAssistantPerson(q,101,people),{kind:'person',id:101});
});
test('Les pronoms nécessitent un contexte enregistré et autorisé à nouveau',()=>{
 assert.deepEqual(resolveAssistantPerson('Et ses RTT ?',101,people,[102]),{kind:'person',id:102});
 assert.equal(resolveAssistantPerson('Et ses RTT ?',101,[people[0]],[102]).kind,'clarify');
 assert.deepEqual(resolveAssistantPerson('Et moi ?',101,people,[102]),{kind:'person',id:101});
});
test('Les demandes collectives ne sont pas des soldes individuels',()=>{
 for(const q of ['Solde de mon équipe','Les congés de tous les salariés','Comparer les soldes du service'])assert.equal(resolveAssistantPerson(q,101,people).kind,'group');
});
test('Les e-mails avec tirets ne sont pas découpés comme des noms',()=>{assert.deepEqual(resolveAssistantPerson('Solde de elodie-d@example.test',101,[...people,{id:104,prenom:'Emma',nom:'Durand',email:'elodie-d@example.test'}]),{kind:'person',id:104})});
test('Une comparaison nomme explicitement ses deux cibles autorisées',()=>{assert.deepEqual(resolveAssistantPerson('Comparer mes CP avec Élodie Durand',101,people),{kind:'comparison',ids:[101,102]});assert.deepEqual(resolveAssistantPerson('Comparer les soldes des matricules 101 et 102',101,people),{kind:'comparison',ids:[101,102]});assert.equal(resolveAssistantPerson('Comparer les soldes des matricules 101 et 999',101,people).kind,'unavailable')});
test('Une orthographe approchée propose une confirmation, jamais une sélection automatique',()=>{for(const q of ['Solde de Elodi Durand','Solde de Elodi Durantd'])assert.equal(resolveAssistantPerson(q,101,people).kind,'clarify')});
