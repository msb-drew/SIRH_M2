import {PDFDocument,rgb} from 'pdf-lib';
import {adpFonts} from './adp-fonts';
import {trainingView} from './training-v3';
import {trainingBreakdown} from './training-breakdown';
import type {Data} from './data';
import {dateFR,num,money} from './types';
export function formationReport(d:Data,p:Record<string,string>){
 const employees=d.manager?d.employees.filter(e=>e.id!==d.employee.id&&e.manager_id===d.employee.id):d.employees;
 const ids=new Set(employees.map(e=>e.id));
 const view=trainingView({...d,employees,enrollments:d.enrollments.filter(e=>ids.has(e.employee_id))},p);
 return {view,breakdown:trainingBreakdown({...d,courses:view.courses,sessions:view.sessions,enrollments:view.done})};
}
/** Two A4 landscape pages, retaining the same scope, filters and recorded values. */
export async function formationReportPDF(d:Data,p:Record<string,string>){
 const {view:v,breakdown:b}=formationReport(d,p),doc=await PDFDocument.create(),{choose}=await adpFonts(doc);
 const palette=[rgb(.15,.36,.88),rgb(.12,.58,.58),rgb(.51,.36,.76),rgb(.25,.58,.77),rgb(.79,.49,.21),rgb(.35,.53,.39)];
 const ink=rgb(.08,.17,.29),muted=rgb(.32,.4,.49),paper:[number,number]=[841.89,595.28];
 let page=doc.addPage(paper);
 const clean=(s:string)=>s.replace(/[\u00a0\u202f]/g,' ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
 const write=(s:string,x:number,y:number,size=10,heavy=false,color=ink)=>{const text=clean(s);page.drawText(text,{x,y,size,font:choose(text,heavy),color});};
 const fit=(s:string,width:number,size=9,heavy=false)=>{const text=clean(s),font=choose(text,heavy);if(font.widthOfTextAtSize(text,size)<=width)return text;const chars=Array.from(text);while(chars.length&&font.widthOfTextAtSize(chars.join('')+'…',size)>width)chars.pop();return chars.join('')+'…';};
 function paragraph(s:string,x:number,y:number,width:number,size=9){let line='';for(const word of clean(s).split(/\s+/)){const next=line?line+' '+word:word;if(line&&choose(next).widthOfTextAtSize(next,size)>width){write(line,x,y,size,false,muted);y-=14;line=word;}else line=next;}if(line){write(fit(line,width,size),x,y,size,false,muted);y-=14;}return y;}
 const filters=[p.service?'Service : '+p.service:'Tous les services autorisés',p.domain?'Domaine : '+p.domain:'Tous les domaines',p.provider?'Organisme : '+p.provider:'',p.format?'Modalité : '+p.format:'',p.duration?'Durée : '+p.duration+' h':'',p.hours?'Durée maximale : '+p.hours+' h':'',p.q?'Recherche : '+p.q:''].filter(Boolean).join(' · ');
 function header(number:number,title:string){
  write('NORIA RH  /  FORMATION',42,555,10,true,rgb(.15,.36,.74));write(title,42,520,23,true);
  write('Année '+(p.annee||d.current.slice(0,4))+' · '+(d.manager?'Équipe directe du manager':'Périmètre RH')+' · Édité le '+dateFR(d.current),42,498,9,false,muted);
  write(fit(filters,758,9),42,479,9,false,muted);page.drawLine({start:{x:42,y:466},end:{x:800,y:466},color:rgb(.84,.88,.94),thickness:1});
  write('Données fictives de démonstration · accès selon le profil connecté',42,25,8,false,muted);write(number+' / 2',770,25,8,false,muted);
 }
 function kpi(x:number,label:string,value:string,note:string,index:number){
  page.drawRectangle({x,y:359,width:178,height:87,color:rgb(.95,.97,.995),borderColor:rgb(.86,.9,.96),borderWidth:.7});page.drawRectangle({x,y:443,width:178,height:3,color:palette[index]});
  write(label,x+12,423,10,true);write(fit(value,154,22,true),x+12,394,22,true);paragraph(note,x+12,377,154,8);
 }
 function chart(title:string,rows:[string,number][],x:number,top:number,width:number,maxRows:number){
  write(title,x,top,13,true);const total=rows.reduce((sum,[,n])=>sum+n,0);if(!rows.length||!total){paragraph('Aucune participation suivie enregistrée dans cette sélection.',x,top-28,width);return;}
  const grouped=rows.length>maxRows?[...rows.slice(0,maxRows-1),['Autres ('+(rows.length-maxRows+1)+' catégories)',rows.slice(maxRows-1).reduce((sum,[,n])=>sum+n,0)] as [string,number]]:rows;
  const max=Math.max(...grouped.map(([,n])=>n),1),labelWidth=width>400?175:137,barWidth=width-labelWidth-88;let y=top-30;
  grouped.forEach(([label,n],i)=>{write(fit(label,labelWidth-10,9),x,y,9);page.drawRectangle({x:x+labelWidth,y:y-3,width:barWidth,height:11,color:rgb(.94,.96,.985)});page.drawRectangle({x:x+labelWidth,y:y-3,width:barWidth*n/max,height:11,color:palette[i%palette.length]});write(num(n)+' · '+num(100*n/total)+' %',x+labelWidth+barWidth+10,y,8);y-=23;});
  if(rows.length>maxRows)paragraph('Les autres catégories sont regroupées sans perte du total.',x,y-3,width,8);
 }
 header(1,'Bilan annuel de formation');
 kpi(42,'Formations suivies',num(v.kpi.completed),'Intitulés distincts effectivement suivis',0);kpi(235,'Heures de formation',num(v.kpi.hours)+' h','Cumul des heures par participant',1);kpi(428,'Budget engagé',money(v.kpi.budget),'Inscriptions confirmées et suivies',2);kpi(621,'Accès à la formation',num(v.kpi.access)+' %',num(v.kpi.trained)+' salarié(s) formé(s) sur '+num(v.employees.length),3);
 chart('Participations suivies par domaine',b.domains,42,331,474,8);write('Lecture des indicateurs',553,331,12,true);let noteY=307;
 for(const text of ['Une personne formée compte une seule fois dans le taux d’accès, quel que soit son nombre de sessions.','Les répartitions comptent les participations suivies : une personne peut apparaître plusieurs fois.','Budget : coût catalogue par inscription confirmée ou suivie ; ce total ne représente pas des factures.','Les mêmes filtres sont appliqués aux indicateurs et aux répartitions.'])noteY=paragraph(text,553,noteY,246)-12;
 page=doc.addPage(paper);header(2,'Répartition des participations');chart('Par service',b.services,42,433,365,12);chart('Par type de contrat',b.contracts,435,433,365,12);
 write('Population retenue : '+v.employees.length+' collaborateur(s) dans le périmètre et les filtres sélectionnés.',42,94,9,false,muted);write('Participations suivies : '+v.done.length+' · demandes encore en attente : '+v.kpi.pending+'.',42,76,9,false,muted);write('Les sessions annulées ou les simples demandes ne sont pas assimilées à des formations suivies.',42,58,9,false,muted);
 return doc.save();
}
