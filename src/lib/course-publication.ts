import {z} from 'zod';
/** Absent input keeps compatibility with the database before the optional migration. */
export function coursePublication(form:FormData):{}|{published_on:string|null}{
 if(!form.has('published_on'))return {};
 const value=String(form.get('published_on')??'').trim();
 if(value&&!z.iso.date().safeParse(value).success)throw Error('Date de publication invalide. Utilisez une date réelle.');
 return {published_on:value||null};
}
