import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../App'
import { getMyProfileApi, getMyScansApi, getMyAppointmentsApi } from '../../api'

export default function PatientDashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [scans, setScans] = useState([])
  const [appointments, setAppointments] = useState([])

  useEffect(() => {
    getMyProfileApi().then(setProfile).catch(() => {})
    getMyScansApi().then(setScans).catch(() => {})
    getMyAppointmentsApi().then(setAppointments).catch(() => {})
  }, [])

  const upcoming = appointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed')
  const lastScan = scans.length > 0 ? scans[0] : null
  const abnormalScans = scans.filter(s => s.prediction_label !== 'normal').length

  const getRiskGradient = (score) => {
    if (score > 0.75) return 'from-red-500 to-red-600'
    if (score > 0.5) return 'from-amber-500 to-orange-500'
    return 'from-emerald-500 to-teal-500'
  }

  return (
    <div className="min-h-screen bg-warm-50 relative overflow-hidden">
      {/* Organic Background Textures */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -right-[5%] w-[500px] h-[500px] rounded-full opacity-40 mix-blend-multiply filter blur-[100px]" style={{background: '#dce8d4'}}></div>
        <div className="absolute top-[40%] -left-[10%] w-[400px] h-[400px] rounded-full opacity-30 mix-blend-multiply filter blur-[120px]" style={{background: '#EFE8D6'}}></div>
      </div>

      <style>{`
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUpFade 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }
        .delay-3 { animation-delay: 0.3s; }
        .card-natural { 
          background: #FAF6ED; /* Cream */
          border: 1px solid rgba(200, 221, 184, 0.4); /* Pale Sage */
          border-radius: 28px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
        }
        .card-hover:hover { 
          transform: translateY(-4px); 
          box-shadow: 0 16px 32px -16px rgba(30, 58, 15, 0.08), inset 0 0 0 1px rgba(90, 138, 60, 0.1); 
        }
        .btn-forest {
          background: #1E3A0F;
          color: #FDFAF5;
          transition: all 0.3s ease;
        }
        .btn-forest:hover {
          background: #2d5519;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px -4px rgba(30, 58, 15, 0.2);
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        
        {/* Welcome Header */}
        <div className="animate-slide-up mb-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 p-8 rounded-[32px] overflow-hidden relative" style={{background: '#1E3A0F'}}>
            {/* Header background accents */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-sage-500 rounded-full mix-blend-screen filter blur-[60px] opacity-40"></div>
            <div className="absolute right-40 -bottom-20 w-48 h-48 bg-terra-500 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>
            
            <div className="relative z-10 text-warm-50">
              <p className="text-sage-200 text-[15px] font-medium tracking-wide mb-1">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},</p>
              <h1 className="text-3xl md:text-4xl font-display font-medium mt-1">{profile?.full_name || user?.email}</h1>
              <div className="flex items-center gap-3 mt-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-50/10 border border-warm-50/20 text-[13px] font-medium backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-sage-300 animate-pulse"></span>
                  Profile {profile?.profile_complete ? 'Complete' : 'Incomplete'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-50/10 border border-warm-50/20 text-[13px] font-medium backdrop-blur-sm">
                  {scans.length} scan{scans.length !== 1 ? 's' : ''} on record
                </span>
              </div>
            </div>
            <Link to="/patient/submit-scan"
              className="relative z-10 inline-flex items-center gap-2 px-6 py-3.5 bg-warm-50 text-forest-800 rounded-2xl font-bold shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-[15px] whitespace-nowrap">
              <svg className="w-5 h-5 text-forest-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
              Submit X-Ray
            </Link>
          </div>
        </div>

        {profile && !profile.profile_complete && (
          <div className="animate-slide-up delay-1 mb-10 bg-terra-50 border border-terra-200 rounded-[28px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-terra-100 rounded-2xl flex items-center justify-center text-2xl shadow-sm">📋</div>
              <div>
                <p className="font-display font-medium text-lg text-terra-800 mb-0.5">Complete Your Profile</p>
                <p className="text-[14px] text-terra-700/80">We need a few more details before you can submit scans.</p>
              </div>
            </div>
            <Link to="/patient/profile" className="px-6 py-3 bg-terra-600 text-warm-50 rounded-2xl font-semibold hover:bg-terra-700 transition-colors shadow-sm text-[14px] whitespace-nowrap text-center">Complete Profile →</Link>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {[
            { label: 'Total Scans', value: scans.length, icon: '🔬', color: 'bg-forest-100 text-forest-700', sublabel: `${abnormalScans} abnormal` },
            { label: 'Risk Level', value: lastScan ? `${Math.round((lastScan.risk_score || 0) * 100)}%` : 'N/A', icon: '⚡', color: lastScan?.risk_score > 0.5 ? 'bg-terra-100 text-terra-700' : 'bg-sage-100 text-sage-700', sublabel: lastScan ? lastScan.urgency_tier : 'No scans' },
            { label: 'Appointments', value: upcoming.length, icon: '📅', color: 'bg-sage-200 text-forest-800', sublabel: `${appointments.length} total` },
            { label: 'Last Scan', value: lastScan ? (lastScan.prediction_label !== 'normal' ? 'Abnormal' : 'Normal') : '—', icon: lastScan?.prediction_label !== 'normal' ? '🔴' : '🟢', color: lastScan?.prediction_label !== 'normal' ? 'bg-terra-100 text-terra-700' : 'bg-sage-100 text-sage-700', sublabel: lastScan ? new Date(lastScan.created_at).toLocaleDateString() : 'No results' },
          ].map((stat, i) => (
            <div key={stat.label} className={`animate-slide-up card-natural card-hover p-6`} style={{animationDelay: `${0.1 + i * 0.05}s`}}>
              <div className="flex items-start justify-between mb-4">
                <p className="text-[13px] font-bold tracking-[0.04em] uppercase text-forest-800/50">{stat.label}</p>
                <span className={`w-8 h-8 rounded-[10px] flex items-center justify-center text-sm ${stat.color}`}>{stat.icon}</span>
              </div>
              <p className="text-3xl font-display font-medium text-forest-900">{stat.value}</p>
              <p className="text-[13px] text-forest-600/60 mt-2 capitalize font-medium">{stat.sublabel}</p>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Recent Scans */}
          <div className="animate-slide-up delay-2 card-natural overflow-hidden flex flex-col h-full">
            <div className="flex justify-between items-center p-7 pb-4 border-b border-sage-200/50">
              <div>
                <h2 className="text-xl font-display font-medium text-forest-900">Recent Scans</h2>
                <p className="text-[13px] text-forest-600/60 mt-1">{scans.length} total scan{scans.length !== 1 ? 's' : ''}</p>
              </div>
              <Link to="/patient/submit-scan" className="text-[14px] text-forest-700 hover:text-forest-900 font-bold flex items-center gap-1.5 transition-colors bg-warm-100 px-3 py-1.5 rounded-xl">
                New <span className="text-lg leading-none">→</span>
              </Link>
            </div>
            
            <div className="flex-1 p-4">
              {scans.length === 0 ? (
                <div className="text-center py-16 px-6">
                  <div className="w-20 h-20 bg-warm-100 rounded-[24px] flex items-center justify-center mx-auto mb-5 text-4xl shadow-sm border border-warm-200">🩻</div>
                  <p className="text-forest-800 font-display font-medium text-lg">No scans yet</p>
                  <p className="text-[14px] text-forest-600/70 mt-2">Submit your first X-ray for AI analysis.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scans.slice(0, 5).map(s => (
                    <Link key={s.id} to={`/patient/scan/${s.id}`}
                      className="flex items-center justify-between p-4 rounded-[20px] hover:bg-warm-50 transition-all duration-200 group border border-transparent hover:border-sage-200">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-[14px] flex items-center justify-center text-[13px] font-bold shadow-sm ${s.prediction_label !== 'normal' ? 'bg-terra-100 text-terra-700' : 'bg-sage-200 text-forest-800'}`}>
                          {s.prediction_label !== 'normal' ? 'AB' : 'OK'}
                        </div>
                        <div>
                          <p className="text-[15px] font-bold text-forest-900 group-hover:text-forest-700 transition-colors capitalize">
                            {s.prediction_label !== 'normal' ? s.prediction_label.replace('_', ' ') : 'Normal Result'}
                          </p>
                          <p className="text-[13px] text-forest-600/60 mt-0.5">{new Date(s.created_at).toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div className="hidden sm:block">
                          <p className="text-[15px] font-bold text-forest-900 mb-1">{Math.round((s.risk_score || 0) * 100)}%</p>
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-[0.06em] border ${s.urgency_tier === 'critical' ? 'bg-terra-50 text-terra-700 border-terra-200' : s.urgency_tier === 'urgent' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-sage-50 text-forest-700 border-sage-200'}`}>
                            {s.urgency_tier}
                          </span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-warm-100 flex items-center justify-center group-hover:bg-sage-200 transition-colors">
                          <svg className="w-4 h-4 text-forest-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="animate-slide-up delay-3 card-natural overflow-hidden flex flex-col h-full bg-warm-100/50">
            <div className="flex justify-between items-center p-7 pb-4 border-b border-sage-200/50">
              <div>
                <h2 className="text-xl font-display font-medium text-forest-900">Appointments</h2>
                <p className="text-[13px] text-forest-600/60 mt-1">{upcoming.length} upcoming</p>
              </div>
              <Link to="/patient/appointments" className="text-[14px] text-forest-700 hover:text-forest-900 font-bold flex items-center gap-1.5 transition-colors bg-warm-50 px-3 py-1.5 rounded-xl border border-sage-200/50">
                View All <span className="text-lg leading-none">→</span>
              </Link>
            </div>
            
            <div className="flex-1 p-4">
              {upcoming.length === 0 ? (
                <div className="text-center py-16 px-6">
                  <div className="w-20 h-20 bg-warm-50 rounded-[24px] flex items-center justify-center mx-auto mb-5 text-4xl shadow-sm border border-warm-200">📅</div>
                  <p className="text-forest-800 font-display font-medium text-lg">No upcoming appointments</p>
                  <p className="text-[14px] text-forest-600/70 mt-2">Appointments are booked automatically after scan analysis.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcoming.slice(0, 4).map(appt => (
                    <div key={appt.id} className="p-5 rounded-[20px] bg-warm-50 border border-sage-200 hover:border-sage-300 transition-colors shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="w-12 h-12 bg-forest-800 rounded-[14px] flex items-center justify-center text-warm-50 font-display text-lg shadow-sm">
                          {appt.doctor_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-forest-900 text-[15px]">{appt.doctor_name}</p>
                          <p className="text-[13px] font-medium text-forest-600/80 capitalize mt-0.5">{appt.doctor_specialization?.replace('_', ' ')}</p>
                        </div>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-[0.06em] border ${appt.status === 'confirmed' ? 'bg-sage-100 text-forest-800 border-sage-200' : 'bg-warm-200 text-forest-600 border-warm-300'}`}>
                          {appt.status}
                        </span>
                      </div>
                      <div className="ml-16 bg-warm-100/50 rounded-xl p-3 space-y-1.5 border border-warm-200/50">
                        <p className="flex items-center gap-2 text-[13px] text-forest-800">
                          <span className="opacity-60 text-[14px]">🏥</span> {appt.clinic_name}
                        </p>
                        <p className="flex items-center gap-2 text-[13px] text-forest-800 font-medium">
                          <span className="opacity-60 text-[14px]">📅</span> {new Date(appt.scheduled_at).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})} <span className="text-forest-600/40 mx-1">•</span> {new Date(appt.scheduled_at).toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'})}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions Footer */}
        <div className="animate-slide-up delay-3 mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {to: '/patient/submit-scan', icon: '🩻', label: 'Submit New X-Ray', desc: 'Upload a chest X-ray for AI analysis'},
            {to: '/patient/appointments', icon: '📋', label: 'My Appointments', desc: 'View your appointment history'},
            {to: '/patient/profile', icon: '⚙️', label: 'Edit Profile', desc: 'Update your medical information'},
          ].map(action => (
            <Link key={action.to} to={action.to}
              className="card-natural card-hover flex items-center gap-5 p-6 group">
              <div className="w-14 h-14 bg-warm-50 rounded-[16px] flex items-center justify-center text-2xl shadow-sm border border-sage-200 group-hover:bg-sage-100 group-hover:border-sage-300 transition-all duration-300 group-hover:scale-105">
                {action.icon}
              </div>
              <div>
                <p className="font-bold text-[15px] text-forest-900 group-hover:text-forest-700 transition-colors mb-0.5">{action.label}</p>
                <p className="text-[13px] text-forest-600/70">{action.desc}</p>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </div>
  )
}
