import './globals.css';
import './visual-refresh.css';
import './v3.css';
import './finalisation.css';
import './actif.css';
import './actif-modules.css';
import {actifEnabled,productName} from '@/lib/actif';
import type { Metadata } from 'next';
export const metadata:Metadata={title:{default:productName(),template:'%s · '+productName()},description:'Espace RH pédagogique — collaborateurs fictifs exclusivement',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr" className={actifEnabled()?'actif':undefined}><body>{children}</body></html>}
