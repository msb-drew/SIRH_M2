const iso=(d:Date)=>d.toISOString().slice(0,10);
export function holidays(year:number){
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
 const easter=new Date(Date.UTC(year,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1));
 const day=(n:number)=>{const x=new Date(easter);x.setUTCDate(x.getUTCDate()+n);return iso(x)};
 return new Set([`${year}-01-01`,`${year}-05-01`,`${year}-05-08`,`${year}-07-14`,`${year}-08-15`,`${year}-11-01`,`${year}-11-11`,`${year}-12-25`,day(1),day(39),day(50)]);
}
export function workingDays(start:string,end:string,sh='AM',eh='PM',schedule=[1,2,3,4,5]){
 const s=new Date(start+'T00:00:00Z'),e=new Date(end+'T00:00:00Z');
 if(!Number.isFinite(+s)||!Number.isFinite(+e)||e<s||(+e-+s)/86400000>730||!['AM','PM'].includes(sh)||!['AM','PM'].includes(eh)||(start===end&&sh==='PM'&&eh==='AM'))throw new Error('Période invalide');
 let n=0;for(let d=new Date(s);d<=e;d.setUTCDate(d.getUTCDate()+1)){
  if(schedule.includes(d.getUTCDay()||7)&&!holidays(d.getUTCFullYear()).has(iso(d))){n++;if(iso(d)===start&&sh==='PM')n-=.5;if(iso(d)===end&&eh==='AM')n-=.5;}
 }return n;
}
export function absenceDaysInRange(a:{start_date:string;end_date:string;start_half:string;end_half:string;schedule_plan?:number[]},from:string,to:string){
 const s=a.start_date>from?a.start_date:from,e=a.end_date<to?a.end_date:to;
 if(e<s)return 0;
 return workingDays(s,e,s===a.start_date?a.start_half:'AM',e===a.end_date?a.end_half:'PM',a.schedule_plan??[1,2,3,4,5]);
}
export function weekBounds(date:string){const d=new Date(date+'T12:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()||7)-1));const start=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+6);return {start,end:d.toISOString().slice(0,10)}}
export function wholeYears(from:string,to:string){return Number(to.slice(0,4))-Number(from.slice(0,4))-(to.slice(5)<from.slice(5)?1:0)}
