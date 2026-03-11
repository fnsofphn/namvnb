import { storageService } from '@/services/storageService';

/**
 * Helper utility for uploading images to Supabase Storage.
 * This wraps the storageService for convenience.
 * 
 * @param bucket The name of the storage bucket
 * @param path The path/filename to save as
 * @param file The File object to upload
 * @returns The public URL of the uploaded image
 */
export const uploadImage = async (bucket: string, path: string, file: File): Promise<string> => {
  return await storageService.uploadFile(bucket, path, file);
};
