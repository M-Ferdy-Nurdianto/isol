import express from 'express'
import multer from 'multer'
import sharp from 'sharp'
import crypto from 'crypto'
import { uploadToSupabaseStorage } from '../config/googleDrive.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// Configure multer for memory storage (max 10MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit (before compression)
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  }
})

// Multer error handler middleware
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Ukuran file terlalu besar. Maksimal 10MB.' })
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` })
  } else if (err) {
    return res.status(400).json({ error: err.message })
  }
  next()
}

// POST: Upload payment proof to Supabase Storage with auto-compression
router.post('/payment-proof', upload.single('file'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded. Please select an image file.',
        debug: {
          contentType: req.headers['content-type'],
          bodyKeys: Object.keys(req.body || {})
        }
      })
    }

    console.log('[Upload] Original file:', {
      name: req.file.originalname,
      size: `${(req.file.size / 1024).toFixed(2)} KB`,
      mimetype: req.file.mimetype
    })

    let compressedBuffer = req.file.buffer
    let mimeType = 'image/webp'
    let ext = 'webp'

    try {
      compressedBuffer = await sharp(req.file.buffer)
        .resize(1920, 1920, { // Max 1920x1920, maintain aspect ratio
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 85 })
        .toBuffer()

      console.log('[Upload] Compressed:', {
        originalSize: `${(req.file.size / 1024).toFixed(2)} KB`,
        compressedSize: `${(compressedBuffer.length / 1024).toFixed(2)} KB`,
        reduction: `${(((req.file.size - compressedBuffer.length) / req.file.size) * 100).toFixed(1)}%`
      })
    } catch (sharpErr) {
      console.warn('[Upload Payment Proof] Sharp conversion warning, falling back to original:', sharpErr.message)
      mimeType = req.file.mimetype || 'image/jpeg'
      ext = req.file.mimetype?.split('/')[1] || 'jpg'
    }

    const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
    const fileName = `payment_${Date.now()}_${sanitizedName}.${ext}`
    const result = await uploadToSupabaseStorage(
      compressedBuffer,
      fileName,
      mimeType,
      'payment-proofs'
    )

    res.json({
      success: true,
      url: result.url,
      data: {
        fileId: result.fileId,
        url: result.url,
        originalSize: req.file.size,
        compressedSize: compressedBuffer.length
      }
    })
  } catch (error) {
    console.error('Error uploading file:', error)
    res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    })
  }
})

// POST: Upload merch image to Supabase Storage with auto-compression (Admin)
router.post('/merch-image', authMiddleware, upload.single('file'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' })
    }

    console.log('[Upload] Merch image upload:', {
      name: req.file.originalname,
      size: `${(req.file.size / 1024).toFixed(2)} KB`,
      mimetype: req.file.mimetype
    })

    // Compress image to WebP
    const compressedBuffer = await sharp(req.file.buffer)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer()

    console.log('[Upload] Merch image compressed:', {
      originalSize: `${(req.file.size / 1024).toFixed(2)} KB`,
      compressedSize: `${(compressedBuffer.length / 1024).toFixed(2)} KB`,
    })

    const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
    const fileName = `merch_${Date.now()}_${sanitizedName}.webp`
    const result = await uploadToSupabaseStorage(
      compressedBuffer,
      fileName,
      'image/webp',
      'products'
    )

    res.json({
      success: true,
      data: { url: result.url }
    })
  } catch (error) {
    console.error('Error uploading merch image:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST: Upload member avatar or gallery image to Supabase Storage with auto-compression (Admin)
router.post('/member-image', authMiddleware, upload.single('file'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' })
    }

    const validTypes = ['gallery', 'avatars', 'shop', 'banner', 'about', 'hero', 'silhouette']
    const type = validTypes.includes(req.query.type) ? req.query.type : 'avatars'

    // Smart auto-crop and conversion to exact target aspect ratios
    let sharpPipeline = sharp(req.file.buffer)

    if (type === 'shop' || type === 'gallery') {
      // 3:4 Vertical portrait auto-crop focused on top/face for Cheki cards & gallery
      sharpPipeline = sharpPipeline.resize(750, 1000, {
        fit: 'cover',
        position: 'top'
      })
    } else if (type === 'hero' || type === 'silhouette') {
      // High-res hero / silhouette portrait optimization (1000x1500 max)
      sharpPipeline = sharpPipeline.resize(1000, 1500, {
        fit: 'inside',
        withoutEnlargement: true
      })
    } else if (type === 'banner' || type === 'about') {
      // 16:9 Landscape auto-crop for group cover banner
      sharpPipeline = sharpPipeline.resize(1200, 675, {
        fit: 'cover',
        position: 'center'
      })
    } else {
      // 3:4 Vertical portrait auto-crop for member profile avatar
      sharpPipeline = sharpPipeline.resize(750, 1000, {
        fit: 'cover',
        position: 'top'
      })
    }

    const compressedBuffer = await sharpPipeline
      .webp({ quality: 85 })
      .toBuffer()

    const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
    const fileName = `${type}/${Date.now()}_${sanitizedName}.webp`
    const result = await uploadToSupabaseStorage(
      compressedBuffer,
      fileName,
      'image/webp',
      'members'
    )

    res.json({
      success: true,
      data: { url: result.url }
    })
  } catch (error) {
    console.error('Error uploading member image:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST: Upload fan user avatar or banner to Supabase Storage with auto-compression (Authenticated)
router.post('/fan-image', authMiddleware, upload.single('file'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' })
    }

    const type = req.query.type === 'banner' ? 'banner' : 'avatar'

    // Auto-crop and convert to WebP
    let sharpPipeline = sharp(req.file.buffer)

    if (type === 'banner') {
      // 3:1 Wide Banner (1500x500) matching /profile cover header
      sharpPipeline = sharpPipeline.resize(1500, 500, {
        fit: 'cover',
        position: 'center'
      })
    } else {
      // 1:1 Avatar
      sharpPipeline = sharpPipeline.resize(500, 500, {
        fit: 'cover',
        position: 'center'
      })
    }

    const compressedBuffer = await sharpPipeline
      .webp({ quality: 85 })
      .toBuffer()

    const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
    const fileName = `${type}/${Date.now()}_${sanitizedName}.webp`
    const result = await uploadToSupabaseStorage(
      compressedBuffer,
      fileName,
      'image/webp',
      'fans' // Store in a 'fans' bucket
    )

    res.json({
      success: true,
      data: { url: result.url }
    })
  } catch (error) {
    console.error('Error uploading fan image:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST: Upload music cover to Supabase Storage with auto-compression (Admin)
router.post('/music-cover', authMiddleware, upload.single('file'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' })
    }

    // Compress image to WebP 1:1 Square
    const compressedBuffer = await sharp(req.file.buffer)
      .resize(800, 800, { fit: 'cover', position: 'center' })
      .webp({ quality: 85 })
      .toBuffer()

    const sanitizedName = req.file.originalname.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
    const fileName = `cover_${Date.now()}_${sanitizedName}.webp`
    // Uploading to a 'media' or 'public' bucket. Let's use 'media'
    const result = await uploadToSupabaseStorage(
      compressedBuffer,
      fileName,
      'image/webp',
      'media'
    )

    res.json({
      success: true,
      data: { url: result.url }
    })
  } catch (error) {
    console.error('Error uploading music cover:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST: Upload QRIS image to Supabase Storage (Admin)
router.post('/qris-image', authMiddleware, upload.single('file'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' })
    }

    let compressedBuffer = req.file.buffer
    let mimeType = 'image/webp'
    let ext = 'webp'

    try {
      compressedBuffer = await sharp(req.file.buffer)
        .resize(1000, 1000, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer()
    } catch (sharpErr) {
      console.warn('[Upload QRIS] Sharp conversion warning, falling back to original:', sharpErr.message)
      mimeType = req.file.mimetype || 'image/png'
      ext = req.file.mimetype?.split('/')[1] || 'png'
    }

    const fileName = `qris/qris_${Date.now()}.${ext}`
    const result = await uploadToSupabaseStorage(
      compressedBuffer,
      fileName,
      mimeType,
      'media'
    )

    res.json({ success: true, data: { url: result.url } })
  } catch (error) {
    console.error('Error uploading QRIS image:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router
