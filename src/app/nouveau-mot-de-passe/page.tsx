
import {T} from '@/components/i18n';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { db } from '@/lib/supabase';
import { changePassword } from '@/app/auth-actions';
import { PasswordField } from '@/components/password-field';
import { SubmitButton } from '@/components/submit-button';
export default async function NewPassword({searchParams}:{searchParams:Promise<Record<string,string>>}) {const p=await searchParams,client=await db(),{data:{user}}=await client.auth.getUser();const grant=(await cookies()).get('sirh-recovery')?.value;return <main className="public-form"><Link href="/connexion"><T k={"← Connexion"}/></Link><h1><T k={"Nouveau mot de passe"}/></h1>{user&&grant===user.id?<><p><T k={"Choisissez un mot de passe d’au moins 12 caractères."}/></p>{p.erreur&&<p role="alert" className="notice error">{p.erreur}</p>}<form action={changePassword} className="stack"><PasswordField fresh/><PasswordField fresh confirm/><SubmitButton><T k={"Enregistrer le mot de passe"}/></SubmitButton></form></>:<p className="notice"><T k={"Le lien est absent ou expiré."}/> <Link href="/mot-de-passe-oublie"><T k={"Demander un nouveau lien"}/></Link>.</p>}</main>}
