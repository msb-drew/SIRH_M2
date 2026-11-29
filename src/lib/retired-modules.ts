/** Retire the interface and its actions without deleting historical records. */
export function retiredPath(path:string){let decoded=path;try{decoded=decodeURIComponent(path)}catch{/* Invalid paths are rejected by routing. */}return ['/reporting/fidelisation','/entretiens','/applications-rh','/sante-au-travail','/api/entretiens-export','/api/health-requests'].some(prefix=>decoded===prefix||decoded.startsWith(prefix+'/'));}
export const retiredOperations=new Set(['campaign','review_schedule','review_employee','review_manager','review_sign','objective','potential','feedback_request','feedback_answer','wish','wish_decision']);
export function activeModuleRow<T extends {href?:string|null}>(row:T){return !row.href||!retiredPath(row.href.split('?')[0]);}
