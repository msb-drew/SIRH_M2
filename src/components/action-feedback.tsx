
import {T} from '@/components/i18n';
export function ActionFeedback({params}:{params:Record<string,string>}){
 return <>{params.erreur&&<p role="alert" className="notice error"><T k={params.erreur}/></p>}{params.succes&&<p role="status" className="notice success"><T k={"L’opération a été enregistrée."}/></p>}</>;
}
