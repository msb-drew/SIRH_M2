import {redirect} from 'next/navigation';import {requireActif} from '@/lib/actif-data';
export default function Page(){requireActif();redirect('/entretiens/mes-entretiens');}
