/** Speech only edits the draft. No audio is retained and no command is sent here. */
export type SpeechPhase='idle'|'permission'|'starting'|'listening'|'stopping';
export type Recognition={lang:string;continuous:boolean;interimResults:boolean;start():void;stop():void;abort():void;onstart:(()=>void)|null;onend:(()=>void)|null;onerror:((event:{error:string})=>void)|null;onresult:((event:{resultIndex?:number;results:ArrayLike<{isFinal?:boolean;[index:number]:{transcript:string}}>})=>void)|null};
export type SpeechWindow=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
export function speechError(code:string){
 switch(code){
  case 'not-allowed':case 'NotAllowedError':return 'Accès au microphone refusé. Autorisez le microphone pour ce site dans votre navigateur, puis réessayez. Vous pouvez toujours écrire.';
  case 'service-not-allowed':return 'Le navigateur refuse son service de reconnaissance vocale. La permission du microphone ne suffit pas. Essayez Chrome ou Edge à jour, ou écrivez votre message.';
  case 'audio-capture':case 'NotFoundError':case 'NotReadableError':return 'Le microphone est absent, occupé ou inaccessible. Vérifiez le périphérique et les réglages système, puis réessayez.';
  case 'network':return 'Le service vocal du navigateur est injoignable. Vérifiez votre connexion ou écrivez votre message.';
  case 'no-speech':return 'Aucune parole détectée. Rapprochez-vous du microphone et réessayez, ou écrivez votre message.';
  case 'language-not-supported':return 'Le service vocal ne prend pas en charge le français sur ce navigateur. La saisie textuelle reste disponible.';
  case 'aborted':return 'Dictée interrompue. Vous pouvez réessayer ou écrire votre message.';
  default:return 'La dictée n’a pas pu démarrer. Vérifiez les réglages du navigateur ou écrivez votre message.';
 }
}
type Dependencies={create:()=>Recognition;microphone:()=>Promise<{getTracks():{stop():void}[]}>;state:(phase:SpeechPhase,message:string)=>void;transcript:(text:string)=>void;delay?:(fn:()=>void,ms:number)=>ReturnType<typeof setTimeout>;clear?:(timer:ReturnType<typeof setTimeout>)=>void};
export class SpeechInput{
 private generation=0;private engine:Recognition|null=null;private timer:ReturnType<typeof setTimeout>|null=null;private phase:SpeechPhase='idle';
 constructor(private readonly deps:Dependencies){}
 private update(phase:SpeechPhase,message:string){this.phase=phase;this.deps.state(phase,message)}
 private clearTimer(){if(this.timer!==null)(this.deps.clear??clearTimeout)(this.timer);this.timer=null}
 private after(fn:()=>void,ms:number){this.clearTimer();this.timer=(this.deps.delay??setTimeout)(fn,ms)}
 cancel(message='Dictée arrêtée. Vous pouvez écrire ou réessayer.'){
  this.generation++;this.clearTimer();const engine=this.engine;this.engine=null;
  if(engine){engine.onstart=engine.onend=engine.onerror=engine.onresult=null;try{engine.abort()}catch{/* Already stopped. */}}
  this.update('idle',message);
 }
 stop(){
  if(this.phase==='listening'&&this.engine){this.update('stopping','Fin de la dictée…');this.after(()=>this.cancel(),3000);try{this.engine.stop()}catch{this.cancel()}}
  else this.cancel();
 }
 async start(){
  if(this.phase!=='idle')return;
  const generation=++this.generation,current=()=>this.generation===generation;
  this.update('permission','Autorisez le microphone dans le navigateur. La dictée commencera ensuite.');
  try{
   // Do not time out while a person is still deciding on the permission prompt.
   const stream=await this.deps.microphone();stream.getTracks().forEach(track=>track.stop());
   if(!current())return;
   const engine=this.deps.create();this.engine=engine;engine.lang='fr-FR';engine.continuous=false;engine.interimResults=false;
   engine.onstart=()=>{if(!current()||this.phase==='stopping')return;this.update('listening','Je vous écoute…');this.after(()=>this.stop(),20000)};
   engine.onerror=event=>{if(current())this.cancel(speechError(event.error))};
   engine.onend=()=>{if(current())this.cancel('La dictée s’est terminée sans transcription. Réessayez ou écrivez votre message.')};
   engine.onresult=event=>{
    if(!current())return;const result=event.results[event.resultIndex??0];if(!result||result.isFinal===false)return;
    const text=result[0]?.transcript?.trim();
    if(text){this.cancel('Phrase transcrite. Corrigez-la si nécessaire, puis cliquez sur Envoyer.');this.deps.transcript(text.slice(0,500))}
   };
   this.update('starting','Microphone autorisé. Connexion au service vocal du navigateur…');
   this.after(()=>this.cancel('Microphone autorisé, mais le service vocal du navigateur ne démarre pas. Essayez Chrome ou Edge à jour, ou écrivez votre message.'),12000);
   engine.start();
  }catch(error){if(current())this.cancel(speechError(error instanceof Error?error.name:''))}
 }
}
