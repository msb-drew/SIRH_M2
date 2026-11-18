/** New release is opt-in and can only run against the isolated demonstration project. */
export function actifEnabled(){return process.env.SIRH_ACTIF_ENABLED==='true'&&process.env.NEXT_PUBLIC_SUPABASE_URL==='https://edlhjlnxtmagrsogoppa.supabase.co';}
export function productName(){return actifEnabled()?'Noria RH':'SIRH M2';}
