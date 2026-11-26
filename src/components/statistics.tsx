
import {DistributionChart,SeriesChart} from './reference-charts';
import {NumberValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import type {Data} from '@/lib/data';
import {num} from '@/lib/types';
export function SeniorityStatistics({d}:{d:Data}){const rows=[...new Set(d.employees.map(e=>e.service))].map(service=>{const list=d.employees.filter(e=>e.service===service);return {label:service,kind:'Service',count:list.length,mean:list.reduce((s,e)=>s+(+new Date(d.current)-+new Date(e.details.date_embauche))/31557600000,0)/list.length}});for(const classification of [...new Set(d.employees.map(e=>e.details.niveau_classification))]){const list=d.employees.filter(e=>e.details.niveau_classification===classification);rows.push({label:classification,kind:'Classification',count:list.length,mean:list.reduce((s,e)=>s+(+new Date(d.current)-+new Date(e.details.date_embauche))/31557600000,0)/list.length})}return <section className="panel"><div className="panel-heading"><h2><T k={"Ancienneté moyenne"}/></h2></div><div className="table-wrap"><table><thead><tr><th><T k={"Population"}/></th><th><T k={"Regroupement"}/></th><th className="numeric"><T k={"Effectif"}/></th><th className="numeric"><T k={"Années moyennes"}/></th></tr></thead><tbody>{rows.map(r=><tr key={r.kind+r.label}><td>{r.label}</td><td><T k={String(r.kind??'')}/></td><td className="numeric">{r.count}</td><td className="numeric">{<NumberValue value={r.mean}/>}</td></tr>)}</tbody></table></div></section>}
export {RecruitmentStatisticsDetail as RecruitmentStatistics} from './recruitment-statistics-detail';
