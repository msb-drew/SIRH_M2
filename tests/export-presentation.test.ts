import {test} from 'node:test';import assert from 'node:assert/strict';import {unzipSync,strFromU8} from 'fflate';
import {exportFileKind,exportPresentation} from '../src/lib/export-presentation';
import {recruitmentWorkbook} from '../src/lib/recruitment-workbook';
import {tableReportPDF} from '../src/lib/table-report-pdf';
import {PDFDocument} from 'pdf-lib';
test('Le PDF accepte les transitions et comparaisons sans remplacer leurs symboles',async()=>{
 const bytes=await tableReportPDF('Bilan du recrutement','Données fictives',[{key:'transitions',name:'Conversions',headers:['Transition','Taux'],rows:[['Présélectionné → Entretien planifié',.25],['Comparaison ≥ seuil ≤ maximum',1]]}]);
 assert.ok(bytes.length>1000);assert.equal((await PDFDocument.load(bytes)).getPageCount(),1);
});
test('Les téléchargements conservent leur vrai format, notamment le CSV et le filtre de modalité Formation',()=>{
 const origin='https://noria.test';assert.equal(exportFileKind('/api/adp-export?format=xlsx',origin),'xlsx');
 assert.equal(exportFileKind('/api/formation-export?format=Présentiel&filetype=pdf',origin),'pdf');
 assert.equal(exportFileKind('/api/formation-export?kind=sessions',origin),'csv');
 assert.equal(exportFileKind('/api/export?kind=catalogue',origin),'csv');assert.equal(exportFileKind('/api/employee-export?id=1013',origin),'pdf');
 assert.equal(exportFileKind('https://other.test/api/adp-export?format=pdf',origin),null);
 assert.equal(exportFileKind('/api/documents?id=x',origin),null);assert.equal(exportPresentation('wrong'),'styled');
});
test('Brut et mis en forme gardent les mêmes cellules Excel, valeurs, dates et protections contre les formules injectées',()=>{
 const table={key:'test',name:'Données',headers:['Date de référence','Indicateur','Valeur','Taux'],percentColumns:[3],rows:[['2026-12-07','=HYPERLINK("bad")',1234.56,.25],['07/12/2026','Total',0,0]]};
 const sheets=(mode:'raw'|'styled')=>strFromU8(unzipSync(recruitmentWorkbook([table],mode))['xl/worksheets/sheet1.xml']);
 const raw=sheets('raw'),styled=sheets('styled');const data=(s:string)=>s.replace(/ s="\d+"/g,'').replace(/ ht="[\d.]+"/g,'').match(/<sheetData>.*?<\/sheetData>/)?.[0];
 assert.equal(data(raw),data(styled));assert.ok(styled.includes('<v>1234.56</v>'));assert.ok(styled.includes('<v>0.25</v>'));assert.ok(styled.includes('s="4"'));assert.ok(styled.includes('t="inlineStr"'));assert.ok(!styled.includes('<f>'));assert.ok(styled.includes('state="frozen"'));
});
