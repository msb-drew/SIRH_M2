export function isReadOnlyPreview() {
 return process.env.SIRH_PREVIEW_READ_ONLY==='true'||process.env.VERCEL_ENV==='preview';
}
