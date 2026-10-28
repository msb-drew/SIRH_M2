import Link from 'next/link';
export default function NotFound(){return <main className="panel"><h1>Page indisponible</h1><p>Cette page n’existe pas ou vous n’avez pas les droits pour la consulter.</p><Link href="/tableau-de-bord">Retour à mon espace</Link></main>}
