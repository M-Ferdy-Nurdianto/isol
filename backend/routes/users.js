import express from 'express'
import jwt from 'jsonwebtoken'
import { supabase } from '../config/supabase.js'
import { authMiddleware, requireAdmin } from '../middleware/auth.js'
import { JWT_SECRET } from '../config/jwt.js'
import { getFrontendBaseUrl } from '../utils/url.js'
import { cleanupExpiredPendingUsers } from '../utils/pendingCleanup.js'

const router = express.Router()

export const sanitizeSearchInput = (input) => {
  if (typeof input !== 'string') return ''
  return input.replace(/[\\%_,()\/]/g, '').trim()
}

const formatFanCode = (fanId) => {
  if (fanId === null || fanId === undefined || isNaN(fanId)) return '-'
  return String(fanId).padStart(4, '0')
}

router.get('/search', authMiddleware, async (req, res) => {
  try {
    const rawQuery = req.query.q || ''
    const sanitized = sanitizeSearchInput(rawQuery)

    if (sanitized.length < 2) {
      return res.json({
        success: true,
        data: []
      })
    }

    const cleanLower = sanitized.toLowerCase()
    const isNumeric = /^\d+$/.test(sanitized)
    const cleanNum = isNumeric ? parseInt(sanitized, 10) : null

    try {
      const { data: rpcData, error: rpcError } = await supabase.rpc('search_fan_accounts', {
        search_query: sanitized,
        max_limit: 10
      })

      if (!rpcError && Array.isArray(rpcData)) {
        const formatted = rpcData.map(u => ({
          id: u.id,
          fan_id: u.fan_id,
          fan_code: formatFanCode(u.fan_id),
          nama: u.nama,
          email: u.email,
          whatsapp: u.whatsapp,
          instagram: u.instagram,
          image_url: u.image_url
        }))

        res.set('Cache-Control', 'private, max-age=30')
        return res.json({
          success: true,
          data: formatted,
          source: 'rpc'
        })
      }
    } catch (rpcCatchErr) {
      console.warn('[Users Search] RPC search_fan_accounts not available, falling back to direct query:', rpcCatchErr.message)
    }

    let query = supabase
      .from('users')
      .select('id, fan_id, nama, email, whatsapp, instagram, image_url')
      .limit(10)

    if (isNumeric) {
      query = query.or(`fan_id.eq.${cleanNum},nama.ilike.%${sanitized}%`)
    } else if (sanitized.includes('@')) {
      query = query.or(`email.ilike.${sanitized},nama.ilike.%${sanitized}%`)
    } else {
      query = query.or(`nama.ilike.%${sanitized}%`)
    }

    const { data: users, error } = await query

    if (error) {
      console.error('[Users Search] Query error:', error)
      return res.status(500).json({ error: 'Gagal mencari akun fan' })
    }

    const prioritized = (users || []).map(u => {
      const fanCode = formatFanCode(u.fan_id)
      const uNamaLower = (u.nama || '').toLowerCase()
      const uEmailLower = (u.email || '').toLowerCase()

      let priority = 7
      if (isNumeric && u.fan_id === cleanNum) {
        priority = 1
      } else if (fanCode === sanitized || String(u.fan_id) === sanitized) {
        priority = 1
      } else if (isNumeric && String(u.fan_id).startsWith(sanitized)) {
        priority = 2
      } else if (fanCode.startsWith(sanitized)) {
        priority = 2
      } else if (uEmailLower === cleanLower) {
        priority = 3
      } else if (uNamaLower === cleanLower) {
        priority = 4
      } else if (uNamaLower.startsWith(cleanLower)) {
        priority = 5
      } else if (uNamaLower.includes(cleanLower)) {
        priority = 6
      }

      return {
        id: u.id,
        fan_id: u.fan_id,
        fan_code: fanCode,
        nama: u.nama,
        email: u.email,
        whatsapp: u.whatsapp,
        instagram: u.instagram,
        image_url: u.image_url,
        _priority: priority
      }
    })

    prioritized.sort((a, b) => {
      if (a._priority !== b._priority) return a._priority - b._priority
      return a.nama.localeCompare(b.nama)
    })

    const finalResults = prioritized.slice(0, 10).map(({ _priority, ...rest }) => rest)

    res.set('Cache-Control', 'private, max-age=30')
    return res.json({
      success: true,
      data: finalResults,
      source: 'direct'
    })
  } catch (err) {
    console.error('[Users Search] Server error:', err)
    return res.status(500).json({ error: 'Terjadi kesalahan server saat mencari akun' })
  }
})

