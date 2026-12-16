import React from 'react'
import KSMusicPageDesktop from '../../desktop/pages/KSMusicPageDesktop'
import '../styles/mobile.css'

export default function KSMusicPageMobile(props) {
  return (
    <div className="mobile-app-root">
      <KSMusicPageDesktop {...props} />
    </div>
  )
}
