import express from 'express'
import { supabase } from '../config/supabase.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    res.set('Pragma', 'no-cache')
    res.set('Expires', '0')
    res.set('Surrogate-Control', 'no-store')

    const { data, error } = await supabase
      .from('config')
      .select('*')

    if (error) throw error

    const config = {}
    data.forEach(item => {
      config[item.key] = item.value
    })

    res.json({ success: true, data: config })
  } catch (error) {
    console.error('Error fetching config:', error)
    res.status(500).json({ error: error.message })
  }
})

router.get('/stats', async (req, res) => {
  try {
    const [
      { count: membersCount }, 
      { count: eventsCount }, 
      { count: musicCount }
    ] = await Promise.all([
      supabase.from('members').select('*', { count: 'exact', head: true }).neq('member_id', 'group').neq('member_id', 'kohisekai'),
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('music_items').select('*', { count: 'exact', head: true }).eq('platform', 'spotify')
    ])

    res.json({
      success: true,
      data: {
        members: membersCount || 0,
        events: eventsCount || 0,
        music: musicCount || 0
      }
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ error: error.message })
  }
})

async function updateConfigHandler(req, res) {
  try {
    const updates = req.body || {}
    if (Object.prototype.hasOwnProperty.call(updates, 'news_items') && updates.news_items) {
      try {
        const parsed = typeof updates.news_items === 'string'
          ? JSON.parse(updates.news_items)
          : updates.news_items
        if (Array.isArray(parsed)) {
          const nowIso = new Date().toISOString()
          updates.news_items = JSON.stringify(parsed.map((item) => {
            if (!item || typeof item !== 'object') return item
            const { _isDraft, ...rest } = item
            return {
              ...rest,
              created_at: rest.created_at || rest.published_at || rest.date || nowIso,
            }
          }))
        }
      } catch {
      }
    }

    const entries = Object.entries(updates)

    if (entries.length === 0) {
      return res.status(400).json({ error: 'Tidak ada konfigurasi yang dikirim' })
    }

    const results = await Promise.all(entries.map(([key, value]) => {
      const normalized = value === null || value === undefined
        ? ''
        : (typeof value === 'object' ? JSON.stringify(value) : String(value))
      return supabase
        .from('config')
        .upsert({ key, value: normalized, updated_at: new Date().toISOString() }, { onConflict: 'key' })
        .select('key')
        .maybeSingle()
        .then(({ data, error }) => ({ key, data, error }))
    }))

    const failed = results.find((r) => r.error)
    if (failed) {
      console.error('Error updating config key:', failed.key, failed.error)
      return res.status(500).json({ error: `Gagal menyimpan konfigurasi "${failed.key}": ${failed.error.message}` })
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'payment_qris_payload')) {
      const { data: verifyRows, error: verifyErr } = await supabase
        .from('config')
        .select('key, value')
        .eq('key', 'payment_qris_payload')
      if (verifyErr) {
        console.error('Error verifying payment_qris_payload:', verifyErr)
      } else {
        const saved = verifyRows?.[0]?.value ?? ''
        const expected = String(updates.payment_qris_payload ?? '').trim()
        if (saved.trim() !== expected) {
          console.error('[config] payment_qris_payload verification mismatch')
          return res.status(500).json({ error: 'Payload QRIS gagal tersimpan (verifikasi database tidak cocok).' })
        }
      }
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')

    if (updates.faq_items) {
      try {
        const parsed = typeof updates.faq_items === 'string' ? JSON.parse(updates.faq_items) : updates.faq_items
        if (Array.isArray(parsed)) {
          await supabase.from('faqs').delete().neq('id', '00000000-0000-0000-0000-000000000000')
          if (parsed.length > 0) {
            const rows = parsed.map((item, idx) => ({
              tanya: item.q || item.pertanyaan || item.tanya || '',
              jawab: item.a || item.jawaban || item.jawab || '',
              urutan: idx + 1
            }))
            await supabase.from('faqs').insert(rows)
          }
        }
      } catch (syncErr) {
        console.warn('Sync faqs table warning:', syncErr.message)
      }
    }

    res.json({ success: true, message: 'Config updated' })
  } catch (error) {
    console.error('Error updating config:', error)
    res.status(500).json({ error: error.message })
  }
}

router.patch('/', authMiddleware, updateConfigHandler)
router.put('/', authMiddleware, updateConfigHandler)
router.post('/', authMiddleware, updateConfigHandler)

router.post('/reset-dummy-data', authMiddleware, async (req, res) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Akses ditolak. Peran administrator diperlukan.' })
    }

    const { confirmation } = req.body
    if (confirmation !== 'HAPUS SEMUA DATA DUMMY') {
      return res.status(400).json({
        error: 'Teks konfirmasi salah. Anda wajib mengetik persis: HAPUS SEMUA DATA DUMMY'
      })
    }

    console.log(`[Wipe DB] Initiating dummy data wipe requested by admin: ${req.user.username || req.user.id}`)

    const [
      { count: initialOrdersCount },
      { count: initialMerchOrdersCount },
      { count: initialFansCount }
    ] = await Promise.all([
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('merch_orders').select('*', { count: 'exact', head: true }),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'fan')
    ])

    const { data: fans } = await supabase
      .from('users')
      .select('id, email')
      .eq('role', 'fan')

    if (fans && fans.length > 0) {
      for (const fan of fans) {
        try {
          await supabase.auth.admin.deleteUser(fan.id)
        } catch (authErr) {
        }
      }
    }

    await supabase.from('order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('orders').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('merch_order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('merch_orders').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('user_password_resets').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('password_reset_audit_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('users').delete().eq('role', 'fan')

    const buckets = ['receipts', 'payment-proofs', 'fans']
    let purgedFilesCount = 0
    for (const bName of buckets) {
      try {
        const { data: files } = await supabase.storage.from(bName).list('', { limit: 200 })
        if (files && files.length > 0) {
          const names = files.map(f => f.name).filter(n => n && n !== '.emptyFolderPlaceholder')
          if (names.length > 0) {
            await supabase.storage.from(bName).remove(names)
            purgedFilesCount += names.length
          }
        }
      } catch (stErr) {
        console.warn(`[Wipe DB] Storage bucket ${bName} purge warning:`, stErr.message)
      }
    }

    console.log('[Wipe DB] Wipe completed successfully!')

    res.json({
      success: true,
      message: `Wipe database berhasil! Seluruh data dummy telah dibersihkan (${initialOrdersCount || 0} order cheki, ${initialMerchOrdersCount || 0} order merchandise, ${initialFansCount || 0} akun fan, ${purgedFilesCount} file storage).`,
      deleted: {
        orders: initialOrdersCount || 0,
        merchOrders: initialMerchOrdersCount || 0,
        fans: initialFansCount || 0,
        storageFiles: purgedFilesCount
      }
    })
  } catch (error) {
    console.error('[Wipe DB] Error during wipe:', error)
    res.status(500).json({ error: error.message || 'Gagal mereset database' })
  }
})

export default router
