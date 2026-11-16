// The original database must never become writable from a Preview deployment.
const productionProject = 'xhazxqssmwdvpwfjhkib';

export function isReadOnlyPreview() {
 if (process.env.SIRH_PREVIEW_READ_ONLY === 'true') return true;
 if (process.env.VERCEL_ENV !== 'preview') return false;
 const project = process.env.SIRH_TEST_SUPABASE_PROJECT_REF;
 if (process.env.SIRH_TEST_WRITES_ENABLED !== 'true' ||
     !project || !/^[a-z]{20}$/.test(project) || project === productionProject) return true;
 // Exact URL matching also rejects credentials, custom hosts and lookalike domains.
 return process.env.NEXT_PUBLIC_SUPABASE_URL !== `https://${project}.supabase.co`;
}
