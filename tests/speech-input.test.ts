import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SpeechInput,speechError,type Recognition,type SpeechPhase} from '../src/lib/speech-input';
function setup(microphone?:()=>Promise<{getTracks():{stop():void}[]}>){
 const states:{phase:SpeechPhase;message:string}[]=[],texts:string[]=[],timers=new Map<number,{fn:()=>void;ms:number}>();let serial=0,starts=0,stops=0,aborts=0,tracks=0;
 const engine:Recognition={lang:'',continuous:true,interimResults:true,onstart:null,onend:null,onerror:null,onresult:null,start(){starts++},stop(){stops++},abort(){aborts++}};
 const input=new SpeechInput({create:()=>engine,microphone:microphone??(async()=>({getTracks:()=>[{stop(){tracks++}}]})),state:(phase,message)=>states.push({phase,message}),transcript:text=>texts.push(text),delay:(fn,ms)=>{const n=++serial;timers.set(n,{fn,ms});return n as unknown as ReturnType<typeof setTimeout>},clear:n=>{timers.delete(n as unknown as number)}});
 return {input,engine,states,texts,timers,counts:()=>({starts,stops,aborts,tracks})};
}
test('Permission réelle attendue avant le délai du service et aucun faux état écoute',async()=>{
 let grant!:(stream:{getTracks():{stop():void}[]})=>void;
 const s=setup(()=>new Promise(resolve=>{grant=resolve})),pending=s.input.start();
 assert.equal(s.states.at(-1)?.phase,'permission');assert.equal(s.timers.size,0);
 await s.input.start();assert.equal(s.counts().starts,0);
 grant({getTracks:()=>[]});await pending;
 assert.equal(s.states.at(-1)?.phase,'starting');assert.equal(s.counts().starts,1);
 s.engine.onstart!();assert.equal(s.states.at(-1)?.phase,'listening');
 s.input.cancel();assert.equal(s.timers.size,0);
});
test('Résultat final modifiable uniquement, nettoyage et callbacks périmés neutralisés',async()=>{
 const s=setup();await s.input.start();const late=s.engine.onresult!;
 s.engine.onstart!();s.engine.onresult!({results:[{isFinal:false,0:{transcript:'provisoire'}}]});assert.deepEqual(s.texts,[]);
 s.engine.onresult!({results:[{isFinal:true,0:{transcript:'  Mon solde de congés  '}}]});
 assert.deepEqual(s.texts,['Mon solde de congés']);assert.equal(s.states.at(-1)?.phase,'idle');assert.equal(s.counts().tracks,1);assert.equal(s.counts().aborts,1);
 late({results:[{0:{transcript:'ne pas insérer'}}]});assert.equal(s.texts.length,1);assert.equal(s.timers.size,0);
});
test('Annulation pendant permission arrête tout flux tardif sans démarrer',async()=>{
 let grant!:(stream:{getTracks():{stop():void}[]})=>void,stopped=0;
 const s=setup(()=>new Promise(resolve=>{grant=resolve})),pending=s.input.start();s.input.cancel();grant({getTracks:()=>[{stop(){stopped++}}]});await pending;
 assert.equal(stopped,1);assert.equal(s.counts().starts,0);assert.deepEqual(s.texts,[]);
});
test('Service muet, erreurs distinctes, remise à zéro et nouvelle tentative',async()=>{
 const s=setup();await s.input.start();const timer=[...s.timers.values()][0];assert.equal(timer.ms,12000);timer.fn();
 assert.match(s.states.at(-1)!.message,/Microphone autorisé.*service vocal/);assert.equal(s.states.at(-1)?.phase,'idle');
 await s.input.start();s.engine.onerror!({error:'service-not-allowed'});assert.match(s.states.at(-1)!.message,/service de reconnaissance/);
 await s.input.start();s.engine.onerror!({error:'not-allowed'});assert.match(s.states.at(-1)!.message,/Accès au microphone refusé/);
 assert.notEqual(speechError('network'),speechError('no-speech'));assert.notEqual(speechError('audio-capture'),speechError('not-allowed'));
});
test('Arrêt manuel conserve un dernier résultat et ne reste pas bloqué',async()=>{
 const s=setup();await s.input.start();s.engine.onstart!();s.input.stop();assert.equal(s.counts().stops,1);assert.equal(s.states.at(-1)?.phase,'stopping');
 s.engine.onresult!({results:[{0:{transcript:'Excel'}}]});assert.deepEqual(s.texts,['Excel']);assert.equal(s.states.at(-1)?.phase,'idle');
 await s.input.start();s.engine.onstart!();s.input.stop();[...s.timers.values()][0].fn();assert.equal(s.states.at(-1)?.phase,'idle');
});
test('Refus de permission ou périphérique inaccessible ne lance jamais la reconnaissance',async()=>{
 for(const name of ['NotAllowedError','NotFoundError','NotReadableError']){const s=setup(async()=>{throw Object.assign(new Error(),{name})});await s.input.start();assert.equal(s.counts().starts,0);assert.equal(s.states.at(-1)?.phase,'idle');assert.ok(s.states.at(-1)?.message)}
});
