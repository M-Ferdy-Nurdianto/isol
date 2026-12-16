import React from 'react'
import KSShopPageDesktop from '../../desktop/pages/KSShopPageDesktop'
import '../styles/mobile.css'

export default function KSShopPageMobile(props) {
  return (
    <div className="mobile-app-root">
      <KSShopPageDesktop {...props} />
    </div>
  )
}
