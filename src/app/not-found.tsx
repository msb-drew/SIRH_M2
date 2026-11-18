
import {T} from '@/components/i18n';
import Link from 'next/link';
export default function NotFound(){return <main className="panel"><h1><T k={"Page indisponible"}/></h1><p><T k={"Cette page n’existe pas ou vous n’avez pas les droits pour la consulter."}/></p><Link href="/tableau-de-bord"><T k={"Retour à mon espace"}/></Link></main>}
