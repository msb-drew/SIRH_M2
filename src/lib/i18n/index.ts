import messages from './messages.json';
export const locales=['fr','en','ar','es','zh-CN'] as const;
export type Locale=typeof locales[number];
export const localeNames:Record<Locale,string>={fr:'Français',en:'English',ar:'العربية',es:'Español','zh-CN':'简体中文'};
export const isLocale=(value:unknown):value is Locale=>typeof value==='string'&&(locales as readonly string[]).includes(value);
export const normalizeLocale=(value:unknown):Locale|undefined=>value==='zh-Hans'?'zh-CN':isLocale(value)?value:undefined;
export type TranslationValues=Record<string,string|number>;
type Message=Partial<Record<Locale,string>>;
const dictionary:Record<string,Message>=messages;
export function translate(key:string,locale:Locale,values:TranslationValues={}){
 const entry=dictionary[key]?.[locale];
 if(!entry&&locale!=='fr'){const generated=generatedMessage(key,locale);if(generated!==null)return generated;}
 const message=entry??key;
 return message.replace(/\{([a-zA-Z0-9_]+)\}/g,(match,name)=>Object.prototype.hasOwnProperty.call(values,name)?String(values[name]):match);
}
export function browserLocale(header:string|null):Locale{
 const preferences=(header||'').split(',').map((entry,index)=>{const [tag,...options]=entry.trim().split(';');const quality=options.find(value=>value.trim().startsWith('q='));const q=quality?Number(quality.trim().slice(2)):1;return {code:tag.toLowerCase(),q,index}}).filter(p=>Number.isFinite(p.q)&&p.q>0&&p.q<=1).sort((a,b)=>b.q-a.q||a.index-b.index);
 for(const {code} of preferences){if(/^zh(?:-|$)/.test(code))return 'zh-CN';const short=code.split('-')[0];if(isLocale(short))return short;}
 return 'fr';
}

/** Translate only known generated templates; personal text is kept verbatim. */
function generatedMessage(key:string,locale:Locale):string|null{
 const uploaded=/^Fichier enregistré et vérifié : (.+)$/.exec(key);if(uploaded)return translate('Fichier enregistré et vérifié : {name}',locale,{name:uploaded[1]});
 const retry=' Vous pouvez réessayer avec ce même brouillon.';if(key.endsWith(retry))return translate(key.slice(0,-retry.length),locale)+translate(retry,locale);
 const line=/^Ligne (\d+) : (.*)$/.exec(key);if(line)return translate('Ligne {line} : {detail}',locale,{line:line[1],detail:translate(line[2].replace(/\.$/,''),locale)});
 const hr=/^Votre demande RH : (.+)$/.exec(key);if(hr)return translate('Votre demande RH : {status}',locale,{status:translate(hr[1],locale)});
 const patterns:[RegExp,string,string[]][]=[
 [/^Colonne obligatoire absente : (.+)$/,'Colonne obligatoire absente : {field}',['field']],
 [/^champ (.+) manquant$/,'champ {field} manquant',['field']],
 [/^nombre invalide : (.+)$/,'nombre invalide : {field}',['field']],
 [/^Matricule (\d+) : manager (\d+) absent du fichier\.$/,'Matricule {id} : manager {manager} absent du fichier.',['id','manager']],
 [/^Matricule (\d+) : le référent ne possède pas un rôle manager\.$/,'Matricule {id} : le référent ne possède pas un rôle manager.',['id']],
 [/^Matricule (\d+) : cycle hiérarchique\.$/,'Matricule {id} : cycle hiérarchique.',['id']],
 [/^Email source partagé (.+) : matricules (.+)\. Comptes distincts via les alias de connexion\.$/,'Email source partagé {email} : matricules {ids}. Comptes distincts via les alias de connexion.',['email','ids']],
 [/^Une nouvelle offre correspond à votre alerte : (.+)$/,'Une nouvelle offre correspond à votre alerte : {title}',['title']],
 [/^(\d+) notification\(s\) RH non lue\(s\)\. L’état de lecture est propre à votre compte\.$/,'{count} notification(s) RH non lue(s). L’état de lecture est propre à votre compte.',['count']]
 ];
 for(const [pattern,template,names] of patterns){const match=pattern.exec(key);if(match)return translate(template,locale,Object.fromEntries(names.map((name,i)=>[name,match[i+1]])));}
 return null;
}
