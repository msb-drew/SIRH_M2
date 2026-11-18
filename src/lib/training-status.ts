export const trainingStatus=(status:string)=>status==='Manager'?'En attente manager':status==='RH'?'En attente RH':status;
