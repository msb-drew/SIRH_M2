export type OrgPerson={id:number;nom:string;prenom:string;service:string;poste:string;manager_id:number|null;has_photo:boolean;can_open:boolean;status?:string;email?:string;phone?:string;contract?:string;hired?:string};
export function orgAncestorIds(people:OrgPerson[],id:number){const by=new Map(people.map(p=>[p.id,p])),seen=new Set<number>(),path:number[]=[];let current=by.get(id);while(current&&!seen.has(current.id)){seen.add(current.id);path.unshift(current.id);current=by.get(current.manager_id??-1);}return path;}
/** A focused tree never introduces a person absent from the authorized directory. */
export function orgTeam(people:OrgPerson[],root:number){const ids=new Set<number>();const children=new Map<number,number[]>();for(const p of people){if(p.manager_id!==null)children.set(p.manager_id,[...(children.get(p.manager_id)||[]),p.id]);}const visit=(id:number)=>{if(ids.has(id))return;ids.add(id);for(const child of children.get(id)||[])visit(child);};visit(root);return people.filter(p=>ids.has(p.id));}
export function orgForest(people:OrgPerson[]){
 const by=new Map(people.map(p=>[p.id,p])),children=new Map<number,number[]>(),roots:number[]=[],cycles=new Set<number>();
 for(const p of people){if(p.manager_id===null||!by.has(p.manager_id)||p.manager_id===p.id){roots.push(p.id);if(p.manager_id===p.id)cycles.add(p.id);}else{const list=children.get(p.manager_id)||[];list.push(p.id);children.set(p.manager_id,list);}}
 const reached=new Set<number>();const visit=(id:number,path=new Set<number>())=>{if(path.has(id)){cycles.add(id);return;}if(reached.has(id))return;reached.add(id);const next=new Set(path);next.add(id);for(const child of children.get(id)||[])visit(child,next);};
 for(const r of roots)visit(r);for(const p of people)if(!reached.has(p.id)){roots.push(p.id);visit(p.id);}
 return {by,children,roots,cycles};
}
export function orgMatches(people:OrgPerson[],query:string,service:string){const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr'),needle=norm(query),by=new Map(people.map(p=>[p.id,p]));
 const matches=new Set(people.filter(p=>(!service||p.service===service)&&(!needle||norm(p.prenom+' '+p.nom+' '+p.poste).includes(needle))).map(p=>p.id)),context=new Set(matches);
 for(const id of matches){let p=by.get(id);const seen=new Set<number>();while(p?.manager_id&&by.has(p.manager_id)&&!seen.has(p.manager_id)){seen.add(p.manager_id);context.add(p.manager_id);p=by.get(p.manager_id);}}
 return {matches,context};
}
/** Memoized subtree sizes. Cycles cannot double count a person or recurse forever. */
export function orgCounts(forest:ReturnType<typeof orgForest>){const counts=new Map<number,number>();if(forest.cycles.size){for(const id of forest.by.keys()){const seen=new Set<number>();const visit=(current:number)=>{if(seen.has(current))return;seen.add(current);for(const child of forest.children.get(current)||[])visit(child)};visit(id);counts.set(id,seen.size)}return counts}const count=(id:number):number=>{if(counts.has(id))return counts.get(id)!;const total=1+(forest.children.get(id)||[]).reduce((n,c)=>n+count(c),0);counts.set(id,total);return total;};for(const id of forest.roots)count(id);return counts;}
