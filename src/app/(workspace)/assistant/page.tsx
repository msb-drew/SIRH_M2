import {AssistantPageHost} from '@/components/assistant-page-host';
import {T} from '@/components/i18n';import {requireActif} from '@/lib/actif-data';
export const metadata={title:'Assistant IA'};
export default function Assistant(){requireActif();return <><div className="melina-heading"><div><h1><T k="Assistant IA"/></h1><p><T k="Votre conversation personnelle, à l’écrit et avec les services vocaux du navigateur."/></p></div></div><AssistantPageHost/></>}
