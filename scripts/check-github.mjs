import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const result=spawnSync('git',['credential','fill'],{input:'protocol=https\nhost=github.com\n\n',encoding:'utf8',env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},windowsHide:true,timeout:15000});
if(result.status!==0){console.log('Git : aucune authentification GitHub utilisable sans interaction.');process.exit(0)}
const credentials=Object.fromEntries(result.stdout.trim().split('\n').map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1)]}));
if(!credentials.password){console.log('Git : identifiants GitHub indisponibles.');process.exit(0)}
const headers={Authorization:'Bearer '+credentials.password,Accept:'application/vnd.github+json','User-Agent':'SIRH-M2-project-setup'};
const userRes=await fetch('https://api.github.com/user',{headers});if(!userRes.ok){console.log('GitHub : authentification indisponible, HTTP '+userRes.status);process.exit(0)}const user=await userRes.json();
let repoRes=await fetch(`https://api.github.com/repos/${user.login}/SIRH_M2`,{headers});
if(repoRes.status===404)repoRes=await fetch('https://api.github.com/user/repos',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({name:'SIRH_M2',private:true,description:'SIRH pédagogique Master 2 - GTA, EVP, Formation, Recrutement et Administration',auto_init:false})});
if(!repoRes.ok){console.log('GitHub : dépôt non créé, HTTP '+repoRes.status);process.exit(0)}const repo=await repoRes.json();if(!repo.private)throw new Error('Le dépôt doit être privé. Aucune publication effectuée.');
fs.writeFileSync('private/github-repository.json',JSON.stringify({url:repo.html_url,clone_url:repo.clone_url,owner:user.login,id:repo.id}));console.log('Dépôt privé vérifié : '+repo.html_url);
