'use server';
import { isReadOnlyPreview } from '@/lib/preview';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
export async function requestPasswordReset(f:FormData) {
 const en=f.get('lang')==='en',email=String(f.get('email')??'').trim(),back='/mot-de-passe-oublie?lang='+(en?'en':'fr');
 if(isReadOnlyPreview())redirect(back+'&erreur='+encodeURIComponent(en?'Read-only preview. No recovery email is sent.':'Prévisualisation en lecture seule : aucun e-mail de réinitialisation n’est envoyé.'));
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)redirect(back+'&erreur='+encodeURIComponent(en?'Invalid email address.':'Adresse e-mail invalide.'));
 if(email.toLowerCase().endsWith('.test'))redirect(back+'&erreur='+encodeURIComponent(en?'This test address cannot receive email. Contact your administrator.':'Cette adresse de test ne reçoit pas d’e-mail. Contactez votre administratrice.'));
 const jar=await cookies();if(jar.get('sirh-reset-cooldown'))redirect(back+'&envoye=1');
 jar.set('sirh-reset-cooldown','1',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:60,path:'/'});
 const origin=(await headers()).get('origin');if(!origin)redirect(back+'&envoye=1');
 const client=await db();await client.auth.resetPasswordForEmail(email,{redirectTo:new URL('/auth/callback',origin).toString()});
 // Same response for unknown accounts and provider errors.
 redirect(back+'&envoye=1');
}
export async function changePassword(f:FormData) {
 if(isReadOnlyPreview())redirect('/nouveau-mot-de-passe?erreur='+encodeURIComponent('Prévisualisation en lecture seule : le mot de passe du compte initial est préservé.'));
 const jar=await cookies(),client=await db(),{data:{user}}=await client.auth.getUser();
 if(!user||jar.get('sirh-recovery')?.value!==user.id)redirect('/mot-de-passe-oublie');
 const password=String(f.get('password')??'');
 if(password.length<12||password.length>128||password!==f.get('confirmation'))redirect('/nouveau-mot-de-passe?erreur='+encodeURIComponent('Les deux mots de passe doivent être identiques et contenir entre 12 et 128 caractères.'));
 const {error}=await client.auth.updateUser({password});if(error)redirect('/nouveau-mot-de-passe?erreur='+encodeURIComponent('Le mot de passe n’a pas pu être modifié. Réessayez avec un nouveau lien.'));
 jar.delete('sirh-recovery');await client.auth.signOut({scope:'local'});redirect('/connexion?succes=1');
}
