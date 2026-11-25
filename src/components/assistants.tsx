import Link from 'next/link';
import { Bot, ExternalLink, FilePenLine, Languages, Sparkles } from 'lucide-react';
import { assistantConfig, assistantModes, type AssistantMode } from '@/lib/assistant';
import type { Role } from '@/lib/types';
import { AssistantEditor } from './assistant-editor';
import { Intro, viewHref } from './module-ui';

const path = '/applications-rh';
const apps = [
  { key: 'assistant', title: 'Assistant IA', description: 'Poser une question générale et trouver les démarches RH utiles.', icon: Bot },
  { key: 'copilot', title: 'Microsoft Copilot', description: 'Ouvrir le service de Microsoft dans un nouvel onglet.', icon: ExternalLink },
  { key: 'redaction', title: 'Rédaction IA', description: 'Préparer un brouillon de courriel, de note ou de compte rendu.', icon: FilePenLine },
  { key: 'traduction', title: 'Traduction IA', description: 'Traduire un texte en préservant ses paragraphes et sa terminologie.', icon: Languages },
] as const;

export function ApplicationsRH({ role, view }: { role: Role; view?: string }) {
  const active = apps.find(item => item.key === view && assistantModes.some(mode => mode === item.key));
  const enabled = Boolean(assistantConfig(role));
  if (active) {
    const Icon = active.icon;
    return <>
      <Link href={path} className="back-link">← Retour aux applications RH</Link>
      <Intro heading={active.title} icon={<Icon />}>{active.description}</Intro>
      <AssistantEditor key={active.key} mode={active.key as AssistantMode} enabled={enabled} />
    </>;
  }

  return <>
    <Intro heading="Outils pour vos activités RH" icon={<Sparkles />}>Retrouvez l’assistant, la rédaction et la traduction dans un même espace.</Intro>
    <div className="app-card-grid">{apps.map(item => {
      const Icon = item.icon;
      return <article className="app-card" key={item.key}>
        <div className="app-card-icon" aria-hidden="true"><Icon size={30} strokeWidth={1.6} /></div>
        <h2>{item.title}</h2><p>{item.description}</p>
        {item.key === 'copilot' ? <a className="button-link" href="https://copilot.microsoft.com/" target="_blank" rel="noreferrer noopener">Ouvrir Microsoft Copilot</a> :
          <><Link className="button-link primary" href={viewHref(path, {vue:item.key})}>Ouvrir {item.title}</Link>
            {!enabled && <small>Service à configurer</small>}</>}
      </article>;
    })}</div>
  </>;
}
