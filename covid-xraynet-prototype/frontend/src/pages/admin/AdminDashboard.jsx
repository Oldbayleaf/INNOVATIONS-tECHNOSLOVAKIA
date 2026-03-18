import React, { useState, useEffect } from 'react'
import { getAdminStatsApi } from '../../api'
import TrendLine from '../../components/charts/TrendLine'
import DonutChart from '../../components/charts/DonutChart'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdminStatsApi().then(d => { setStats(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-warm-50">
      <div className="text-center">
        <div className="animate-spin rounded-[16px] h-12 w-12 border-b-4 border-sage-200 border-t-4 border-t-forest-800 mx-auto"></div>
        <p className="text-forest-800/60 font-bold tracking-widest uppercase text-[11px] mt-4">Loading dashboard...</p>
      </div>
    </div>
  )
  if (!stats) return (
    <div className="min-h-screen flex items-center justify-center bg-warm-50">
      <div className="text-center p-10 card-natural" style={{background: '#FAF6ED', border: '1px solid rgba(200, 221, 184, 0.4)', borderRadius: '32px'}}>
        <span className="text-4xl mb-4 block">⚠️</span>
        <p className="text-xl font-display font-medium text-forest-900">Failed to load stats</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-warm-50 py-8 relative overflow-hidden">
      {/* Organic Background */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#C8DDB8'}}></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-20 mix-blend-multiply filter blur-[120px] pointer-events-none" style={{background: '#EFE8D6'}}></div>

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

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="animate-slide-up mb-8">
          <div className="rounded-[32px] p-8 sm:p-10 text-warm-50 relative overflow-hidden shadow-lg border border-forest-800"
            style={{background: 'linear-gradient(135deg, #1E3A0F 0%, #2d5519 100%)'}}>
            {/* Texture */}
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-20 filter blur-[40px] mix-blend-screen" style={{background: 'radial-gradient(circle, rgba(200,221,184,0.6), transparent)'}}></div>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between relative z-10 gap-6">
              <div>
                <p className="text-sage-200 text-[13px] font-bold tracking-widest uppercase mb-1">Admin Control Panel</p>
                <h1 className="text-3xl md:text-5xl font-display font-medium tracking-tight text-warm-50">System Overview</h1>
                <p className="text-sage-100/80 text-[15px] mt-2 font-medium">{new Date().toLocaleDateString('en-US', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}</p>
              </div>
              <div className="hidden md:flex flex-col items-center md:items-end p-5 rounded-[20px] backdrop-blur-md bg-warm-50/10 border border-warm-50/20 shadow-inner">
                <div className="text-4xl md:text-5xl font-display font-medium text-warm-50">{stats.abnormality_rate?.toFixed(0) || 0}%</div>
                <p className="text-[12px] font-bold tracking-widest text-sage-200 uppercase mt-1">Abnormality Rate Today</p>
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Patients', value: stats.total_patients, icon: '👥', gradient: 'from-forest-700 to-forest-900', change: '+12' },
            { label: 'Scans Today', value: stats.scans_today, icon: '🔬', gradient: 'from-sage-500 to-sage-600', change: null },
            { label: 'Abnormal Today', value: stats.abnormal_today, icon: '🦠', gradient: 'from-terra-500 to-terra-600', change: null },
            { label: 'Active Doctors', value: stats.active_doctors || 0, icon: '👨‍⚕️', gradient: 'from-amber-400 to-amber-500', change: null },
            { label: 'Abnormality Rate', value: `${stats.abnormality_rate?.toFixed(1) || 0}%`, icon: '📈', gradient: stats.abnormality_rate > 50 ? 'from-terra-500 to-terra-600' : 'from-sage-500 to-sage-600', change: null },
          ].map((kpi, i) => (
            <div key={kpi.label} className="animate-slide-up card-natural p-5 sm:p-6 flex flex-col justify-between" style={{animationDelay: `${i * 0.05}s`}}>
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl filter drop-shadow-sm">{kpi.icon}</span>
                {kpi.change && <span className="text-[10px] font-bold text-sage-700 bg-sage-100 border border-sage-200 px-2 py-0.5 rounded-[8px] tracking-wide">{kpi.change}</span>}
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-medium text-forest-900">{kpi.value}</p>
                <p className="text-[11px] font-bold tracking-widest uppercase text-forest-800/50 mt-1">{kpi.label}</p>
                <div className={`h-1.5 w-10 rounded-full bg-gradient-to-r ${kpi.gradient} mt-4`}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 animate-slide-up card-natural p-6 sm:p-8" style={{animationDelay: '0.15s'}}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pt-2 border-b border-sage-200/50 pb-4">
              <div>
                <h2 className="text-xl font-display font-medium text-forest-900">7-Day Abnormality Trend</h2>
                <p className="text-[13px] text-forest-800/60 mt-0.5 font-medium">Abnormal vs Total scans</p>
              </div>
              <div className="flex items-center gap-4 bg-warm-50 px-3 py-1.5 rounded-xl border border-sage-200/60 shadow-sm">
                <span className="flex items-center gap-2 text-[12px] font-bold tracking-wide uppercase text-forest-800"><span className="w-2.5 h-2.5 rounded-full bg-terra-500 shadow-sm"></span> Abnormal</span>
                <span className="flex items-center gap-2 text-[12px] font-bold tracking-wide uppercase text-forest-800"><span className="w-2.5 h-2.5 rounded-full bg-sage-500 shadow-sm"></span> Total</span>
              </div>
            </div>
            {/* The chart will use its own colors, ideally they should be passed as props later, but let's keep it embedded for now */}
            <div className="opacity-90">
              <TrendLine data={stats.trend_7day} />
            </div>
          </div>

          <div className="animate-slide-up card-natural p-6 sm:p-8" style={{animationDelay: '0.2s'}}>
            <div className="pt-2 border-b border-sage-200/50 pb-4 mb-6">
              <h2 className="text-xl font-display font-medium text-forest-900">Risk Distribution</h2>
              <p className="text-[13px] text-forest-800/60 mt-0.5 font-medium">Today's urgency tiers</p>
            </div>
            <div className="opacity-90">
              <DonutChart data={stats.urgency_breakdown} />
            </div>
            <div className="grid grid-cols-3 gap-2 mt-6">
              {[
                {label: 'Critical', count: stats.urgency_breakdown?.critical || 0, color: 'bg-terra-500'},
                {label: 'Urgent', count: stats.urgency_breakdown?.urgent || 0, color: 'bg-amber-500'},
                {label: 'Routine', count: stats.urgency_breakdown?.routine || 0, color: 'bg-sage-500'},
              ].map(u => (
                <div key={u.label} className="text-center p-3 bg-warm-50 rounded-[14px] border border-sage-200/50">
                  <div className={`w-2.5 h-2.5 ${u.color} rounded-full mx-auto mb-2 shadow-sm`}></div>
                  <p className="text-xl font-display font-medium text-forest-900">{u.count}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-forest-800/50 mt-0.5">{u.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="animate-slide-up card-natural overflow-hidden flex flex-col" style={{animationDelay: '0.25s'}}>
            <div className="p-6 sm:p-8 border-b border-sage-200/60 bg-warm-50/50">
              <h2 className="text-xl font-display font-medium text-forest-900">Doctor Workload</h2>
              <p className="text-[13px] text-forest-800/60 mt-0.5 font-medium">Today's appointment distribution</p>
            </div>
            <div className="flex-1 p-2">
              {stats.doctor_workload?.map((d, i) => {
                const pct = d.capacity > 0 ? Math.round(d.today_count / d.capacity * 100) : 0
                return (
                  <div key={i} className="flex items-center gap-4 p-4 border-b border-sage-200/30 last:border-0 hover:bg-warm-100/50 transition-colors rounded-[16px]">
                    <div className="w-12 h-12 bg-forest-900 rounded-[16px] flex items-center justify-center text-warm-50 font-display text-lg shadow-sm shrink-0">
                      {d.doctor_name?.split(' ').slice(0,2).map(n=>n[0]).join('')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-bold text-forest-900 truncate mb-0.5">{d.doctor_name}</p>
                      <p className="text-[11px] font-bold tracking-widest uppercase text-forest-800/50 truncate border border-sage-200 px-1.5 py-0.5 rounded bg-warm-50 inline-block">{d.specialization?.replace('_', ' ')}</p>
                    </div>
                    <div className="w-28 shrink-0">
                      <div className="flex items-center justify-between text-[11px] font-bold tracking-widest uppercase mb-1.5">
                        <span className="text-forest-800/50">{d.today_count}/{d.capacity}</span>
                        <span className={`${pct > 80 ? 'text-terra-600' : pct > 50 ? 'text-amber-600' : 'text-sage-600'}`}>{pct}%</span>
                      </div>
                      <div className="w-full bg-warm-100 rounded-full h-2 border border-sage-200/30 overflow-hidden box-content">
                        <div className={`h-full rounded-full transition-all duration-1000 ${pct > 80 ? 'bg-terra-500' : pct > 50 ? 'bg-amber-500' : 'bg-sage-500'}`} style={{width: `${Math.min(100, pct)}%`}}></div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="animate-slide-up card-natural overflow-hidden flex flex-col" style={{animationDelay: '0.3s'}}>
            <div className="p-6 sm:p-8 border-b border-sage-200/60 bg-warm-50/50">
              <h2 className="text-xl font-display font-medium text-forest-900">Recent Scans</h2>
              <p className="text-[13px] text-forest-800/60 mt-0.5 font-medium">Latest 10 results</p>
            </div>
            <div className="flex-1 p-2">
              {stats.recent_scans?.map((s, i) => (
                <div key={i} className={`flex items-center justify-between p-4 rounded-[16px] text-sm transition-colors hover:bg-warm-100/50 border border-transparent
                  ${s.urgency_tier === 'critical' ? 'border-l-[4px] border-l-terra-500 bg-terra-50/20' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${s.prediction_label !== 'normal' ? 'bg-terra-500' : 'bg-sage-500'}`}></div>
                    <div>
                      <span className="font-bold text-forest-900 block text-[15px]">{s.patient_name?.split(' ')[0]}</span>
                      <span className="text-[11px] font-bold tracking-widest uppercase text-forest-800/50">{s.created_at ? new Date(s.created_at).toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'}) : ''}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[13px] font-display font-medium bg-warm-50 border border-sage-200 px-2 py-0.5 rounded shadow-sm text-forest-900">{((s.risk_score || 0) * 100).toFixed(0)}% <span className="text-[10px] text-forest-800/40 ml-0.5">RISK</span></span>
                    <span className={`text-[10px] px-2 py-1 rounded-[8px] font-bold uppercase tracking-widest border
                      ${s.urgency_tier === 'critical' ? 'bg-terra-50 text-terra-700 border-terra-200' : s.urgency_tier === 'urgent' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-sage-50 text-sage-700 border-sage-200'}`}>
                      {s.urgency_tier}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
