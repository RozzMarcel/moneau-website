import { supabase } from './supabase';

export const uploadFile = async (file: File, bucket: string, path: string) => {
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file);

  if (error) throw error;
};

export const deleteFile = async (bucket: string, path: string) => {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);

  if (error) throw error;
};

export const listFiles = async (bucket: string, path: string) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .list(path);

  if (error) throw error;
  return data;
};

export const getPublicUrl = (bucket: string, path: string) => {
  return supabase.storage
    .from(bucket)
    .getPublicUrl(path)
    .data.publicUrl;
};