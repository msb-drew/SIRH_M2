import {test} from 'node:test';import assert from 'node:assert/strict';import {PDFDocument} from 'pdf-lib';
import {isReadablePrivatePdf} from '../src/lib/private-pdf';
test('Un PDF à une page est accepté, une signature seule ou un autre format ne suffisent pas',async()=>{const doc=await PDFDocument.create();doc.addPage();assert.equal(await isReadablePrivatePdf(await doc.save()),true);assert.equal(await isReadablePrivatePdf(new TextEncoder().encode('%PDF-1.4\n')),false);assert.equal(await isReadablePrivatePdf(new Uint8Array([137,80,78,71,13,10,26,10])),false)});
test('Un document vide n’est pas un CV exploitable',async()=>{const doc=await PDFDocument.create();assert.equal(await isReadablePrivatePdf(await doc.save({addDefaultPage:false})),false)});
