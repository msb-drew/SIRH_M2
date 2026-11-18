/** Host is the browser-visible destination; Next may canonicalize a local URL to localhost. */
export function isSameRequestOrigin(origin:string|null,host:string|null,requestURL:string){
 if(!origin||!host)return false;
 try{
  const supplied=new URL(origin),request=new URL(requestURL);
  return supplied.origin===origin&&['http:','https:'].includes(supplied.protocol)&&supplied.protocol===request.protocol&&supplied.host.toLowerCase()===host.toLowerCase();
 }catch{return false;}
}
