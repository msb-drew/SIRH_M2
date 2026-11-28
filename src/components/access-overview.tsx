
import {LInput,LNav} from '@/components/i18n';
import Link from 'next/link';
import {T} from './i18n';
import type {Data} from '@/lib/data';
import {identity} from '@/lib/auth';
import {actifEnabled} from '@/lib/actif';
import {readPages} from '@/lib/read-pages';
import {nameOf} from '@/lib/types';
import {Panel,Table,Metrics} from './screens';
export async function AccessOverview({d,p={}}:{d:Data;p?:Record<string,string>}){
 if(!d.rh)return null;
 const {client}=await identity(),accounts=await readPages((from,to)=>client.from('accounts').select('user_id,employee_id').order('user_id').range(from,to));
 const connected=new Set(accounts.map(a=>a.employee_id)),needle=(p.q||'').trim().toLocaleLowerCase('fr'),rows=d.employees.filter(e=>!needle||[nameOf(e),e.id,e.login_email].join(' ').toLocaleLowerCase('fr').includes(needle));
 const pages=Math.max(1,Math.ceil(rows.length/30)),page=Math.min(pages,Math.max(1,Math.trunc(Number(p.page)||1)));
 return <><Metrics items={[[ 'Collaborateurs',String(d.employees.length),'Dossiers existants'],['Comptes rattachés',String(connected.size),'Accès individuels'],['À préparer',String(d.employees.filter(e=>!connected.has(e.id)).length),'Aucune création automatique']]}/><Panel title="Préparer les accès en toute sécurité">{actifEnabled()?<><p><T k="Ouvrez la fiche d’un dossier manuel sans compte, vérifiez son identité, son adresse de test et son profil, puis créez son invitation individuelle."/></p><p><T k="Remettez le fichier privé uniquement à la personne concernée. Elle choisit son mot de passe ; les RH ne le voient pas. Les dossiers importés conservent leurs accès existants."/></p></>:<p><T k="La préparation des accès importés est réservée à l’administratrice du projet. Chaque salarié choisit son mot de passe via une invitation personnelle."/></p>}</Panel><Panel title="État des accès des collaborateurs"><form className="hr-filters"><label><T k="Rechercher"/><LInput name="q" defaultValue={p.q} placeholder="Nom, matricule ou adresse de connexion…"/></label><button><T k="Filtrer"/></button><Link href="/acces"><T k="Réinitialiser"/></Link></form><p>{rows.length} <T k="dossier(s) dans votre périmètre"/></p><Table headers={['Matricule','Collaborateur','Rôle','Manager','Adresse de connexion actuelle','Compte rattaché','Dossier']} rows={rows.slice((page-1)*30,page*30).map(e=>[e.id,nameOf(e),e.role,e.manager_id?d.managerNames.get(e.id)||nameOf(d.by.get(e.manager_id)):<T k="Relais RH"/>,e.login_email,<T key={e.id} k={connected.has(e.id)?'Oui':'À préparer'}/>,<Link key={e.id} href={'/collaborateurs/'+e.id}><T k="Ouvrir le dossier →"/></Link>])}/><LNav className="hr-pagination" aria-label="Pagination des accès">{page>1&&<Link href={'?'+new URLSearchParams({...p,page:String(page-1)})}><T k="← Précédent"/></Link>}<span><T k="Page"/> {page} / {pages}</span>{page<pages&&<Link href={'?'+new URLSearchParams({...p,page:String(page+1)})}><T k="Suivant →"/></Link>}</LNav></Panel></>;
}
