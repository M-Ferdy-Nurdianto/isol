import React from 'react'
import KSAboutPageDesktop from '../../desktop/pages/KSAboutPageDesktop'
import '../styles/mobile.css'

export default function KSAboutPageMobile(props) {
  return (
    <div className="mobile-app-root">
      <KSAboutPageDesktop {...props} />
    </div>
  )
}
