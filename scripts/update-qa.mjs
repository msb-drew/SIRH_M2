import fs from 'node:fs';
let s=fs.readFileSync('src/lib/pdf.ts','utf8');s=s.replaceAll('✓','\\u2713');fs.writeFileSync('src/lib/pdf.ts',s);
s=fs.readFileSync('scripts/ui-test.mjs','utf8');
s=s.replace("if(role==='RH_ADMIN'&&section==='tableau-de-bord')await page.screenshot({path:'test-results/dashboard-desktop.png',fullPage:true});",`if(role==='RH_ADMIN'&&section==='tableau-de-bord'){
 await page.screenshot({path:'test-results/dashboard-desktop.png',fullPage:true});
 const snapshot=(await page.content()).replace(/<script[\\s\\S]*?<\\/script>/gi,'').replaceAll('href="/_next/','href="http://127.0.0.1:3000/_next/');
 fs.writeFileSync('test-results/dashboard.html',snapshot);
}`);
fs.writeFileSync('scripts/ui-test.mjs',s);
