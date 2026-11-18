import './globals.css';
import './visual-refresh.css';
import './v3.css';
import './finalisation.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:{default:'SIRH M2',template:'%s · SIRH M2'},description:'Espace RH pédagogique — collaborateurs fictifs exclusivement',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><body>{children}</body></html>}
