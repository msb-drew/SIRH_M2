import {test} from 'node:test';import assert from 'node:assert/strict';
import {assistantReadTool} from '../src/lib/assistant-read-tools';
type Auth=Parameters<typeof assistantReadTool>[0];
const auth=(role:string)=>({client:{},employee:{id:1,role},user:{}} as unknown as Auth);
test('Un collaborateur ne peut déclencher aucune lecture personnelle d’un autre dossier',async()=>{for(const topic of ['contrat','remuneration','planning','habilitations','sante'] as const){const answer=await assistantReadTool(auth('COLLABORATEUR'),topic,2);assert.ok(answer?.message.includes('pas accessible'));assert.equal(answer?.table,undefined)}});
test('Les outils salaire tiers et suivi médical refusent le manager avant tout accès aux données',async()=>{const salary=await assistantReadTool(auth('MANAGER'),'remuneration',2),medical=await assistantReadTool(auth('MANAGER'),'sante',1);assert.ok(salary?.message.includes('ne permet pas'));assert.ok(medical?.message.includes('pas ouvertes'));assert.equal(salary?.table,undefined);assert.equal(medical?.table,undefined)});
