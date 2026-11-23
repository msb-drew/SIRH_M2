export const visitMotifs=['Embauche','Reprise','Pré-reprise','Suivi périodique','À la demande'] as const;
export type VisitMotif=typeof visitMotifs[number];
export const visitDescriptions:Record<VisitMotif,string>={Embauche:'Organiser le suivi à l’arrivée dans l’entreprise avec le SPST.',Reprise:'Préparer une visite de reprise selon votre situation et les indications du SPST.','Pré-reprise':'Contacter personnellement le SPST pour préparer un retour. Démarche confidentielle.','Suivi périodique':'Organiser le suivi prévu pour votre situation et votre poste.','À la demande':'Solliciter personnellement le SPST. Le motif médical n’est pas demandé dans le SIRH.'};
export const privateVisit=(motif:string)=>motif==='Pré-reprise'||motif==='À la demande';
