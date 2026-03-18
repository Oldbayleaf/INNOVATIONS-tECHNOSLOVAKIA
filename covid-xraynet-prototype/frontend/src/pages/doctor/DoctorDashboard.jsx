import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../App'
import { getDoctorQueueApi } from '../../api'

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [queue, setQueue] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    getDoctorQueueApi().then(setQueue).catch(() => {})
  }, [])

  const filtered = filter === 'all' ? queue : queue.filter(a => a.urgency_tier === filter)
  const critical = queue.filter(a => a.urgency_tier === 'critical').length
  const urgent = queue.filter(a => a.urgency_tier === 'urgent').length
  const routine = queue.filter(a => a.urgency_tier === 'routine').length

  return (
    <div className="min-h-screen bg-warm-50 py-8 relative overflow-hidden">
      {/* Organic Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-25 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#C8DDB8'}}></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#EFE8D6'}}></div>

      <style>{`
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .card-natural { 
          background: #FAF6ED;
          border: 1px solid rgba(200, 221, 184, 0.4);
          border-radius: 24px;
          box-shadow: 0 10px 30px -15px rgba(30, 58, 15, 0.05);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card-natural:hover {
          transform: translateY(-2px);
          box-shadow: 0 15px 35px -10px rgba(30, 58, 15, 0.1);
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="animate-slide-up mb-8">
          <div className="rounded-[32px] p-8 sm:p-10 text-warm-50 relative overflow-hidden shadow-lg border border-forest-800"
            style={{background: 'linear-gradient(135deg, #1E3A0F 0%, #2d5519 100%)'}}>
            {/* Texture */}
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-20 filter blur-[40px] mix-blend-screen" style={{background: 'radial-gradient(circle, rgba(200,221,184,0.6), transparent)'}}></div>
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between relative z-10 gap-6">
              <div>
                <p className="text-sage-200 text-[13px] font-bold tracking-widest uppercase mb-1">Doctor's Dashboard</p>
                <h1 className="text-3xl md:text-5xl font-display font-medium tracking-tight text-warm-50">{user?.full_name || 'Doctor'}</h1>
                <p className="text-sage-100/80 text-[15px] mt-2 font-medium">{new Date().toLocaleDateString('en-US', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}</p>
              </div>
              <div className="hidden md:flex items-center gap-4">
                <div className="text-center px-8 py-4 rounded-[20px] backdrop-blur-md bg-warm-50/10 border border-warm-50/20 shadow-inner">
                  <p className="text-4xl font-display font-medium text-warm-50">{queue.length}</p>
                  <p className="text-[12px] font-bold tracking-widest text-sage-200 uppercase mt-1">Patients</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Queue', value: queue.length, icon: '📋', gradient: 'from-forest-700 to-forest-900', bg: 'bg-warm-100/50' },
            { label: 'Critical', value: critical, icon: '🚨', gradient: 'from-terra-500 to-terra-600', bg: 'bg-terra-50' },
            { label: 'Urgent', value: urgent, icon: '⚠️', gradient: 'from-amber-400 to-amber-500', bg: 'bg-amber-50' },
            { label: 'Routine', value: routine, icon: '✅', gradient: 'from-sage-500 to-sage-600', bg: 'bg-sage-50' },
          ].map((s, i) => (
            <div key={s.label} className="animate-slide-up card-natural p-6 flex flex-col justify-between" style={{animationDelay: `${i * 0.05}s`}}>
              <div className="flex items-start justify-between mb-4">
                <p className="text-[13px] font-bold uppercase tracking-widest text-forest-800/60">{s.label}</p>
                <span className={`w-10 h-10 rounded-[12px] flex items-center justify-center text-xl shadow-sm border border-warm-50/50 ${s.bg}`}>{s.icon}</span>
              </div>
              <div>
                <p className="text-4xl font-display font-medium text-forest-900">{s.value}</p>
                <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${s.gradient} mt-4`}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6 bg-warm-100/50 p-1.5 rounded-2xl border border-sage-200/50 w-fit">
          {['all', 'critical', 'urgent', 'routine'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-5 py-2.5 rounded-[12px] text-[14px] font-bold uppercase tracking-wide transition-all duration-300
              ${filter === f
                ? f === 'critical' ? 'bg-terra-600 text-warm-50 shadow-md'
                : f === 'urgent' ? 'bg-amber-500 text-warm-50 shadow-md'
                : f === 'routine' ? 'bg-sage-600 text-warm-50 shadow-md'
                : 'bg-forest-900 text-warm-50 shadow-md'
                : 'text-forest-800/60 hover:text-forest-900 hover:bg-warm-100'}`}>
              {f} <span className="opacity-80 ml-1">({f === 'all' ? queue.length : f === 'critical' ? critical : f === 'urgent' ? urgent : routine})</span>
            </button>
          ))}
        </div>

        {/* Queue */}
        {filtered.length === 0 ? (
          <div className="animate-slide-up p-12 text-center card-natural flex flex-col items-center justify-center" style={{minHeight: '300px'}}>
            <div className="w-20 h-20 bg-sage-100 rounded-[24px] flex items-center justify-center mb-5 text-4xl shadow-sm border border-sage-200">🎉</div>
            <p className="text-2xl font-display font-medium text-forest-900">Queue is clear!</p>
            <p className="text-[15px] text-forest-600/70 mt-2">There are no documented appointments matching this filter.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((appt, i) => (
              <div key={appt.id} className="animate-slide-up card-natural p-5 sm:p-6 group relative overflow-hidden" style={{animationDelay: `${0.1 + i * 0.03}s`}}>
                {/* Urgency Ambient Glow */}
                <div className={`absolute left-0 top-0 bottom-0 w-24 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none filter blur-[40px] mix-blend-multiply
                  ${appt.urgency_tier === 'critical' ? 'bg-terra-500/30' : appt.urgency_tier === 'urgent' ? 'bg-amber-500/30' : 'bg-sage-500/30'}`}></div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
                  <div className="flex items-start md:items-center gap-5 sm:gap-6 flex-1">
                    {/* Urgency indicator */}
                    <div className={`w-2 h-20 sm:h-16 rounded-full shrink-0 shadow-sm
                      ${appt.urgency_tier === 'critical' ? 'bg-terra-500 border border-terra-600/30' : 
                        appt.urgency_tier === 'urgent' ? 'bg-amber-400 border border-amber-500/30' : 
                        'bg-sage-500 border border-sage-600/30'}`}></div>

                    {/* Patient info */}
                    <div className="flex-1 w-full">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`text-[10px] px-2.5 py-1 rounded-[8px] font-bold uppercase tracking-widest border
                          ${appt.urgency_tier === 'critical' ? 'bg-terra-50 text-terra-700 border-terra-200' : 
                            appt.urgency_tier === 'urgent' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                            'bg-sage-50 text-sage-700 border-sage-200'}`}>
                          {appt.urgency_tier} TIER
                        </span>
                        <span className={`text-[10px] px-2.5 py-1 rounded-[8px] font-bold uppercase tracking-widest border ${appt.status === 'confirmed' ? 'bg-warm-100 text-forest-800 border-sage-200' : 'bg-transparent text-forest-800/50 border-sage-200/50'}`}>
                          {appt.status}
                        </span>
                        <span className="text-[12px] font-medium text-forest-800/60 ml-auto md:ml-2 bg-warm-50 px-2 py-0.5 rounded border border-sage-200/50 flex items-center gap-1.5"><span className="text-lg opacity-60">🕒</span> {new Date(appt.scheduled_at).toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'})}</span>
                      </div>
                      <p className="text-xl font-display font-medium text-forest-900 mb-2">
                        {appt.patient_name}
                        <span className="text-[14px] text-forest-600/70 font-sans ml-2">
                          {appt.patient_age ? `${appt.patient_age}y` : ''}{appt.patient_sex ? ` • ${appt.patient_sex}` : ''}
                        </span>
                      </p>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-2 bg-warm-50/50 p-2.5 rounded-xl border border-sage-100/50 w-full">
                        {appt.abnormality_probability != null && (
                          <div className="flex items-center gap-3 shrink-0 bg-warm-50 px-3 py-1.5 rounded-[10px] border border-sage-200/50 shadow-sm">
                            <span className="text-[11px] font-bold tracking-widest text-forest-800/50 uppercase">ABNORM</span>
                            <div className="w-24 bg-warm-100 rounded-full h-2 overflow-hidden border border-sage-200/30">
                              <div className={`h-full rounded-full transition-all ${appt.abnormality_probability > 0.5 ? 'bg-terra-500' : 'bg-sage-500'}`}
                                style={{width: `${appt.abnormality_probability * 100}%`}}></div>
                            </div>
                            <span className={`text-[12px] font-bold tabular-nums ${appt.abnormality_probability > 0.5 ? 'text-terra-600' : 'text-sage-600'}`}>
                              {(appt.abnormality_probability * 100).toFixed(0)}%
                            </span>
                          </div>
                        )}
                        {appt.conditions && appt.conditions.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap flex-1">
                            {appt.conditions.slice(0, 3).map(c => (
                              <span key={c} className="text-[11px] px-2 py-1 bg-amber-50/70 text-amber-800 border border-amber-200/60 rounded-[8px] font-bold whitespace-nowrap">{c}</span>
                            ))}
                            {appt.conditions.length > 3 && <span className="text-[11px] font-bold text-forest-800/40 bg-warm-100 px-2 py-1 rounded-[8px]">+{appt.conditions.length - 3}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link to={`/doctor/appointment/${appt.id}`}
                    className="w-full md:w-auto px-6 py-3.5 bg-forest-900 text-warm-50 rounded-[14px] text-[14px] font-bold text-center transition-all duration-300 hover:bg-forest-800 hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap border border-forest-800 flex items-center justify-center gap-2 group-hover:bg-forest-800 group-hover:border-forest-700">
                    Consult <span className="text-lg leading-none group-hover:translate-x-1 transition-transform">→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
