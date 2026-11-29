import type {Role} from './types';
export const canUsePersonalHR=(role:Role)=>role==='COLLABORATEUR'||role==='MANAGER';
