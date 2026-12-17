import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const MaintenanceContext = createContext({
  isMaintenance: false,
  maintenanceMessage: '',
  maintenanceEstimatedEnd: '',
  loading: false,
  refreshConfig: () => {}
})

export const MaintenanceProvider = ({ children }) => {
  const [isMaintenance, setIsMaintenance] = useState(() => {
    try {
      return sessionStorage.getItem('ks_maintenance_mode') === 'true'
    } catch {
      return false
    }
  })
  const [maintenanceMessage, setMaintenanceMessage] = useState('')
  const [maintenanceEstimatedEnd, setMaintenanceEstimatedEnd] = useState('')
  const [loading] = useState(false)

  const applyConfigData = (data) => {
    if (!data) return
    const isMt = data.maintenance_mode === 'true' || data.maintenance_mode === true
    setIsMaintenance(isMt)
    try {
      sessionStorage.setItem('ks_maintenance_mode', isMt ? 'true' : 'false')
    } catch {}
    if (data.maintenance_message !== undefined) {
      setMaintenanceMessage(data.maintenance_message || '')
    }
    if (data.maintenance_estimated_end !== undefined) {
      setMaintenanceEstimatedEnd(data.maintenance_estimated_end || '')
    }
  }

  const fetchConfig = async () => {
    try {
      const res = await api.get('/config')
      if (res.data?.success && res.data?.data) {
        applyConfigData(res.data.data)
      }
    } catch (err) {
      console.error('[MaintenanceContext] Error fetching config:', err)
    }
  }

  useEffect(() => {
    fetchConfig()

    let isMounted = true
    let activeSupabase = null
    let channel = null

    const timer = setTimeout(() => {
      import('../lib/supabase').then(({ supabase }) => {
        if (!isMounted || !supabase) return
        activeSupabase = supabase
        try {
          channel = supabase
            .channel('public:config:maintenance')
            .on(
              'postgres_changes',
              { event: '*', schema: 'public', table: 'config' },
              (payload) => {
                const item = payload.new
                if (item && item.key) {
                  if (item.key === 'maintenance_mode') {
                    const isMt = item.value === 'true' || item.value === true
                    setIsMaintenance(isMt)
                    try {
                      sessionStorage.setItem('ks_maintenance_mode', isMt ? 'true' : 'false')
                    } catch {}
                  } else if (item.key === 'maintenance_message') {
                    setMaintenanceMessage(item.value || '')
                  } else if (item.key === 'maintenance_estimated_end') {
                    setMaintenanceEstimatedEnd(item.value || '')
                  }
                } else {
                  fetchConfig()
                }
              }
            )
            .subscribe()
        } catch (err) {
          console.error('[MaintenanceContext] Realtime subscription error:', err)
        }
      }).catch(() => {})
    }, 1500)

    return () => {
      isMounted = false
      clearTimeout(timer)
      if (activeSupabase && channel) {
        activeSupabase.removeChannel(channel)
      }
    }
  }, [])

  return (
    <MaintenanceContext.Provider
      value={{
        isMaintenance,
        maintenanceMessage,
        maintenanceEstimatedEnd,
        loading,
        refreshConfig: fetchConfig
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  )
}

export const useMaintenance = () => useContext(MaintenanceContext)
export default MaintenanceContext
