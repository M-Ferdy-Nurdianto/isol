import express from 'express'
import { supabase } from '../config/supabase.js'
import { authMiddleware } from '../middleware/auth.js'
import { cachePublic } from '../middleware/cache.js'

const router = express.Router()

router.get('/', cachePublic({ sMaxAge: 300, maxAge: 60, staleWhileRevalidate: 120 }), async (req, res) => {
  try {
    const { available } = req.query
    let query = supabase
      .from('merchandise')
      .select('*')
      .order('urutan', { ascending: true })
      .order('created_at', { ascending: false })

    if (available === 'true') {
      query = query.eq('available', true)
    }

    const { data, error } = await query
    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    console.error('Error fetching merchandise:', error)
    res.status(500).json({ error: error.message })
  }
})

router.get('/:id', cachePublic({ sMaxAge: 300, maxAge: 60, staleWhileRevalidate: 120 }), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('merchandise')
      .select('*')
      .eq('id', req.params.id)
      .single()

    if (error) throw error
    res.json({ success: true, data })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { nama, deskripsi, harga, stok, gambar_url, available, urutan, sizes, size_prices, size_chart_urls, kategori } = req.body

    if (!nama || !harga) {
      return res.status(400).json({ error: 'Nama dan harga wajib diisi' })
    }

    const sanitizedSizePrices = {}
    if (size_prices && typeof size_prices === 'object' && !Array.isArray(size_prices)) {
      Object.entries(size_prices).forEach(([sz, extra]) => {
        const val = parseInt(String(extra || 0).replace(/\D/g, ''), 10) || 0
        if (sz && val > 0) sanitizedSizePrices[sz] = val
      })
    }

    const sanitizedSizes = Array.isArray(sizes)
      ? sizes.map(s => String(s || '').trim()).filter(Boolean)
      : []
    const sanitizedSizeCharts = Array.isArray(size_chart_urls)
      ? size_chart_urls.map(u => String(u || '').trim()).filter(Boolean)
      : []

    const { data, error } = await supabase
      .from('merchandise')
      .insert({
        nama,
        deskripsi: deskripsi || null,
        harga: parseInt(harga),
        stok: parseInt(stok) || 0,
        gambar_url: gambar_url || null,
        available: available !== undefined ? available : true,
        urutan: parseInt(urutan) || 0,
        sizes: sanitizedSizes,
        size_prices: sanitizedSizePrices,
        size_chart_urls: sanitizedSizeCharts.length > 0 ? sanitizedSizeCharts : null,
        kategori: kategori || 'baju'
      })
      .select()
      .single()

    if (error) throw error
    res.json({ success: true, data })
  } catch (error) {
    console.error('Error creating merchandise:', error)
    res.status(500).json({ error: error.message })
  }
})

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { nama, deskripsi, harga, stok, gambar_url, available, urutan, sizes, size_prices, size_chart_urls, kategori } = req.body

    const updateData = {}
    if (nama !== undefined) updateData.nama = nama
    if (deskripsi !== undefined) updateData.deskripsi = deskripsi
    if (harga !== undefined) updateData.harga = parseInt(harga)
    if (stok !== undefined) updateData.stok = parseInt(stok)
    if (gambar_url !== undefined) updateData.gambar_url = gambar_url
    if (available !== undefined) updateData.available = available
    if (urutan !== undefined) updateData.urutan = parseInt(urutan)
    if (sizes !== undefined) {
      updateData.sizes = Array.isArray(sizes)
        ? sizes.map(s => String(s || '').trim()).filter(Boolean)
        : []
    }
    if (size_prices !== undefined && size_prices && typeof size_prices === 'object' && !Array.isArray(size_prices)) {
      const sanitizedSizePrices = {}
      Object.entries(size_prices).forEach(([sz, extra]) => {
        const val = parseInt(String(extra || 0).replace(/\D/g, ''), 10) || 0
        if (sz && val > 0) sanitizedSizePrices[sz] = val
      })
      updateData.size_prices = sanitizedSizePrices
    }
    if (size_chart_urls !== undefined) {
      const sanitizedSizeCharts = Array.isArray(size_chart_urls)
        ? size_chart_urls.map(u => String(u || '').trim()).filter(Boolean)
        : []
      updateData.size_chart_urls = sanitizedSizeCharts.length > 0 ? sanitizedSizeCharts : null
    }
    if (kategori !== undefined) updateData.kategori = kategori

    const { data, error } = await supabase
      .from('merchandise')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error
    res.json({ success: true, data })
  } catch (error) {
    console.error('Error updating merchandise:', error)
    res.status(500).json({ error: error.message })
  }
})

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase
      .from('merchandise')
      .delete()
      .eq('id', req.params.id)

    if (error) throw error
    res.json({ success: true, message: 'Merchandise berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting merchandise:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
