'use client';
import {T} from '@/components/i18n';

export default function Error({error,retry}:{error:unknown;retry:()=>void}){
 const digest=error instanceof Error&&'digest' in error&&typeof error.digest==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(error.digest)?error.digest:null;
 return <section className="panel" role="alert"><h1><T k={"Chargement interrompu"}/></h1><p><T k={"La connexion aux données n’a pas abouti. Vos informations déjà enregistrées restent conservées."}/></p>{digest&&<p><T k={"Référence de l’erreur :"}/> <code>{digest}</code></p>}<div className="row-action"><button onClick={retry}><T k={"Réessayer"}/></button><button onClick={()=>window.location.reload()}><T k={"Recharger la page"}/></button></div></section>;
}
