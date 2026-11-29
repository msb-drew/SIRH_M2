import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {identity} from '@/lib/auth';
import {ActifForm,AField,ASave} from './actif-common';
export async function ReportFavorites({filters}:{filters:Record<string,string>}){
 const {client,user,employee}=await identity();
 const result=await client.from('noria_report_favorites').select('id,title,filters').eq('owner_id',user.id).eq('active_role',employee.role).is('archived_at',null).order('created_at',{ascending:false});
 if(result.error)return <p className="muted"><T k={"Les favoris ne sont pas disponibles pour le moment."}/></p>;
 const back='/reporting?'+new URLSearchParams(filters);
 return <details className="panel report-favorites"><summary><T k={"Mes rapports favoris ·"}/> {result.data.length}</summary><ActifForm operation="report_favorite" back={back}><input type="hidden" name="intent" value="create"/>{Object.entries(filters).map(([k,v])=><input type="hidden" key={k} name={k} value={v}/>)}<AField label="Nom du favori" name="title" required/><ASave><T k={"Enregistrer cette vue"}/></ASave></ActifForm><ul>{result.data.map(f=><li key={f.id}><Link href={'/reporting?'+new URLSearchParams(f.filters as Record<string,string>)}>{<LocalizedRecordText value={String(f.title??'')}/>}</Link><ActifForm operation="report_favorite" back={back}><input type="hidden" name="intent" value="archive"/><input type="hidden" name="favorite_id" value={f.id}/><ASave><T k={"Archiver le favori"}/></ASave></ActifForm></li>)}</ul><p className="muted"><T k={"Favoris privés pour votre compte et ce profil. Les résultats sont recalculés avec vos droits à chaque ouverture."}/></p></details>;
}
