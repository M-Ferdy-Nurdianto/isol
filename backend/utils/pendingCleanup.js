import { supabase } from '../config/supabase.js'

const PENDING_TTL_MS = 24 * 60 * 60 * 1000
const CLEANUP_THROTTLE_MS = 5 * 60 * 1000

let lastCleanupAt = 0
let inFlightCleanup = null

export const isPendingExpired = (user) => {
  if (!user || user.is_verified !== false) return false
  const refTime = new Date(user.updated_at || user.created_at || 0).getTime()
  if (!Number.isFinite(refTime) || refTime <= 0) return false
  return Date.now() - refTime >= PENDING_TTL_MS
}

export const cleanupExpiredPendingUsers = async ({ force = false } = {}) => {
  const now = Date.now()
  if (!force && now - lastCleanupAt < CLEANUP_THROTTLE_MS) {
    return { skipped: true }
  }
  if (inFlightCleanup) return inFlightCleanup

  inFlightCleanup = (async () => {
    try {
      const cutoffIso = new Date(Date.now() - PENDING_TTL_MS).toISOString()
      const { data: expiredRows, error: fetchErr } = await supabase
        .from('users')
        .select('id, email, updated_at, created_at')
        .eq('is_verified', false)
        .lt('created_at', cutoffIso)

      if (fetchErr || !Array.isArray(expiredRows) || expiredRows.length === 0) {
        lastCleanupAt = Date.now()
        return { deleted: 0 }
      }

      const idsToDelete = expiredRows
        .filter((row) => isPendingExpired({ ...row, is_verified: false }))
        .map((row) => row.id)

      if (idsToDelete.length === 0) {
        lastCleanupAt = Date.now()
        return { deleted: 0 }
      }

      const emailsToDelete = expiredRows
        .filter((row) => idsToDelete.includes(row.id))
        .map((row) => row.email)
        .filter(Boolean)

      const { error: deleteErr } = await supabase
        .from('users')
        .delete()
        .in('id', idsToDelete)
        .eq('is_verified', false)

      if (deleteErr) {
        console.warn('[Pending Cleanup] Delete error:', deleteErr.message)
        return { deleted: 0, error: deleteErr.message }
      }

      if (emailsToDelete.length > 0) {
        await supabase.from('otp_verifications').delete().in('email', emailsToDelete)
      }

      lastCleanupAt = Date.now()
      return { deleted: idsToDelete.length }
    } catch (err) {
      console.warn('[Pending Cleanup] Error:', err.message)
      return { deleted: 0, error: err.message }
    } finally {
      inFlightCleanup = null
    }
  })()

  return inFlightCleanup
}
