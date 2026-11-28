'use client';
import {T} from '@/components/i18n';

import {useState} from 'react';
export function ReportColumns({headers,value}:{headers:string[];value:string}){
 const [selected,setSelected]=useState(value?value.split(',').map(Number):headers.map((_,i)=>i));
 return <details className="report-column-picker"><summary><T k={"Colonnes du détail ("}/>{selected.length})</summary><input type="hidden" name="colonnes" value={selected.join(',')}/>{headers.map((h,i)=><label key={h}><input type="checkbox" checked={selected.includes(i)} onChange={e=>setSelected(s=>e.target.checked?[...s,i].sort((a,b)=>a-b):s.length>1?s.filter(x=>x!==i):s)}/>{h}</label>)}</details>;
}
