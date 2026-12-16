import React from 'react'
import ResetPasswordPageDesktop from '../../desktop/pages/ResetPasswordPageDesktop'
import '../styles/mobile.css'

export default function ResetPasswordPageMobile(props) {
  return (
    <div className="mobile-app-root">
      <ResetPasswordPageDesktop {...props} />
    </div>
  )
}
