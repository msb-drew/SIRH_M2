export function canonicalSection(section:string,p:Record<string,string>):string|null{
 const q={...p};let path:string|undefined;
 if(section==='gta'){const map:Record<string,string>={planning:'planning',demandes:'validations',nouvelle:'nouvelle-demande',compteurs:'compteurs',historique:'historique',statistiques:'statistiques',paie:'../evp/planning'};path=p.absence?'/gta/demandes/'+encodeURIComponent(p.absence):p.vue==='paie'?'/evp/planning':'/gta/'+(map[p.vue]||'planning');delete q.absence;}
 if(section==='formation')path='/formation/'+({gestion:'sessions',habilitations:'habilitations',bilan:'bilan',catalogue:'catalogue'}[p.vue]||'catalogue');
 if(section==='recrutement'){const map:Record<string,string>={pipeline:'offres',ouvertures:'ouvertures',entretiens:'entretiens',messages:'messages',vivier:'vivier'};path=p.candidate?'/recrutement/candidatures/'+encodeURIComponent(p.candidate):'/recrutement/'+(map[p.vue]||'offres');delete q.candidate;}
 if(section==='administration')path='/administration/documents';
 if(section==='evp')path='/evp/consultation';
 if(section==='collaborateurs'&&p.vue==='organigramme')path='/collaborateurs/organigramme';
 if(!path)return null;delete q.vue;delete q.dedicated;const params=new URLSearchParams(q).toString();return path+(params?'?'+params:'');
}
