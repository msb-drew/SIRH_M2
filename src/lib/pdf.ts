import { PDFDocument,StandardFonts,rgb } from 'pdf-lib';
import {productName} from './actif';
export async function reportPDF(title:string,subtitle:string,lines:string[]){
 const doc=await PDFDocument.create();const font=await doc.embedFont(StandardFonts.Helvetica);const bold=await doc.embedFont(StandardFonts.HelveticaBold);
 let page=doc.addPage([595.28,841.89]);let y=746;let n=1;
 const clean=(s:string)=>s.replace(/œ/g,'oe').replace(/Œ/g,'OE').replace(/æ/g,'ae').replace(/Æ/g,'AE').replace(/[\u2011\u2013\u2014]/g,'-').replace(/→/g,'>').replace(/\u2713/g,'[x]').replace(/○/g,'[ ]').replace(/[\u202f\u00a0]/g,' ').replace(/[^\u0000-\u00ff\u20ac\u2019\u2018\u201c\u201d\u2022]/g,'?');
 function header(){page.drawText(productName()+'  /  ENTREPRISE PEDAGOGIQUE',{x:42,y:800,size:9,font:bold,color:rgb(.18,.35,.61)});page.drawText(clean(title),{x:42,y:770,size:20,font:bold,color:rgb(.09,.15,.24)});page.drawText(clean(subtitle),{x:42,y:749,size:9,font,color:rgb(.35,.4,.47)});page.drawLine({start:{x:42,y:732},end:{x:553,y:732},thickness:1,color:rgb(.85,.88,.92)});y=708;}
 function footer(){page.drawText('Document de demonstration - donnees fictives exclusivement',{x:42,y:32,size:8,font,color:rgb(.4,.45,.5)});page.drawText(String(n),{x:540,y:32,size:8,font});}
 header();for(const original of lines){const section=/^[A-ZÉÈÀÛ0-9’+\s-]{3,60}$/.test(original)&&/[A-ZÉÈÀÛ]/.test(original);if(section&&y<125){footer();page=doc.addPage([595.28,841.89]);n++;header()}const chunks=clean(original).split('\n');for(const chunk of chunks){let line='';for(const word of chunk.split(' ')){let pending=word;while(font.widthOfTextAtSize(pending,10)>500){const fragment=pending.slice(0,70);pending=pending.slice(70);if(y<70){footer();page=doc.addPage([595.28,841.89]);n++;header()}page.drawText(fragment,{x:42,y,size:10,font});y-=16;}
 if(font.widthOfTextAtSize(line+' '+pending,10)>500){if(y<70){footer();page=doc.addPage([595.28,841.89]);n++;header()}page.drawText(line.trim(),{x:42,y,size:10,font});y-=16;line=pending;}else line+=(line?' ':'')+pending;}
 if(y<70){footer();page=doc.addPage([595.28,841.89]);n++;header()}page.drawText(line,{x:42,y,size:10,font});y-=18;}y-=5;}footer();return doc.save();
}
