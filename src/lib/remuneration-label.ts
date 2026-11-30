/** The stored numeric field is shared; its business meaning follows the contract. */
export function monthlyPayLabel(contract:string){return contract==='Stage'?'Gratification mensuelle':contract==='Freelance'?'Honoraires mensuels de référence':'Rémunération brute mensuelle';}
