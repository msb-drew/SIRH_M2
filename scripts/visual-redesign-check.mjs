import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {probe,layout,app} from 'file:///C:/Users/marie/.codex/skills/taste-skill/scripts/lib/probe.mjs';
import {judge,judgeLayout,judgeApp,APP_SKIP} from 'file:///C:/Users/marie/.codex/skills/taste-skill/scripts/lib/rules.mjs';
const require=createRequire('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1112-737-0_26.1112.737.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/package.json');const {chromium}=require('playwright');const browser=await chromium.launch({channel:'msedge',headless:true});const base='http://127.0.0.1:3001',tests=[],findings=[],errors=[];fs.mkdirSync('test-results/visual-redesign',{recursive:true});
const views=[['connexion','/connexion'],['accueil','/tableau-de-bord'],['collaborateurs','/collaborateurs'],['fiche','/collaborateurs/1001'],['gta','/gta?date=2026-12-14&service=RH']];
try{
 const c=await browser.newContext({viewport:{width:1440,height:1000},locale:'fr-FR'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 for(const asset of ['/images/office-login.png','/images/workspace-waves.svg'])assert.equal((await c.request.get(base+asset)).status(),200);
 for(const [name,url] of views){
  if(name==='accueil'){await p.goto(base+'/connexion');const u=JSON.parse(fs.readFileSync('private/access.json','utf8')).users.find(x=>x.role==='RH_ADMIN');await p.getByLabel('Adresse e-mail professionnelle').fill(u.email);await p.locator('input[name=password]').fill(u.password);await p.getByRole('button',{name:/Se connecter/}).click();await p.waitForURL('**/tableau-de-bord');}
  await p.goto(base+url);await p.locator('main h1').waitFor();
  for(const width of [1440,1024,768,390]){
   await p.setViewportSize({width,height:1000});await p.evaluate(()=>document.fonts.ready);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),name+' déborde à '+width);
   if(name!=='connexion'&&width<=1100){const button=p.getByRole('button',{name:'Menu',exact:true});assert.ok(await button.isVisible());await button.click();assert.equal(await button.getAttribute('aria-expanded'),'true');await p.locator('#workspace-navigation a').first().waitFor();await button.click();assert.equal(await button.getAttribute('aria-expanded'),'false');}
   if(name==='connexion')assert.ok(await p.locator('.login-intro').evaluate(el=>getComputedStyle(el).backgroundImage.includes('office-login.png')));
   if(name==='accueil'&&width===1440)assert.equal(await p.locator('.home-overview-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),3);
   if(name==='fiche')assert.equal(await p.locator('.dossier-tabs a').count(),6);
   const m=await p.evaluate(probe),L=await p.evaluate(layout),A=await p.evaluate(app);let list=[...judge(m,{width}),...judgeLayout(L,{width})].filter(x=>!APP_SKIP.has(x.id)&&x.id!=='no-title'&&x.id!=='small-title');list.push(...judgeApp(A,m,{width}));findings.push(...list.map(x=>({...x,name,width})));
   await p.screenshot({path:`test-results/visual-redesign/final-${name}-${width}.png`,fullPage:false});await p.screenshot({path:`test-results/visual-redesign/final-${name}-${width}-full.png`,fullPage:true});tests.push({name,width,result:'PASS'});
  }
  await p.setViewportSize({width:1440,height:1000});
 }
 assert.deepEqual(errors,[]);console.log('20 vues contrôlées, menu tablette/mobile fonctionnel, ressources chargées, aucune erreur JavaScript.');
}finally{await browser.close();fs.writeFileSync('docs/visual-redesign-render-results.json',JSON.stringify({date:new Date().toISOString(),base,readOnly:true,tests,errors,findings},null,2));}
for(const f of findings)console.log(f.name+' '+f.width+' '+f.level+' '+f.id+': '+f.message);
