import React from 'react'
import KSProfilePageDesktop from '../../desktop/pages/KSProfilePageDesktop'
import '../styles/mobile.css'

export default function KSProfilePageMobile(props) {
  return (
    <div className="mobile-app-root">
      <KSProfilePageDesktop {...props} />
    </div>
  )
}
