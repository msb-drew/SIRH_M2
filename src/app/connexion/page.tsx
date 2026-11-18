
import {LInput} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {actifEnabled,productName} from '@/lib/actif';import {NoriaLogin} from '@/components/noria-login';
import { CalendarDays, FolderClosed, GraduationCap, Users } from 'lucide-react';
import {BrandMark} from '@/components/visual-system';
import { login } from '@/app/actions';
import { PasswordField } from '@/components/password-field';
import { SubmitButton } from '@/components/submit-button';
export default async function Login({searchParams}:{searchParams:Promise<Record<string,string>>}) {
 const p=await searchParams;if(actifEnabled())return <NoriaLogin p={p}/>;const en=p.lang==='en';return <main className="login-page refreshed-login art-login final-login" lang={en?'en':'fr'}>
  <header className="login-header"><Link href="/connexion" className="brand"><BrandMark/><span>{productName()}</span></Link><span>{en?<T k={"Simplify people management"}/>:<T k={"Simplifier la gestion des ressources humaines"}/>}</span><nav aria-label={en?'Help and language':'Aide et langue'}><Link href={'/aide?lang='+(en?'en':'fr')}>{en?<T k={"Help"}/>:<T k={"Aide"}/>}</Link><Link href={'/connexion?lang='+(en?'fr':'en')} hrefLang={en?'fr':'en'}>{en?<T k={"Français"}/>:<T k={"English"}/>}</Link></nav></header>
  <section className="login-intro"><div><h2>{en?<><T k={"People at the heart"}/><br/><T k={"of your organisation."}/></>:<><T k={"Un SIRH au service"}/><br/><T k={"de vos équipes."}/></>}</h2><p>{en?<T k={"One secure workspace to manage your people, their time and their careers."}/>:<T k={"Un espace sécurisé pour accompagner les personnes, organiser les temps et développer les parcours."}/>}</p><ul className="login-features"><li><CalendarDays size={21}/>{en?<T k={"Manage time off"}/>:<T k={"Gérer vos temps"}/>}</li><li><GraduationCap size={21}/>{en?<T k={"Access training"}/>:<T k={"Accéder aux formations"}/>}</li><li><FolderClosed size={21}/>{en?<T k={"Find your documents"}/>:<T k={"Retrouver vos documents"}/>}</li></ul></div><p className="login-caption">{en?<T k={"Your people. Your workspace."}/>:<T k={"Vos équipes. Votre espace RH."}/>}</p></section>
  <section className="login-card"><div className="login-inner"><h1>{en?<T k={"Sign in"}/>:<T k={"Connexion"}/>}</h1><p className="muted">{en?<T k={"Access your secure personal workspace."}/>:<T k={"Accédez à votre espace personnel sécurisé."}/>}</p>{p.erreur&&<p role="alert" className="notice error">{p.erreur}</p>}{p.succes&&<p className="notice success" role="status">{en?<T k={"Password updated. You can sign in."}/>:<T k={"Mot de passe mis à jour. Vous pouvez vous connecter."}/>}</p>}
   <form action={login} className="stack"><input type="hidden" name="lang" value={en?'en':'fr'}/><label>{en?<T k={"Professional email"}/>:<T k={"Adresse e-mail professionnelle"}/>}<LInput name="email" type="text" autoComplete="username" required placeholder="prenom.nom@entreprise.fr" maxLength={254}/></label><PasswordField english={en}/><div className="login-options"><label className="checkbox"><input name="remember" type="checkbox" value="yes"/>{en?<T k={"Remember me"}/>:<T k={"Se souvenir de moi"}/>}</label><Link href={'/mot-de-passe-oublie?lang='+(en?'en':'fr')}>{en?<T k={"Forgot password?"}/>:<T k={"Mot de passe oublié ?"}/>}</Link></div><SubmitButton>{en?<T k={"Sign in"}/>:<T k={"Se connecter"}/>} →</SubmitButton></form><p className="help">{en?<T k={"Your account is provided by HR. The Marie Suzanne login remains available for the existing RH account."}/>:<T k={"Votre compte est préparé par les RH. L’identifiant Marie Suzanne reste disponible pour le compte RH existant."}/>}</p>
  </div></section></main>;
}
