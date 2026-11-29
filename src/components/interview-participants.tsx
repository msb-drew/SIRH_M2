import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {T} from '@/components/i18n';
import type {Data} from '@/lib/data';import {nameOf} from '@/lib/types';
import {recruitmentStaff} from '@/lib/recruitment-isolation';
export function InterviewParticipants({d,values=[]}:{d:Data;values?:number[]}){return <label><T k={"Interlocuteurs (un ou plusieurs)"}/><select name="interviewer_ids" multiple size={5} required defaultValue={values.map(String)}>{recruitmentStaff(d.employees,values).map(e=><option key={e.id} value={e.id}>{nameOf(e)} · {<LocalizedRecordText value={String(e.service??'')}/>}</option>)}</select><small><T k={"Ctrl ou Cmd pour sélectionner plusieurs personnes ; sur tablette, toucher les choix."}/></small></label>}
