import {test} from 'node:test';
import assert from 'node:assert/strict';
import {businessReason,businessDescription,businessLabel} from '../src/lib/business-display';
import {orgAncestorIds,orgTeam,type OrgPerson} from '../src/lib/org-forest';
import {newsFeed,editorialNewsImage} from '../src/lib/news-feed';
import {featuredNewsId,editorialNewsAssets} from '../src/lib/news-assets';

test('Présentation : masquer un libellé technique ne supprime pas un commentaire utilisateur ni la provenance',()=>{
 assert.equal(businessReason('Démonstration V3 — jeu de test séparé'),'');
 assert.equal(businessReason('Demande de formation pour notre démonstration V3'),'Demande de formation pour notre démonstration V3');
 assert.deepEqual(businessDescription('Formation et programme entièrement fictifs pour les tests pédagogiques. Objectif conservé'),{text:'Objectif conservé',pedagogical:true});
 assert.equal(businessLabel('TEST_ACTIF'),'Rattachement à vérifier');
 assert.equal(businessLabel('Lou DEMO'),'Lou DEMO');
});
test('Organigramme : ancêtres complets, aucune personne hors annuaire et arrêt sur cycle',()=>{
 const people=[{id:1,manager_id:null},{id:2,manager_id:1},{id:3,manager_id:2},{id:4,manager_id:99}] as OrgPerson[];
 assert.deepEqual(orgAncestorIds(people,3),[1,2,3]);
 assert.deepEqual(orgAncestorIds(people,4),[4]);
 assert.deepEqual(orgTeam(people,2).map(p=>p.id),[2,3]);
 assert.equal(orgAncestorIds([{id:1,manager_id:2},{id:2,manager_id:1}] as OrgPerson[],1).length,2);
});
test('Actualités : une choisie parmi les publications autorisées, illustration distincte pour les 18 articles',()=>{
 const base={title:'Article',summary:'Résumé',category:'Formation',status:'Publiée',published_on:'2026-11-29'};
 const rows=[{...base,id:'newer',published_on:'2026-12-01'},{...base,id:featuredNewsId}];
 assert.equal(newsFeed(rows,{}).featured.id,featuredNewsId);
 assert.equal(newsFeed(rows,{depuis:'2026-12-01'}).featured.id,'newer');
 assert.equal(Object.keys(editorialNewsAssets).length,18);
 assert.equal(new Set(Object.keys(editorialNewsAssets).map(id=>editorialNewsImage({id}))).size,18);
 assert.equal(newsFeed([{...base,id:'translated',title:'Formation'}],{q:'training'},'en').total,1);
 assert.equal(newsFeed([{...base,id:'translated',title:'Formation'}],{q:'Formation'},'en').total,1);
});
