import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'

const roleLinks = {
  patient: [
    { to: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/patient/submit-scan', label: 'Submit X-Ray', icon: '🩻' },
    { to: '/patient/appointments', label: 'Appointments', icon: '📅' },
    { to: '/patient/profile', label: 'Profile', icon: '👤' },
  ],
  doctor: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: '📋' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  ],
  radiologist: [
    { to: '/radiologist/queue', label: 'Review Queue', icon: '🔬' },
  ],
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showMobile, setShowMobile] = useState(false)

  if (!user) return null

  const links = roleLinks[user.role] || []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const roleColors = {
    admin: {bg: 'bg-warm-200', text: 'text-forest-800', dot: 'bg-terra-500'},
    doctor: {bg: 'bg-forest-100', text: 'text-forest-800', dot: 'bg-forest-500'},
    patient: {bg: 'bg-sage-100', text: 'text-forest-800', dot: 'bg-sage-600'},
    radiologist: {bg: 'bg-terra-100', text: 'text-terra-700', dot: 'bg-terra-500'},
  }
  const rc = roleColors[user.role] || roleColors.patient

  return (
    <nav className="sticky top-0 z-50 transition-all duration-300" style={{background: 'rgba(253, 250, 245, 0.85)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(90, 138, 60, 0.1)'}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group">
          <img src="/logo.png" alt="X-Link Logo" className="w-8 h-8 object-contain rounded" />
          <span className="text-xl font-display font-medium tracking-tight text-forest-800 group-hover:text-terra-700 transition-colors">X-Link</span>
        </Link>
            <div className="hidden md:flex items-center gap-1.5 ml-4">
              {links.map(link => {
                const active = location.pathname === link.to
                return (
                  <Link key={link.to} to={link.to}
                    className={`flex items-center gap-2 px-4 py-2 rounded-[14px] text-sm font-medium transition-all duration-300
                    ${active ? 'bg-sage-100 text-forest-800 shadow-sm border border-sage-200' : 'text-forest-600/80 hover:text-forest-800 hover:bg-warm-100 border border-transparent'}`}>
                    <span className="text-lg opacity-80">{link.icon}</span>
                    {link.label}
                  </Link>
                )
              })}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3.5">
              <div className="text-right">
                <p className="text-[15px] font-medium text-forest-800 tracking-tight">{user.full_name || user.email}</p>
                <span className={`inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full mt-0.5 ${rc.bg} ${rc.text} border border-black/5`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${rc.dot}`}></span>
                  {user.role}
                </span>
              </div>
              <div className="w-10 h-10 rounded-[14px] flex items-center justify-center text-warm-50 font-display font-medium text-lg bg-forest-800 shadow-sm border border-forest-900/50">
                {(user.full_name || user.email || '?')[0].toUpperCase()}
              </div>
            </div>
            <div className="w-px h-8 bg-warm-200 hidden sm:block mx-1"></div>
            <button onClick={handleLogout}
              className="px-3.5 py-2 text-sm font-medium text-forest-600/60 hover:text-terra-500 hover:bg-terra-50 rounded-[14px] transition-all duration-300 flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
            {/* Mobile menu toggle */}
            <button onClick={() => setShowMobile(!showMobile)} className="md:hidden p-2.5 rounded-[14px] hover:bg-warm-100 text-forest-800 transition-colors">
              <svg className="w-5 h-5 text-forest-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
          </div>
        </div>
        {/* Mobile menu */}
        {showMobile && (
          <div className="md:hidden py-4 border-t border-warm-200 animate-fade-up">
            <div className="flex flex-col gap-1.5">
              {links.map(link => (
                <Link key={link.to} to={link.to} onClick={() => setShowMobile(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-[15px] font-medium transition-all ${location.pathname === link.to ? 'bg-sage-100 text-forest-800 border-sage-200 border' : 'text-forest-600 hover:bg-warm-100'}`}>
                  <span className="text-xl opacity-80">{link.icon}</span> {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
