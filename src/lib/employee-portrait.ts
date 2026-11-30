/** Stable slots for the verified pedagogical population; no name or gender inference. */
export function employeePortrait(id:number):string|null{
 if(!Number.isSafeInteger(id))return null;
 const slot=id>=1001&&id<=1100?id-1001:id>=2001&&id<=2900?100+id-2001:id>=99001&&id<=99004?1000+id-99001:id===99901?1004:null;
 return slot===null?null:'/avatars/people/noria-'+String(slot).padStart(4,'0')+'.webp';
}
