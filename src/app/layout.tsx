import './globals.css';
import './visual-refresh.css';
import './v3.css';
import './finalisation.css';
import './actif.css';
import './actif-modules.css';
import './support.css';
import './melina.css';
import './melina-additions.css';
import './melina-visual.css';
import './gouvernance.css';
import './adp.css';
import './training.css';
import {actifEnabled,productName} from '@/lib/actif';
import type { Metadata } from 'next';
import {currentLocale} from '@/lib/i18n/server';
import {LanguageProvider} from '@/components/i18n';
export const metadata:Metadata={title:{default:productName(),template:'%s · '+productName()},description:'Espace RH pédagogique — collaborateurs fictifs exclusivement',robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}){const locale=await currentLocale();return <html lang={locale} dir="ltr" className={actifEnabled()?'actif melina':undefined}><body><LanguageProvider locale={locale}>{children}</LanguageProvider></body></html>}
