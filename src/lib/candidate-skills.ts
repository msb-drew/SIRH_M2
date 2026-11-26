import reference from '@/data/recruitment-skills.json';
export const normalizeSkill=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
export function skillList(value:string|string[]){const seen=new Set<string>();return (Array.isArray(value)?value:value.split(/[|;\n]+/)).map(x=>x.trim().replace(/^[•·*–—-]\s+/,'' )).filter(x=>{const key=normalizeSkill(x);if(!key||seen.has(key))return false;seen.add(key);return true})}
export const skillSynonyms=[
 ['SIRH',"Système d’information des ressources humaines","Système d'information RH"],
 ['Gestion de la paie','Administration de la paie'],
 ['Excel','Microsoft Excel','MS Excel'],
 ['Gestion prévisionnelle des emplois et des compétences','GPEC'],
 ['Gestion des emplois et des parcours professionnels','GEPP'],
 ['Gestion des temps et des activités','GTA'],
 ['Power BI','Microsoft Power BI'],
 ['Tableaux de bord RH','Reporting RH'],
];
export function compareCandidateSkills(title:string,wishes:string,declared:string){
 const csv=skillList(reference.roles.filter(r=>normalizeSkill(r.title)===normalizeSkill(title)).flatMap(r=>r.skills)),offer=skillList(wishes),targets=skillList([...csv,...offer]),skills=skillList(declared);
 const exact=targets.filter(t=>skills.some(s=>normalizeSkill(s)===normalizeSkill(t)));
 const suggested=targets.filter(t=>!exact.includes(t)).flatMap(target=>{
  const group=skillSynonyms.find(g=>g.some(s=>normalizeSkill(s)===normalizeSkill(target)));if(!group)return [];
  const found=skills.find(s=>group.some(x=>normalizeSkill(x)===normalizeSkill(s)));
  return found?[{target,found,reason:`Équivalence explicite du référentiel : ${group.join(' / ')}. À vérifier en entretien.`}]:[];
 });
 const missing=targets.filter(t=>!exact.includes(t)&&!suggested.some(s=>s.target===t));
 return {csv,offer,targets,skills,exact,suggested,missing,hasCSV:csv.length>0,source:reference.source,sha256:reference.sha256,questions:missing.map(skill=>`Pouvez-vous décrire une situation professionnelle dans laquelle vous avez utilisé « ${skill} », et préciser votre contribution ?`)};
}
export type CVExtraction={skills:string;experience:string;degrees:string;certifications:string;tools:string};
/** Extracts only literal lines under explicit professional headings. No inferred qualifications. */
export function extractProfessionalCV(text:string):CVExtraction{
 const result:CVExtraction={skills:'',experience:'',degrees:'',certifications:'',tools:''};let section:keyof CVExtraction|null=null;
 const headings:[keyof CVExtraction,RegExp][]=[['skills',/^(competences(?: techniques| professionnelles)?|savoir faire|skills)\s*:?$/],['experience',/^(experiences?(?: professionnelles?)?|parcours professionnel|employment|work experience)\s*:?$/],['degrees',/^(formations?|diplomes?(?: et qualifications)?|education|qualifications)\s*:?$/],['certifications',/^(certifications?|habilitations?)\s*:?$/],['tools',/^(outils(?: et logiciels)?|logiciels(?: maitrises)?|tools)\s*:?$/]];
 for(const raw of text.split(/\r?\n/)){const line=raw.trim();if(!line)continue;const normalized=normalizeSkill(line),colon=line.indexOf(':'),heading=headings.find(([,rule])=>rule.test(normalizeSkill(colon>=0?line.slice(0,colon):line)));if(heading){section=heading[0];if(colon>=0&&line.slice(colon+1).trim())result[section]+=(result[section]?'\n':'')+line.slice(colon+1).trim();continue}
  if(/^(langues?|loisirs|centres d interet|coordonnees|profil|references?|informations personnelles)\s*:?$/.test(normalized)){section=null;continue}
  if(section)result[section]+=(result[section]?'\n':'')+line;
 }
 return result;
}
