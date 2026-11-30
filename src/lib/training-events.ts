import {planningPeriodsEnabled} from './planning-periods';
import {cache} from 'react';import {identity} from './auth';import {readPages} from './read-pages';
import type {TrainingProgressEvent} from './training-progress';
type EnrollmentEvent=TrainingProgressEvent&{enrollment_id:string};
export const trainingEvents=cache(async(keys:string):Promise<EnrollmentEvent[]>=>{if(!keys)return [];const {client}=await identity();return await readPages((from,to)=>client.from('training_enrollment_events').select('id,enrollment_id,from_status,to_status,created_at,reason'+(planningPeriodsEnabled()?',event_kind':'')).in('enrollment_id',keys.split(',')).order('id').range(from,to)) as EnrollmentEvent[];});
