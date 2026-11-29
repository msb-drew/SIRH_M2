'use client';
import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {LTextarea} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useState} from 'react';
import type {SupportCatalog,SupportTicket,SupportAssignee} from '@/lib/support';
import {supportAction} from '@/app/support-actions';
import {SubmitButton} from './submit-button';
export function SupportRouting({ticket,catalog,assignees}:{ticket:SupportTicket;catalog:SupportCatalog;assignees:SupportAssignee[]}){
 const [category,setCategory]=useState(ticket.category_id),[subcategory,setSubcategory]=useState(ticket.subcategory_id),[assignee,setAssignee]=useState(ticket.assignee??'');
 const candidate=assignees.find(a=>a.user_id===assignee),managerOnly=candidate&&!candidate.roles.includes('RH_ADMIN');
 return <form action={supportAction} className="hr-form"><input type="hidden" name="operation" value="manage"/><input type="hidden" name="ticket_id" value={ticket.id}/><label><T k={"Catégorie"}/><select name="category" value={category} onChange={e=>{setCategory(e.target.value);setSubcategory('')}} required>{catalog.categories.filter(c=>c.active||c.id===ticket.category_id).map(c=><option key={c.id} value={c.id}>{c.label}{!c.active?' (inactive)':''}</option>)}</select></label><label><T k={"Sous-catégorie"}/><select name="subcategory" value={subcategory} onChange={e=>setSubcategory(e.target.value)} required><option value=""><T k={"Choisir un motif"}/></option>{catalog.subcategories.filter(s=>s.category_id===category&&(s.active||s.id===ticket.subcategory_id)).map(s=><option key={s.id} value={s.id}>{s.label}{!s.active?' (inactive)':''}</option>)}</select></label><label><T k={"Priorité"}/><select name="priority" defaultValue={ticket.priority_id}>{catalog.priorities.filter(p=>p.active||p.id===ticket.priority_id).map(p=><option key={p.id} value={p.id}>{p.label} — {<LocalizedRecordText value={String(p.description??'')} description/>}</option>)}</select></label><label><T k={"Responsable du traitement"}/><select name="assignee" value={assignee} onChange={e=>setAssignee(e.target.value)}><option value=""><T k={"Non attribué"}/></option>{assignees.map(a=><option key={a.user_id} value={a.user_id}>{a.name} · {a.roles.join(', ')}</option>)}</select></label>{managerOnly&&<label className="actif-check wide"><input type="checkbox" name="manager_authorized" value="yes" required defaultChecked={ticket.manager_authorized&&ticket.assignee===assignee}/> <T k={"J’habilite explicitement ce manager à consulter le contenu, les pièces et la conversation de ce seul ticket."}/></label>}<label className="wide"><T k={"Justification de la qualification, de la priorité et de l’attribution"}/><LTextarea name="reason" minLength={10} maxLength={2000} required rows={3} placeholder="Décrivez l’impact, l’échéance et la raison de l’attribution."/></label><SubmitButton><T k={"Enregistrer la qualification"}/></SubmitButton></form>;
}
