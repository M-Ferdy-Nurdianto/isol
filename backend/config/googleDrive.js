import { supabase } from './supabase.js'

export const uploadToSupabaseStorage = async (fileBuffer, fileName, mimeType, bucketName = 'payment-proofs') => {
  try {
    let { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileBuffer, {
        contentType: mimeType,
        upsert: true
      })

    if (error && (error.statusCode === '404' || error.message?.includes('Bucket not found') || error.code === 'NoSuchBucket')) {
      console.warn(`[Storage] Bucket '${bucketName}' not found. Automatically creating public bucket...`)
      await supabase.storage.createBucket(bucketName, { public: true })
      const retryResult = await supabase.storage
        .from(bucketName)
        .upload(fileName, fileBuffer, {
          contentType: mimeType,
          upsert: true
        })
      data = retryResult.data
      error = retryResult.error
    }

    if (error) {
      throw error
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName)

    return {
      fileId: data.path,
      url: publicUrlData.publicUrl
    }
  } catch (error) {
    console.error('Error uploading to Supabase Storage:', error)
    throw error
  }
}
