import {test} from 'node:test';import assert from 'node:assert/strict';import {trainingExportOptions} from '../src/lib/training-export';
test('Export Formation : format du fichier indépendant de la modalité filtrée',()=>{
 assert.deepEqual(trainingExportOptions({format:'Distanciel',filetype:'pdf',kind:'sessions'}),{filters:{format:'Distanciel',filetype:'pdf',kind:'sessions'},filetype:'pdf'});
 assert.equal(trainingExportOptions({format:'csv'}).filters.format,undefined);
 assert.equal(trainingExportOptions({format:'pdf'}).filetype,'pdf');
});
