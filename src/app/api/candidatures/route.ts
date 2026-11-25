import { NextRequest } from 'next/server';
import { identity } from '@/lib/auth';
import { isSameOrigin, redirectAfterPost } from '@/lib/http';

function readText(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return new Response('Origine refusée', { status: 403 });
  }
  const { client, user } = await identity();
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 4_300_000) return new Response('Pièces jointes trop volumineuses', { status: 413 });

  const form = await request.formData();
  const offerId = readText(form, 'job');
  const method = readText(form, 'method');
  const back = new URL('/recrutement', request.url);
  if (/^[0-9a-f-]{36}$/.test(offerId)) back.searchParams.set('job', offerId);
  const fail = (message: string) => {
    back.searchParams.set('drawer', method === 'Cooptation' ? 'coopter' : 'postuler');
    back.searchParams.set('erreur', message);
    return redirectAfterPost(back);
  };
  if (!back.searchParams.has('job') || !['Candidature', 'Cooptation'].includes(method)) return fail('Offre ou démarche invalide.');
  if (method === 'Cooptation' && readText(form, 'consent') !== 'oui') return fail('Confirmez l’accord de la personne cooptée.');

  const files = [form.get('cv'), form.get('letter')].map(value => value instanceof File && value.size ? value : null);
  if (!files[0] || files.reduce((size, file) => size + (file?.size || 0), 0) > 4_000_000) {
    return fail('Ajoutez un CV PDF. Le poids total des pièces jointes est limité à 4 Mo.');
  }

  const documents = await Promise.all(files.map(file => file?.arrayBuffer()));
  if (documents.some(bytes => bytes && new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-')) {
    return fail('Les pièces jointes doivent être au format PDF.');
  }

  const { data: offer, error: offerError } = await client.from('jobs').select('status').eq('id', offerId).maybeSingle();
  if (offerError || offer?.status !== 'Publiée') return fail('Cette offre ne reçoit plus de candidatures.');

  const paths = [null, null] as [string | null, string | null];
  const cleanup = async () => {
    const unattached = paths.filter((path): path is string => Boolean(path));
    if (unattached.length) await client.storage.from('sirh-documents').remove(unattached);
  };
  for (const [index, bytes] of documents.entries()) {
    if (!bytes) continue;
    const path = 'candidatures/' + user.id + '/' + crypto.randomUUID() + '.pdf';
    const { error } = await client.storage.from('sirh-documents').upload(path, bytes, { contentType: 'application/pdf' });
    if (error) {
      await cleanup();
      return fail('Une pièce jointe n’a pas pu être chargée. Réessayez.');
    }
    paths[index] = path;
  }
  const { error } = await client.rpc('submit_internal_application', {
    offer_id: offerId, method, first_name: readText(form, 'prenom'), last_name: readText(form, 'nom'),
    contact_email: readText(form, 'email'), motivation_text: readText(form, 'motivation'),
    cv_path: paths[0], letter_path: paths[1], candidate_consent: readText(form, 'consent') === 'oui',
  });
  if (error) {
    await cleanup();
    return fail(error.message);
  }
  back.searchParams.set('succes', '1');
  return redirectAfterPost(back);
}
