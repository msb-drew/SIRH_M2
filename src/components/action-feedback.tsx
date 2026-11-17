export function ActionFeedback({params}:{params:Record<string,string>}){
 return <>{params.erreur&&<p role="alert" className="notice error">{params.erreur}</p>}{params.succes&&<p role="status" className="notice success">L’opération a été enregistrée.</p>}</>;
}
