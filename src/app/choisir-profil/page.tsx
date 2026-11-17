import {redirect} from 'next/navigation';import {db} from '@/lib/supabase';import {v3Enabled} from '@/lib/v3';import {selectProfile} from '@/app/profile-actions';import {BrandMark} from '@/components/visual-system';
export default async function ChooseProfile({searchParams}:{searchParams:Promise<Record<string,string>>}){
 if(!v3Enabled())redirect('/tableau-de-bord');const client=await db(),{data:{user}}=await client.auth.getUser();if(!user)redirect('/connexion');
 const {data:roles,error}=await client.rpc('available_profiles');if(error)throw new Error('Lecture des profils impossible');if(!roles?.length)redirect('/connexion?erreur=Compte%20sans%20profil%20autorisé');
 if(roles.length===1)redirect('/tableau-de-bord');const p=await searchParams;
 const labels:Record<string,[string,string]>={RH_ADMIN:['Espace RH_ADMIN','Administrer l’entreprise pédagogique et piloter les processus RH.'],MANAGER:['Espace Manager','Accompagner votre équipe et traiter ses demandes.'],COLLABORATEUR:['Mon espace personnel','Consulter vos informations, soldes et demandes.']};
 return <main className="public-form v3-profile-choice"><BrandMark/><h1>Choisissez votre espace</h1><p>Votre identité est vérifiée. Seuls les profils qui vous sont attribués sont proposés.</p>{p.erreur&&<p role="alert">{p.erreur}</p>}<div className="stack">{roles.map((role:string)=><form action={selectProfile} key={role}><input type="hidden" name="role" value={role}/><button className="v3-profile-button"><strong>{labels[role]?.[0]}</strong><span>{labels[role]?.[1]}</span></button></form>)}</div></main>;
}
