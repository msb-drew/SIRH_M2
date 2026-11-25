'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Copy, Download, Mic, Send, Volume2 } from 'lucide-react';
import type { AssistantMode } from '@/lib/assistant';

type Turn = { role: 'user' | 'assistant'; content: string };
type LocalRecognition = {
  processLocally?: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start(): void;
};

const labels: Record<AssistantMode, string> = {
  assistant: 'Envoyer', redaction: 'Générer le brouillon', traduction: 'Traduire',
};
const languages = [['fr','Français'],['en','Anglais'],['de','Allemand'],['es','Espagnol'],['it','Italien'],['pt','Portugais']];

export function AssistantEditor({ mode, enabled }: { mode: AssistantMode; enabled: boolean }) {
  const [transcript, setTranscript] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [from, setFrom] = useState('fr');
  const [to, setTo] = useState('en');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const chat = mode === 'assistant';
  const translate = mode === 'traduction';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || !enabled || busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const response = await fetch('/api/assistants', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode, text, from, to, kind: fields.get('kind') || undefined,
          tone: fields.get('tone') || undefined, length: fields.get('length') || undefined,
          history: chat ? transcript.slice(-8).map(turn => ({...turn,content:turn.content.slice(0,6000)})) : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.text !== 'string') throw new Error(data.error || 'Réponse indisponible.');
      setResult(data.text);
      if (chat) {
        setTranscript([...transcript, { role: 'user', content: text }, { role: 'assistant', content: data.text }]);
        setInput('');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Réponse indisponible.');
    } finally {
      setBusy(false);
    }
  }

  function dictate() {
    const browser = window as typeof window & { SpeechRecognition?: new () => LocalRecognition; webkitSpeechRecognition?: new () => LocalRecognition };
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    const recognition = Recognition && new Recognition();
    if (!recognition || !('processLocally' in recognition)) {
      setFeedback('La dictée locale n’est pas disponible dans ce navigateur.');
      return;
    }
    recognition.processLocally = true;
    recognition.lang = 'fr-FR';
    recognition.onresult = event => setInput(value => (value + ' ' + event.results[0][0].transcript).trim().slice(0, 6000));
    recognition.onerror = () => setFeedback('Le navigateur n’a pas pu démarrer la dictée locale.');
    try { recognition.start(); }
    catch { setFeedback('La dictée locale n’a pas pu démarrer.'); }
  }

  function speak() {
    const voice = window.speechSynthesis?.getVoices().find(voice => voice.localService && voice.lang.startsWith('fr'));
    if (!voice) { setFeedback('Aucune voix française locale n’est disponible.'); return; }
    const utterance = new SpeechSynthesisUtterance(result);
    utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(result); setFeedback('Texte copié.'); }
    catch { setFeedback('La copie automatique a échoué. Sélectionnez le texte pour le copier.'); }
  }

  function save() {
    const href = URL.createObjectURL(new Blob([result], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = href;
    link.download = translate ? 'traduction.txt' : 'brouillon.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return <>
    {!enabled && <p className="notice" role="status">Aucun service autorisé n’est configuré pour votre profil. La génération est indisponible.</p>}
    {enabled && <p className="notice">Le texte saisi est transmis au service configuré. Utilisez du texte anonymisé et évitez les données RH personnelles ou confidentielles.</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {feedback && <p role="status" className="notice">{feedback}</p>}
    {chat ? <div className="assistant-chat">
      <aside className="panel" aria-label="Raccourcis et historique">
        <h2>Raccourcis SIRH</h2><div className="quick-links"><Link href="/gta">Temps et absences →</Link><Link href="/formation">Formations →</Link><Link href="/recrutement">Offres d’emploi →</Link></div>
        <h3>Conversation en cours</h3><p className="muted">{transcript.length / 2} échange(s)</p>
        {transcript.length > 0 && <button type="button" onClick={() => { setTranscript([]); setResult(''); setError(''); }}>Nouvelle conversation</button>}
      </aside>
      <section className="panel chat-main"><h2>Conversation</h2>
        <div className="chat-log" role="log" aria-live="polite">
          {!transcript.length && <p className="muted">Posez une question générale sur une démarche RH.</p>}
          {transcript.map((row, i) => <article key={i} data-role={row.role}><strong>{row.role === 'user' ? 'Vous' : 'Assistant IA · réponse générée'}</strong>
            <p className="preserve-lines">{row.content}</p></article>)}
          {busy && <p role="status">Réponse en cours…</p>}
        </div>
        <form onSubmit={submit} className="stack"><label>Votre question<textarea value={input} onChange={e => setInput(e.currentTarget.value)} required maxLength={6000} /></label>
          <div className="inline-actions"><button className="primary" type="submit" disabled={!enabled || busy}><Send size={16} aria-hidden="true" /> Envoyer</button>
            <button type="button" onClick={dictate}><Mic size={16} aria-hidden="true" /> Dicter</button>
            {result && <button type="button" onClick={speak}><Volume2 size={16} aria-hidden="true" /> Écouter</button>}
          </div>
        </form>
      </section>
    </div> : <div className="two-col">
      <section className="panel"><h2>{translate ? 'Texte original' : 'Paramètres et instructions'}</h2>
        <form onSubmit={submit} className="stack">
          {translate ? <div className="inline-actions editor-controls">
            <label>Langue source<select value={from} onChange={e => setFrom(e.currentTarget.value)}><option value="auto">Détection automatique</option>
              {languages.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <button type="button" disabled={from === 'auto'} aria-label="Inverser les langues" onClick={() => { setFrom(to); setTo(from); }}>⇄</button>
            <label>Langue cible<select value={to} onChange={e => setTo(e.currentTarget.value)}>
              {languages.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          </div> : <div className="form-grid"><label>Type<select name="kind"><option>Courriel</option><option>Note d’information</option><option>Compte rendu</option></select></label>
            <label>Ton<select name="tone"><option>Professionnel</option><option>Chaleureux</option><option>Direct</option></select></label>
            <label>Longueur<select name="length"><option>Courte</option><option>Moyenne</option><option>Détaillée</option></select></label>
          </div>}
          <label>{translate ? 'Texte à traduire' : 'Instructions et contenu'}<textarea className="editor-text" value={input} onChange={e => setInput(e.currentTarget.value)} required maxLength={6000} /></label>
          <small>{input.trim() ? input.trim().split(/\s+/).length : 0} mot(s)</small>
          <button type="submit" className="primary" disabled={!enabled || busy}>{busy ? 'Traitement en cours…' : labels[mode]}</button>
        </form>
      </section>
      <section className="panel"><h2>{translate ? 'Traduction générée' : 'Brouillon généré'}</h2>
        <label className="editor-output">Résultat modifiable<textarea className="editor-text" value={result} onChange={e => setResult(e.currentTarget.value)} placeholder="Le résultat s’affichera ici." /></label>
        <small>{result.trim() ? result.trim().split(/\s+/).length : 0} mot(s)</small>
        <div className="inline-actions"><button type="button" onClick={copy} disabled={!result}><Copy size={16} aria-hidden="true" /> Copier</button>
          <button type="button" onClick={save} disabled={!result}><Download size={16} aria-hidden="true" /> Télécharger</button></div>
      </section>
    </div>}
  </>;
}
