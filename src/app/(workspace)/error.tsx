'use client';
import {T} from '@/components/i18n';

export default function Error({reset}:{reset:()=>void}){return <section className="panel"><h1><T k={"Chargement interrompu"}/></h1><p><T k={"La connexion aux données n’a pas abouti. Vos informations déjà enregistrées restent conservées."}/></p><button onClick={reset}><T k={"Réessayer"}/></button></section>}
