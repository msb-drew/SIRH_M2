'use client';
export default function Error({reset}:{reset:()=>void}){return <section className="panel"><h1>Chargement interrompu</h1><p>La connexion aux données n’a pas abouti. Vos informations déjà enregistrées restent conservées.</p><button onClick={reset}>Réessayer</button></section>}
