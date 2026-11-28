import {test} from 'node:test';import assert from 'node:assert/strict';
import {browserLocale,isLocale,normalizeLocale,translate} from '../src/lib/i18n';
import messages from '../src/lib/i18n/messages.json';
test('La langue respecte les priorités du navigateur et les cinq choix autorisés',()=>{assert.equal(browserLocale('de-DE, en;q=0.4, ar;q=0.9'),'ar');assert.equal(browserLocale('en;q=0,fr-FR;q=1'),'fr');assert.equal(browserLocale('zh-CN,fr;q=0.8'),'zh-CN');assert.equal(browserLocale('xx;q=1,en;q=oops'),'fr');assert.equal(isLocale('ar<script>'),false)});
test('Les valeurs personnelles interpolées restent intactes et ne sont pas retraduites',()=>{assert.equal(translate('Bonjour {name}','fr',{name:'{cp} 王'}),'Bonjour {cp} 王');assert.equal(translate('CV','ar'),'السيرة الذاتية');assert.equal(translate('Prénom personnel inconnu','zh-CN'),'Prénom personnel inconnu')});
test('Une ancienne préférence chinoise reste lisible sans accepter un code arbitraire',()=>{assert.equal(normalizeLocale('zh-Hans'),'zh-CN');assert.equal(normalizeLocale('zh-CN'),'zh-CN');assert.equal(normalizeLocale('fr<script>'),undefined);assert.equal(translate('Avatar de {name}','en',{name:'RH 王'}),'Avatar for RH 王')});
test('Les quatre traductions de chaque message conservent tous les paramètres sans en ajouter',()=>{const slots=(s:string)=>[...new Set(s.match(/\{[a-zA-Z0-9_]+\}/g)||[])].sort();for(const [key,message] of Object.entries(messages)){for(const locale of ['en','es','ar','zh-CN'] as const){assert.ok(message[locale],key+' / '+locale);assert.deepEqual(slots(message[locale]),slots(key),key+' / '+locale)}}});

test('Les erreurs CSV localisées conservent les numéros, champs et adresses du fichier',()=>{
 assert.equal(translate('Ligne 12 : date invalide.','en'),'Row 12: invalid date');
 const warning=translate('Email source partagé nom@example.test : matricules 1, 2. Comptes distincts via les alias de connexion.','ar');
 assert.ok(warning.includes('nom@example.test'));assert.ok(warning.includes('1, 2'));
 assert.equal(translate('Texte personnel sans modèle : Ligne 12','es'),'Texte personnel sans modèle : Ligne 12');
});
