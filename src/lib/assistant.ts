import type { Role } from './types';

export const assistantModes = ['assistant', 'redaction', 'traduction'] as const;
export type AssistantMode = typeof assistantModes[number];

export const languageNames: Record<string, string> = {
  fr: 'français', en: 'anglais', de: 'allemand', es: 'espagnol', it: 'italien', pt: 'portugais',
};

export function assistantConfig(role: Role) {
  const roles = (process.env.SIRH_AI_ROLES || 'RH_ADMIN').split(',').map(value => value.trim());
  const key = process.env.SIRH_AI_TOKEN;
  const model = process.env.SIRH_AI_MODEL;
  if (!roles.includes(role) || !process.env.SIRH_AI_ENDPOINT || !key || !model) return null;
  try {
    const url = new URL(process.env.SIRH_AI_ENDPOINT);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return { endpoint: url.href, key, model };
  } catch {
    return null;
  }
}
