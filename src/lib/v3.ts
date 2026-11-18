export function v3Enabled(){return process.env.SIRH_V3_ENABLED==='true'&&process.env.NEXT_PUBLIC_SUPABASE_URL==='https://edlhjlnxtmagrsogoppa.supabase.co';}
export const v3Tables=['job_requests','candidate_retention','message_history','referrals','planning_events','meal_allocations','absence_corrections','payroll_items','payroll_transmissions','notifications'] as const;
