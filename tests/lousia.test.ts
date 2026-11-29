import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newsFeed} from '../src/lib/news-feed';
import {privateFileType,privateDownloadName} from '../src/lib/private-upload';
import {retiredPath} from '../src/lib/retired-modules';
import {canUsePersonalHR} from '../src/lib/personal-hr-access';

const articles=[{id:'archive',title:'Archive',category:'Formation',summary:'Ancienne publication',status:'Archivée',published_on:'2026-11-20'},{id:'recent',title:'Sécurité des dossiers',category:'Protection des données',summary:'Données privées',source_name:'CNIL',status:'Publiée',published_on:'2026-10-01'},{id:'older',title:'Formation au SIRH',category:'Formation',summary:'Parcours pédagogique',status:'Publiée',published_on:'2025-01-01'}];
test('Actualités : archives exclues, aucun double affichage de la une et source recherchable',()=>{
 const feed=newsFeed(articles,{});assert.equal(feed.total,2);assert.equal(feed.featured.id,'recent');assert.deepEqual(feed.others.map(x=>x.id),['older']);assert.deepEqual(feed.categories,['Formation','Protection des données']);assert.equal(newsFeed(articles,{q:' cnil '}).total,1);assert.equal(newsFeed(articles,{q:'introuvable'}).featured,undefined);
});
test('Actualités : catégories et date se combinent ; pagination conserve toutes les autres publications',()=>{
 assert.equal(newsFeed(articles,{categorie:'Formation',depuis:'2026-01-01'}).total,0);
 const many=Array.from({length:29},(_,id)=>({...articles[1],id:String(id).padStart(2,'0')}));const first=newsFeed(many,{}),second=newsFeed(many,{page:'2'}),last=newsFeed(many,{page:'5'});assert.equal(first.others.length,6);assert.equal(second.others.length,12);assert.deepEqual(second.others.slice(0,6),first.others);assert.equal(last.others.length,28);assert.equal(new Set(last.others.map(a=>a.id)).size,28);assert.ok(last.others.every(a=>a.id!==last.featured.id));assert.equal(newsFeed(many,{page:'-8'}).page,1);
});
test('Pièces : validation de signature réelle, PNG tronqué et faux PDF refusés',()=>{
 const bytes=(s:string)=>new TextEncoder().encode(s);assert.equal(privateFileType(bytes('%PDF-1.7')), 'application/pdf');assert.equal(privateFileType(bytes('cv.pdf')),null);assert.equal(privateFileType(Uint8Array.from([137,80,78,71])),null);assert.equal(privateFileType(Uint8Array.from([137,80,78,71,13,10,26,10])),'image/png');assert.equal(privateFileType(Uint8Array.from([255,216,255,224])),'image/jpeg');assert.equal(privateFileType(new Uint8Array()),null);
});
test('Retrait de la fidélisation sans retirer les simulations et profil RH séparé du personnel',()=>{
 for(const path of ['/reporting/fidelisation','/reporting/fidelisation/export','/%72eporting/fidelisation'])assert.equal(retiredPath(path),true);assert.equal(retiredPath('/reporting'),false);assert.equal(retiredPath('/reporting/simulations'),false);assert.equal(canUsePersonalHR('RH_ADMIN'),false);assert.equal(canUsePersonalHR('MANAGER'),true);assert.equal(canUsePersonalHR('COLLABORATEUR'),true);
});
test('Téléchargement : extension unique et nom sans caractères de contrôle',()=>{assert.equal(privateDownloadName('CV.pdf','candidates/id/file.pdf'),'CV.pdf');assert.equal(privateDownloadName('Justificatif','employees/id/file.png'),'Justificatif.png');assert.equal(privateDownloadName('CV\r\n.pdf','file.pdf'),'CV__.pdf')});
