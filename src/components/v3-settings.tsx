import {EmployeeQuality} from './employee-quality';

import {T} from '@/components/i18n';
import type {Data} from '@/lib/data';
import {Action,Field,Submit} from './forms';
import {Panel} from './screens';
export function V3Settings({d}:{d:Data}){
 if(!d.v3||!d.rh)return null;
 const s=d.settings[0]||{};
 return <><EmployeeQuality d={d}/><Panel title="Règles de démonstration V3"><Action type="v3_settings" back="/parametres"><Field label="Alerte candidat sans évolution (jours)" name="candidate_inactivity_days" type="number" min={1} value={s.candidate_inactivity_days||14}/><Field label="Conservation du vivier (1 à 24 mois)" name="retention_months" type="number" min={1} value={s.retention_months||24}/><Field label="Valeur du ticket restaurant (€)" name="restaurant_value" type="number" min={0} step="0.01" value={s.restaurant_value??''} required={false}/><Field label="Valeur du panier repas (€)" name="meal_value" type="number" min={0} step="0.01" value={s.meal_value??''} required={false}/><p className="muted wide"><T k={"Les montants s’appliquent aux prochaines saisies. Les mouvements déjà enregistrés conservent leur valeur historique. Aucune majoration réglementaire n’est calculée automatiquement."}/></p><Submit><T k={"Enregistrer les règles"}/></Submit></Action></Panel></>;
}
