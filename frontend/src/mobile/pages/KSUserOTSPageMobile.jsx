import React from 'react'
import KSUserOTSPageDesktop from '../../desktop/pages/KSUserOTSPageDesktop'
import '../styles/mobile.css'

export default function KSUserOTSPageMobile(props) {
  return (
    <div className="mobile-app-root">
      <KSUserOTSPageDesktop {...props} />
    </div>
  )
}
