const base=process.argv[2]||'http://127.0.0.1:3000';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire('C:/Users/marie/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright');
const users=JSON.parse(fs.readFileSync('private/access.json','utf8')).users;
fs.mkdirSync('test-results',{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});const tests=[];
for(const role of ['RH_ADMIN','MANAGER','COLLABORATEUR']){
 const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'fr-FR'});const page=await context.newPage();const u=users.find(u=>u.role===role);
 await page.goto(base+'/connexion');await page.getByLabel(/Identifiant|Adresse de connexion/i).fill(role==='RH_ADMIN'?'Marie Suzanne':u.email);await page.getByLabel('Mot de passe',{exact:true}).fill(u.password);await page.getByRole('button',{name:'Se connecter'}).click();await page.waitForURL('**/tableau-de-bord',{timeout:30000});
 for(const section of ['tableau-de-bord','collaborateurs','gta','evp','formation','recrutement','administration']){
  await page.goto(base+'/'+section);await page.waitForLoadState('networkidle');const text=await page.locator('body').innerText();assert.ok(!text.includes('Chargement interrompu'),role+' '+section);assert.ok(!text.includes('Application error'),role+' '+section);assert.ok(await page.locator('h1').count());tests.push({role,page:section,result:'PASS'});
  if(role==='RH_ADMIN'&&section==='tableau-de-bord'){
 await page.screenshot({path:'test-results/dashboard-desktop.png',fullPage:true});
 const snapshot=(await page.content()).replace(/<script[\s\S]*?<\/script>/gi,'').replaceAll('href="/_next/','href="http://127.0.0.1:3000/_next/');
 fs.writeFileSync('test-results/dashboard.html',snapshot);
}
 }
 if(role==='COLLABORATEUR'){await page.goto(base+'/parametres');await page.getByRole('heading',{name:'Page indisponible',exact:true}).waitFor();assert.ok((await page.locator('body').innerText()).includes('Page indisponible'));tests.push({role,page:'parametres-refuse',result:'PASS'});}
 if(role==='RH_ADMIN'){
  await page.goto(base+'/import');await page.waitForLoadState('networkidle');await page.getByLabel('Fichier officiel CSV').setInputFiles('private/collaborateurs.csv');await page.getByText('100 collaborateurs analysés',{exact:false}).waitFor();await page.getByLabel('Je confirme cet aperçu',{exact:false}).check();await page.getByRole('button',{name:'Importer les collaborateurs'}).click();await page.waitForURL('**/import?succes=1');tests.push({role,page:'import-officiel-interface',result:'PASS'});
  for(const width of [768,390]){await page.setViewportSize({width,height:1000});await page.goto(base+'/tableau-de-bord');await page.getByRole('heading',{name:/Vue d.ensemble/,exact:true}).waitFor();await page.waitForLoadState('networkidle');await page.screenshot({path:`test-results/dashboard-${width}.png`,fullPage:true});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,`Debordement ${width}`);tests.push({role,page:'responsive-'+width,result:'PASS'});}
  await page.setViewportSize({width:1440,height:1000});
  for(const kind of ['formation','effectifs','recrutement']){const response=await context.request.get(base+'/api/export?kind='+kind+'&format=pdf');assert.equal(response.status(),200,kind);const bytes=await response.body();assert.equal(bytes.subarray(0,5).toString(),'%PDF-');fs.writeFileSync(`test-results/${kind}.pdf`,bytes);tests.push({role,page:'pdf-'+kind,result:'PASS'});}
 }
 await context.close();
}
await browser.close();fs.writeFileSync('docs/browser-results.json',JSON.stringify({date:new Date().toISOString(),base,tests},null,2));console.log(`${tests.length} contrôles navigateur réussis.`);
