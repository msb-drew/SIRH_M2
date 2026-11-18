
import {T} from '@/components/i18n';
import {redirect} from 'next/navigation';import {db} from '@/lib/supabase';import {v3Enabled} from '@/lib/v3';import {selectProfile} from '@/app/profile-actions';import {BrandMark} from '@/components/visual-system';
import {actifEnabled,productName} from '@/lib/actif';
import {Users,ShieldCheck,UserRound,ArrowRight} from 'lucide-react';
export default async function ChooseProfile({searchParams}:{searchParams:Promise<Record<string,string>>}){
 if(!v3Enabled())redirect('/tableau-de-bord');const client=await db(),{data:{user}}=await client.auth.getUser();if(!user)redirect('/connexion');
 const {data:roles,error}=await client.rpc('available_profiles');if(error)throw new Error('Lecture des profils impossible');if(!roles?.length)redirect('/connexion?erreur=Compte%20sans%20profil%20autorisé');
 if(roles.length===1)redirect('/tableau-de-bord');const p=await searchParams;
 const labels:Record<string,[string,string]>={RH_ADMIN:['Espace RH_ADMIN','Administrer l’entreprise pédagogique et piloter les processus RH.'],MANAGER:['Espace Manager','Accompagner votre équipe et traiter ses demandes.'],COLLABORATEUR:['Mon espace personnel','Consulter vos informations, soldes et demandes.']};
 if(actifEnabled()){
  const profiles=[{role:'RH_ADMIN',title:'Administrateur RH',description:'Une vision globale de l’entreprise : collaborateurs, absences, formations et demandes RH.',Icon:ShieldCheck},{role:'MANAGER',title:'Manager',description:'Votre équipe, ses demandes, ses formations et les démarches qui relèvent de votre responsabilité.',Icon:Users},{role:'COLLABORATEUR',title:'Collaborateur',description:'Votre dossier, vos congés, vos documents et votre parcours professionnel.',Icon:UserRound}];
  return <main className="noria-profile-page"><div className="brand"><BrandMark/>{productName()}</div><h1><T k={"Bienvenue sur votre espace RH. Quel profil souhaitez-vous utiliser ?"}/></h1><p><T k={"Un seul compte, des espaces adaptés à vos responsabilités."}/></p>{p.erreur&&<p className="notice error" role="alert">{p.erreur}</p>}<div className="noria-profile-grid">{profiles.filter(p=>roles.includes(p.role)).map(({role,title,description,Icon})=><form action={selectProfile} key={role}><input type="hidden" name="role" value={role}/><button type="submit"><Icon size={30}/><strong><T k={title}/></strong><span><T k={description}/></span><small><T k={"Ouvrir mon espace"}/> <ArrowRight size={16}/></small></button></form>)}</div><p className="muted"><T k={"Seuls les profils attribués à votre compte sont disponibles. Vous pourrez changer de profil depuis l’en-tête."}/></p></main>;
 }
 return <main className="public-form v3-profile-choice"><BrandMark/><h1><T k={"Choisissez votre espace"}/></h1><p><T k={"Votre identité est vérifiée. Seuls les profils qui vous sont attribués sont proposés."}/></p>{p.erreur&&<p role="alert">{p.erreur}</p>}<div className="stack">{roles.map((role:string)=><form action={selectProfile} key={role}><input type="hidden" name="role" value={role}/><button className="v3-profile-button"><strong>{labels[role]?.[0]}</strong><span>{labels[role]?.[1]}</span></button></form>)}</div></main>;
}
