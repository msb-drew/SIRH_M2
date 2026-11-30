import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {LanguageProvider} from '../src/components/i18n';
import {ChartValueTitle} from '../src/components/chart-value-title';

test('Infobulle SVG : texte SSR non vide et pourcentage localisé, sans enfant React dans title',()=>{
 for(const [locale,expected] of [['fr','33,33'],['en','33.33'],['zh-CN','33.33']] as const){
  const title=createElement(ChartValueTitle,{label:'CDI',count:42,percentage:100/3});
  const svg=createElement('svg',null,createElement('circle',null,title));
  const html=renderToStaticMarkup(createElement(LanguageProvider,{locale,children:svg}));
  assert.ok(html.includes(`<title>CDI : 42 (${expected} %)</title>`),locale+' conserve le contenu lisible de l’infobulle');
  assert.ok(!html.includes('<title></title>'));
 }
 const arabic=renderToStaticMarkup(createElement(LanguageProvider,{locale:'ar',children:createElement('svg',null,createElement(ChartValueTitle,{label:'CDI',count:42,percentage:100/3}))}));
 // CLDR releases use either Latin or Arabic digits for the generic ar locale.
 assert.match(arabic,/<title>CDI : 42 \((?:33\.33|٣٣٫٣٣) %\)<\/title>/);
});
