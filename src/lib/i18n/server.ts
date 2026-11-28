import {cache} from 'react';
import {cookies} from 'next/headers';
import {normalizeLocale} from './index';
import {translate} from './index';
/** Preference only: French remains the default, independently of browser language. */
export const currentLocale=cache(async()=>{const value=(await cookies()).get('noria-locale')?.value;return normalizeLocale(value)||'fr';});
export async function serverTranslate(key:string,values:Record<string,string|number>={}){return translate(key,await currentLocale(),values)}
