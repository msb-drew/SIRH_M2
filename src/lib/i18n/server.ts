import {cache} from 'react';
import {translate} from './index';
/** Interface française, indépendamment de la langue du navigateur (brief Gouvernance IT). */
export const currentLocale=cache(async()=> 'fr' as const);
export async function serverTranslate(key:string,values:Record<string,string|number>={}){return translate(key,await currentLocale(),values)}
