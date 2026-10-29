const base=process.argv[2]||'http://127.0.0.1:3000';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire('C:/Users/marie/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});const context=await browser.newContext({viewport:{width:1440,height:1000}});const page=await context.newPage();const u=JSON.parse(fs.readFileSync('private/access.json','utf8')).users[0];
await page.goto(base+'/connexion');await page.getByLabel(/Identifiant|Adresse de connexion/i).fill(u.email);await page.getByLabel('Mot de passe',{exact:true}).fill(u.password);await page.getByRole('button',{name:'Se connecter'}).click();await page.waitForURL('**/tableau-de-bord');await page.waitForLoadState('networkidle');await page.locator('.bars').waitFor();
const links=await page.locator('link[rel="stylesheet"]').evaluateAll(nodes=>nodes.map(n=>n.href));let css='';for(const href of links){const r=await context.request.get(href);if(!r.ok())throw new Error('CSS indisponible');css+=await r.text();}
const html=(await page.content()).replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi,'').replace('</head>','<style>'+css+'</style></head>');
fs.writeFileSync('test-results/dashboard-styled.html',html);console.log('Instantané authentifié avec CSS intégré, sans scripts ni mots de passe.');await browser.close();
