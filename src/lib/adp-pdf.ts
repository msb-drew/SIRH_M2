import {adpFonts} from './adp-fonts';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';import type {AdministrativeDocument} from './adp-documents';
const clean=(s:string)=>s.replace(/[\u202f\u00a0]/g,' ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
/** A4 administrative paper, 22mm margins; all paragraphs wrap and paginate. */
export async function administrativePDF(input:AdministrativeDocument){
 const doc=await PDFDocument.create(),{font,bold,choose}=await adpFonts(doc),margin=62,width=595.28,height=841.89,content=width-2*margin;let page=doc.addPage([width,height]),y=height-margin;
 const line=(text:string,size=11,isBold=false,x=margin)=>{page.drawText(clean(text),{x,y,size,font:choose(clean(text),isBold),color:rgb(.08,.1,.13)});y-=size*1.45;};
 function wrap(text:string,size=11,isBold=false,maxWidth=content){const f=choose(clean(text),isBold),lines:string[]=[];for(const para of clean(text).split('\n')){let current='';for(const word of para.split(/\s+/)){let remaining=word;while(f.widthOfTextAtSize(remaining,size)>maxWidth){if(current){lines.push(current);current='';}let cut=1;while(cut<remaining.length&&f.widthOfTextAtSize(remaining.slice(0,cut+1),size)<=maxWidth)cut++;lines.push(remaining.slice(0,cut));remaining=remaining.slice(cut);}if(current&&f.widthOfTextAtSize(current+' '+remaining,size)>maxWidth){lines.push(current);current=remaining;}else current+=(current?' ':'')+remaining;}lines.push(current);}return lines;}
 function ensure(space:number){if(y-space<margin+30){page=doc.addPage([width,height]);y=height-margin;}}
 function right(text:string){for(const l of wrap(text,11,false,content*.6)){ensure(18);line(l,11,false,width-margin-font.widthOfTextAtSize(clean(l),11));}}
 for(const l of wrap(input.company,12,true))line(l,12,true);for(const l of input.employer.flatMap(x=>wrap(x,9,false,content)))line(l,9);y-=18;
 if(input.recipient.length&&input.category==='Courrier administratif'){for(const l of input.recipient.flatMap(x=>wrap(x,10,false,content*.45))){ensure(16);line(l,10,false,margin+content*.55);}y-=20;}
 const letter=input.category==='Courrier administratif';if(letter){right(input.placeDate);y-=18;}else{for(const l of wrap(input.title,16,true)){ensure(26);line(l,16,true,Math.max(margin,(width-bold.widthOfTextAtSize(clean(l),16))/2));}y-=25;}
 for(const p of input.paragraphs){const lines=wrap(p.text,11,!!p.heading);ensure(p.heading?48:25);for(const l of lines){ensure(18);line(l,11,!!p.heading);}y+=p.heading?-4:-14;}
 ensure(125);y-=10;if(!letter){right(input.placeDate);y-=18;}
 if(input.doubleSignature){line('Pour l’Employeur',11,true);const at=y+16;page.drawText('Le Salarié',{x:width/2+20,y:at,size:11,font:bold});line(input.signatory);line(input.signatoryRole,10);line('Signature :',10);page.drawText('Signature :',{x:width/2+20,y:at-47,size:10,font});}else if(input.signatory){right(input.signatory);right(input.signatoryRole);y-=12;right('Signature et cachet de l’entreprise');}
 const pages=doc.getPages();for(const [i,p] of pages.entries())p.drawText(`${i+1} / ${pages.length}`,{x:width-margin-30,y:32,size:9,font,color:rgb(.35,.38,.42)});return doc.save();
}
