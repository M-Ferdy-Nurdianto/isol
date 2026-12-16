import { useState, useEffect } from 'react'
import KSFooter from '../KSFooter'
import api from '../../lib/api'

let _cachedFooterConfig = null

export default function FooterWithConfig() {
  const [config, setConfig] = useState(() => _cachedFooterConfig || {})

  useEffect(() => {
    if (_cachedFooterConfig) return
    let alive = true
    api.get('/config').then((res) => {
      if (!alive) return
      const rawCfg = res.data?.data || {}
      const parsed = {}
      Object.keys(rawCfg).forEach((key) => {
        try { parsed[key] = JSON.parse(rawCfg[key]) } catch { parsed[key] = rawCfg[key] }
      })
      _cachedFooterConfig = parsed
      setConfig(parsed)
    }).catch(() => {})
    return () => { alive = false }
  }, [])

  return <KSFooter config={config} />
}
