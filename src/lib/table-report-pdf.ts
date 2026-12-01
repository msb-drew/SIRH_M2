import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {PDFDocument,rgb,StandardFonts,type PDFFont} from 'pdf-lib';
import {adpFonts} from './adp-fonts';
import type {StatTable} from './recruitment-statistics';
import type {ExportPresentation} from './export-presentation';
let symbolBytes:Promise<Buffer>|undefined;
/** Shared data renderer: both presentations consume exactly the same tables. */
export async function tableReportPDF(title:string,subtitle:string,tables:StatTable[],presentation:ExportPresentation='styled',forceLandscape=false){
 const pdf=await PDFDocument.create(),{font,choose}=await adpFonts(pdf),styled=presentation==='styled',landscape=forceLandscape||tables.some(t=>t.headers.length>5),width=landscape?841.89:595.28,height=landscape?595.28:841.89,margin=36,usable=width-2*margin,ink=rgb(.13,.09,.29),purple=rgb(.39,.17,.73);
 symbolBytes??=readFile(path.join(process.cwd(),'public/fonts/DejaVuSans.ttf'));
 const symbols=await pdf.embedFont(await symbolBytes,{subset:true}),symbol=/^[→≥≤]$/u,parts=(value:string)=>value.split(/([→≥≤])/u),faceFor=(value:string,heavy=false)=>choose(value.replace(/[→≥≤]/gu,''),heavy);
 const measure=(value:string,size:number,face:PDFFont=font)=>parts(value).reduce((sum,part)=>sum+(symbol.test(part)?symbols:face).widthOfTextAtSize(part,size),0);
 let page=pdf.addPage([width,height]),y=height-margin;
 const normalized=(v:unknown)=>String(v??'Non disponible').replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
 function wrap(value:string,max:number,size:number,face:PDFFont=font){
  const lines:string[]=[];
  for(const paragraph of value.split('\n')){let line='';for(const word of paragraph.split(' ')){const candidate=line?line+' '+word:word;if(measure(candidate,size,face)<=max){line=candidate;continue;}if(line){lines.push(line);line='';}let part='';for(const char of word){if(part&&measure(part+char,size,face)>max){lines.push(part);part='';}part+=char;}line=part;}lines.push(line);}
  return lines;
 }

 function draw(value:string,x:number,at:number,size:number,heavy:boolean,color=ink){let left=x;for(const part of parts(value)){if(!part)continue;const face=symbol.test(part)?symbols:choose(part,heavy);page.drawText(part,{x:left,y:at,size,font:face,color});left+=face.widthOfTextAtSize(part,size);}}
 function text(value:string,x:number,at:number,size:number,heavy=false){draw(value,x,at,size,heavy);}
 function heading(){for(const line of wrap(title,usable,15)){text(line,margin,y,15,true);y-=20;}for(const line of wrap(subtitle,usable,8)){text(line,margin,y,8);y-=12;}y-=12;}
 function next(){page=pdf.addPage([width,height]);y=height-margin;heading();}
 heading();
 for(const table of tables){
  if(y<140)next();else y-=20;
  for(const line of wrap(table.name,usable,11)){text(line,margin,y,11,true);y-=16;}
  const weights=table.headers.map((h,c)=>Math.min(3,Math.max(1,Math.sqrt(Math.max(h.length,...table.rows.slice(0,200).map(r=>normalized(r[c]).length))))));const total=weights.reduce((a,b)=>a+b,0),widths=weights.map(w=>usable*w/total),size=table.headers.length>8?7:8,lineHeight=size*1.5;
  const display=(v:string|number|null,c:number)=>v===null?'Non disponible':typeof v==='number'&&table.percentColumns?.includes(c)?new Intl.NumberFormat('fr-FR',{style:'percent',maximumFractionDigits:2}).format(v):normalized(v);
  function row(values:string[],header=false){const cells=table.headers.map((_,c)=>wrap(values[c]??'',Math.max(12,widths[c]-12),size,faceFor(values[c]??'',header))),count=Math.max(...cells.map(c=>c.length),1);let offset=0;
   while(offset<count){if(y<65+lineHeight){next();if(!header)row(table.headers,true);}
    const take=Math.min(count-offset,Math.max(1,Math.floor((y-55-12)/lineHeight))),rowHeight=take*lineHeight+12;
    if(styled)page.drawRectangle({x:margin,y:y-rowHeight,width:usable,height:rowHeight,color:header?purple:rgb(.97,.95,.995)});
    let x=margin;cells.forEach((lines,c)=>{for(let n=0;n<take;n++){const value=lines[offset+n]||'',isNumber=!header&&typeof table.rows[0]?.[c]==='number',face=faceFor(value,header),at=isNumber?x+widths[c]-6-measure(value,size,face):x+6;draw(value,Math.max(x+6,at),y-10-n*lineHeight,size,header,header&&styled?rgb(1,1,1):ink);}x+=widths[c];});y-=rowHeight+2;offset+=take;
   }
  }
  row(table.headers,true);for(const r of table.rows)row(r.map(display));if(!table.rows.length){text('Aucune ligne dans le périmètre sélectionné.',margin,y-10,8);y-=24;}
 }
 const pages=pdf.getPages();pages.forEach((p,i)=>{p.drawText('Noria RH · Démonstration · Données fictives',{x:margin,y:20,size:7,font,color:ink});p.drawText(`${i+1} / ${pages.length}`,{x:width-margin-45,y:20,size:7,font,color:ink});});return pdf.save();
}
/** Preserve existing data charts, add full tables, and number the combined report. */
export async function appendReportTables(charts:Uint8Array,tables:Uint8Array){
 const pdf=await PDFDocument.load(charts),tail=await PDFDocument.load(tables);
 for(const p of await pdf.copyPages(tail,tail.getPageIndices()))pdf.addPage(p);
 const font=await pdf.embedFont(StandardFonts.Helvetica),pages=pdf.getPages();
 pages.forEach((p,i)=>{const x=p.getWidth()-100;p.drawRectangle({x,y:12,width:90,height:28,color:rgb(1,1,1)});p.drawText(`${i+1} / ${pages.length}`,{x:x+14,y:22,size:8,font,color:rgb(.13,.09,.29)});});return pdf.save();
}
