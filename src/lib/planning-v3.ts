export function closingInstant(day:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day)))throw new Error('Date invalide');
 const [year,month]=day.split('-').map(Number);const localMidnight=Date.UTC(year,month,6);
 const offset=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',hourCycle:'h23'}).format(new Date(localMidnight)));
 return new Date(localMidnight-offset*3600000);
}
export function isPlanningClosed(day:string,now:Date=new Date()){return +now>=+closingInstant(day);}
