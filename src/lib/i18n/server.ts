import {cache} from 'react';
import {cookies,headers} from 'next/headers';
import {actifEnabled} from '../actif';
import {isLocale,browserLocale,translate} from './index';
export const currentLocale=cache(async()=>{
 if(!actifEnabled())return 'fr' as const;
 const jar=await cookies(),saved=jar.get('noria-locale')?.value;
 return isLocale(saved)?saved:browserLocale((await headers()).get('accept-language'));
});
export async function serverTranslate(key:string,values:Record<string,string|number>={}){return translate(key,await currentLocale(),values)}
