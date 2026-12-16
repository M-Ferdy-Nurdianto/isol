const SESSION_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000
const LAST_ACTIVITY_KEY = 'admin_last_activity'

const isJwtExpired = (token) => {
  try {
    const parts = String(token || '').split('.')
    if (parts.length !== 3) return false
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload?.exp === 'number' && Date.now() >= payload.exp * 1000
  } catch {
    return false
  }
}

export const touchAdminSession = () => {
  if (typeof window === 'undefined') return
  localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()))
}

export const getValidAdminToken = () => {
  if (typeof window === 'undefined') return null

  const token = localStorage.getItem('admin_token')
  if (!token) return null

  if (isJwtExpired(token)) {
    logoutAdminSession()
    return null
  }

  const lastActivityStr = localStorage.getItem(LAST_ACTIVITY_KEY)
  const now = Date.now()

  if (lastActivityStr) {
    const lastActivity = parseInt(lastActivityStr, 10)
    if (!Number.isNaN(lastActivity) && (now - lastActivity > SESSION_EXPIRY_MS)) {
      logoutAdminSession()
      return null
    }
  }

  touchAdminSession()
  return token
}

export const logoutAdminSession = () => {
  if (typeof window === 'undefined') return
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_user')
  localStorage.removeItem('is_guest_mode')
  localStorage.removeItem(LAST_ACTIVITY_KEY)
}
