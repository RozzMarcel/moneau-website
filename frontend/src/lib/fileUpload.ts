import { supabase } from './supabase';

const CATEGORIES = [
  'photos','plans','permits','quotes',
  'contracts','invoices','correspondence','administrative'
] as const;
export type Category = typeof CATEGORIES[number];

function safeName(name: string) {
  return name.replace(/[^\w.\-]+/g, '_');
}

/** Upload one file to the user-uploads bucket. */
export async function uploadFileToCategory(file: File, category: Category, projectCode = 'slot-1') {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Please sign in first');

  const path = `${projectCode}/${category}/${Date.now()}_${safeName(file.name)}`;

  const { data, error } = await supabase
    .storage
    .from('user-uploads')
    .upload(path, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false, // simpler: no UPDATE policy needed
    });

  if (error) throw error;

  const { data: signed, error: urlErr } = await supabase
    .storage
    .from('user-uploads')
    .createSignedUrl(data.path, 60 * 60); // 1 hour

  if (urlErr) throw urlErr;

  return { path: data.path, url: signed!.signedUrl };
}