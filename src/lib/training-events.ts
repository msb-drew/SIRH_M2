import {cache} from 'react';import {identity} from './auth';import {readPages} from './read-pages';
export const trainingEvents=cache(async(keys:string)=>{if(!keys)return [];const {client}=await identity();return readPages((from,to)=>client.from('training_enrollment_events').select('*').in('enrollment_id',keys.split(',')).order('id').range(from,to));});