router.get('/', authMiddleware, async (req, res) => {
  try {
    await cleanupExpiredPendingUsers()
    const search = sanitizeSearchInput(req.query.search || '')
    const statusFilter = req.query.status || 'all'
    const limit = Math.min(parseInt(req.query.limit || '50', 10), 100)
    const page = Math.max(parseInt(req.query.page || '1', 10), 1)
    const offset = (page - 1) * limit

    let query = supabase
      .from('users')
      .select('id, fan_id, nama, email, whatsapp, instagram, image_url, is_verified, verified_at, created_at', { count: 'exact' })
      .order('is_verified', { ascending: true })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (statusFilter === 'pending') {
      query = query.eq('is_verified', false)
    } else if (statusFilter === 'verified') {
      query = query.eq('is_verified', true)
    }

    if (search) {
      const isNum = /^\d+$/.test(search)
      if (isNum) {
        query = query.or(`fan_id.eq.${parseInt(search, 10)},nama.ilike.%${search}%`)
      } else {
        query = query.or(`nama.ilike.%${search}%,email.ilike.%${search}%`)
      }
    }

    const [{ data: users, count, error }, { count: pendingCount }] = await Promise.all([
      query,
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('is_verified', false)
    ])

    if (error) {
      console.error('[Users List] Query error:', error)
      return res.status(500).json({ error: 'Gagal memuat daftar akun user' })
    }

    const formatted = (users || []).map(u => ({
      ...u,
      fan_code: formatFanCode(u.fan_id),
      is_verified: u.is_verified !== false
    }))

    return res.json({
      success: true,
      data: formatted,
      total: count || 0,
      pendingCount: pendingCount || 0,
      page,
      limit
    })
  } catch (err) {
    console.error('[Users List] Server error:', err)
    return res.status(500).json({ error: 'Terjadi kesalahan server saat memuat akun' })
  }
})

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ error: 'ID user tidak valid' })
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, fan_id, nama, email, whatsapp, instagram, image_url, is_verified, verified_at, created_at, role')
      .eq('id', id)
      .single()

    if (error || !user) {
      return res.status(404).json({ error: 'Akun user tidak ditemukan' })
    }

    return res.json({
      success: true,
      data: {
        ...user,
        fan_code: formatFanCode(user.fan_id),
        is_verified: user.is_verified !== false
      }
    })
  } catch (err) {
    console.error('[User Detail] Server error:', err)
    return res.status(500).json({ error: 'Terjadi kesalahan server saat memuat akun' })
  }
})

router.post('/:id/verify', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ error: 'ID user tidak valid' })
    }

    const nowIso = new Date().toISOString()
    const { data: updated, error } = await supabase
      .from('users')
      .update({
        is_verified: true,
        verified_at: nowIso,
        updated_at: nowIso
      })
      .eq('id', id)
      .select('id, fan_id, nama, email, whatsapp, instagram, image_url, is_verified, verified_at, created_at, role')
      .single()

    if (error || !updated) {
      return res.status(404).json({ error: 'Akun user tidak ditemukan' })
    }

    return res.json({
      success: true,
      message: `Akun ${updated.nama} berhasil diverifikasi.`,
      data: {
        ...updated,
        fan_code: formatFanCode(updated.fan_id),
        is_verified: true
      }
    })
  } catch (err) {
    console.error('[User Verify] Server error:', err)
    return res.status(500).json({ error: 'Gagal memverifikasi akun user' })
  }
})

router.post('/:id/magic-link', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ error: 'ID user tidak valid' })
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, fan_id, nama, email, is_verified')
      .eq('id', id)
      .single()

    if (error || !user) {
      return res.status(404).json({ error: 'Akun user tidak ditemukan' })
    }

    if (user.is_verified === false) {
      const nowIso = new Date().toISOString()
      await supabase
        .from('users')
        .update({ is_verified: true, verified_at: nowIso, updated_at: nowIso })
        .eq('id', user.id)
    }

    const magicToken = jwt.sign(
      { id: user.id, email: user.email, purpose: 'magic_login' },
      JWT_SECRET,
      { expiresIn: '30d' }
    )
    const magicLink = `${getFrontendBaseUrl(req)}/magic-login?token=${magicToken}`

    return res.json({
      success: true,
      magicLink,
      expiresInDays: 30
    })
  } catch (err) {
    console.error('[User Magic Link] Server error:', err)
    return res.status(500).json({ error: 'Gagal membuat link magic login' })
  }
})

export default router

