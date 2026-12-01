/** Best-effort per-instance quotas, never a cache of HR data. Provider quotas remain authoritative. */
export function createAssistantBudget(){
 const callers=new Map<string,number[]>();let global:number[]=[];
 return (caller:string,now=Date.now())=>{
  global=global.filter(t=>now-t<86400000);
  for(const [key,times] of callers){const active=times.filter(t=>now-t<60000);if(active.length)callers.set(key,active);else callers.delete(key)}
  const recent=callers.get(caller)||[];
  if(recent.length>=3||global.filter(t=>now-t<60000).length>=6||global.length>=120||!callers.has(caller)&&callers.size>=512)return false;
  callers.set(caller,[...recent,now]);global.push(now);return true;
 };
}
export const allowAssistantInference=createAssistantBudget();
