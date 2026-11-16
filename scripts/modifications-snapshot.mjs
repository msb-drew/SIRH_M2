import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1112-737-0_26.1112.737.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage(),base='http://127.0.0.1:3001',responsive=[];
async function capture(name,path,html=false){
 await page.goto(base+path);await page.locator('main h1').waitFor();
 if(html){
  const links=await page.locator('link[rel=stylesheet]').evaluateAll(nodes=>nodes.map(n=>n.href));let css='';
  for(const href of links)css+=await(await context.request.get(href)).text();
  const content=(await page.content()).replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi,'').replace('</head>','<style>'+css+'</style></head>');
  fs.writeFileSync('test-results/modifications/'+name+'-styled.html',content);
 }
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:1000});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),name+' à '+width);
  if(name==='gta')assert.ok(await page.locator('.planning-table tbody th').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=13));
  await page.screenshot({path:'test-results/modifications/'+name+'-final-'+width+'.png',fullPage:true});responsive.push({name,width,result:'PASS'});
 }
 await page.setViewportSize({width:1440,height:1000});
}
try{
 await capture('connexion','/connexion');
 const u=JSON.parse(fs.readFileSync('private/access.json','utf8')).users.find(x=>x.role==='RH_ADMIN');
 await page.getByLabel('Adresse e-mail professionnelle').fill(u.email);await page.locator('input[name=password]').fill(u.password);await page.getByRole('button',{name:/Se connecter/}).click();await page.waitForURL('**/tableau-de-bord');
 for(const [name,path] of [['accueil','/tableau-de-bord'],['gta','/gta?date=2026-12-14'],['dossier','/collaborateurs/1001']])await capture(name,path,true);
 fs.writeFileSync('docs/modifications-responsive-results.json',JSON.stringify({date:new Date().toISOString(),tests:responsive},null,2));console.log('12 rendus responsive vérifiés, 3 instantanés authentifiés avec styles intégrés.');
}finally{await browser.close()}
