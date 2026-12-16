import React from 'react'
import AdminLoginDesktop from '../../desktop/pages/AdminLoginDesktop'
import '../styles/mobile.css'

export default function AdminLoginMobile(props) {
  return (
    <div className="mobile-app-root">
      <AdminLoginDesktop {...props} />
    </div>
  )
}
