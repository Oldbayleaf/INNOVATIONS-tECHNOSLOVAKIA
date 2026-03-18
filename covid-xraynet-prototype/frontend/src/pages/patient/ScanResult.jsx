import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getScanResultApi } from '../../api'
import HeatmapViewer from '../../components/HeatmapViewer'

export default function ScanResult() {
  const { scanId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getScanResultApi(scanId).then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [scanId])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-warm-50 relative overflow-hidden">
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-sage-200 rounded-full mix-blend-multiply filter blur-[80px] opacity-40"></div>
      <div className="text-center relative z-10 w-full max-w-sm">
        <div className="w-16 h-16 border-4 border-sage-200 border-t-forest-800 rounded-full animate-spin mx-auto"></div>
        <p className="text-forest-800/60 font-bold tracking-widest uppercase text-sm mt-6">Loading results...</p>
      </div>
    </div>
  )
  if (!data) return (
    <div className="min-h-screen flex items-center justify-center bg-warm-50">
      <div className="card-natural p-10 text-center max-w-md mx-4" style={{background: '#FAF6ED', border: '1px solid rgba(200, 221, 184, 0.4)', borderRadius: '32px'}}>
        <div className="text-4xl mb-4">🔍</div>
        <h2 className="text-2xl font-display font-medium text-forest-900">Scan not found</h2>
        <p className="text-forest-600/70 mt-2">The requested scan could not be located or you do not have permission to view it.</p>
      </div>
    </div>
  )

  const scan = data.scan
  const appt = data.appointment
  const factors = data.risk_factors
  const isPositive = scan.prediction_label !== 'normal'
  const riskPct = Math.round((scan.risk_score || 0) * 100)

  const originalUrl = `http://localhost:8000/${scan.original_image_path?.replace(/\\/g, '/')}`
  const heatmapUrl = `http://localhost:8000/${scan.heatmap_image_path?.replace(/\\/g, '/')}`

  return (
    <div className="min-h-screen bg-warm-50 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-30 mix-blend-multiply filter blur-[100px]" style={{background: isPositive ? '#FCD34D' : '#C8DDB8'}}></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-20 mix-blend-multiply filter blur-[120px]" style={{background: isPositive ? '#FCA5A5' : '#EFE8D6'}}></div>
      </div>

      <style>{`
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes countUp { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        .animate-slide-up { animation: slideUpFade 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .animate-count { animation: countUp 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
        .card-natural { 
          background: #FAF6ED;
          border: 1px solid rgba(200, 221, 184, 0.4);
          border-radius: 32px;
          box-shadow: 0 10px 30px -15px rgba(30, 58, 15, 0.05);
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        {/* Result Banner */}
        <div className="animate-slide-up mb-8">
          <div className="rounded-[32px] p-8 sm:p-10 text-warm-50 relative overflow-hidden shadow-lg border border-warm-50/20"
            style={{background: isPositive ? 'linear-gradient(135deg, #7f1d1d 0%, #B85C2A 100%)' : 'linear-gradient(135deg, #1E3A0F 0%, #5A8A3C 100%)'}}>
            
            {/* Organic Texture Overlay */}
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20 filter blur-[40px] mix-blend-screen" style={{background: 'radial-gradient(circle, rgba(255,255,255,0.8), transparent)', transform: 'translate(40%, -40%)'}}></div>
            <div className="absolute bottom-0 left-20 w-64 h-64 rounded-full opacity-10 filter blur-[40px] mix-blend-overlay" style={{background: 'radial-gradient(circle, rgba(255,255,255,0.5), transparent)', transform: 'translate(-20%, 50%)'}}></div>
            
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 mb-3">
                <div className="w-16 h-16 rounded-[20px] flex items-center justify-center text-3xl bg-warm-50/20 backdrop-blur-sm shadow-inner border border-warm-50/30 shrink-0">
                  {isPositive ? '⚠️' : '✅'}
                </div>
                <div>
                  <h1 className="text-3xl md:text-5xl font-display font-medium tracking-tight mb-2 capitalize">
                    {isPositive ? scan.prediction_label.replace('_', ' ') + ' Detected' : 'No Abnormality Detected'}
                  </h1>
                  <p className="text-lg opacity-90 font-medium">
                    {isPositive
                      ? `${(scan.abnormality_probability * 100).toFixed(1)}% probability • ${scan.urgency_tier?.toUpperCase()} priority`
                      : `${(scan.normal_probability * 100).toFixed(1)}% probability of normal lungs`}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-3 mt-6 sm:mt-8 pt-6 border-t border-warm-50/20">
                <span className="px-3.5 py-1.5 rounded-xl text-[13px] font-bold tracking-wide bg-warm-50/10 border border-warm-50/20 backdrop-blur-sm">
                  Model: Mock AI v1
                </span>
                <span className="text-[14px] opacity-80 font-medium">
                  {new Date(scan.created_at).toLocaleDateString('en-US', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* LEFT COLUMN */}
          <div className="space-y-6 sm:space-y-8">
            <div className="animate-slide-up card-natural p-6 sm:p-8" style={{animationDelay: '0.1s'}}>
              <h2 className="text-xl font-display font-medium text-forest-900 mb-6 flex items-center gap-3">
                <span className="w-10 h-10 rounded-[14px] flex items-center justify-center bg-sage-200 text-forest-800 text-xl shadow-sm border border-warm-50">🩻</span> 
                X-Ray Analysis
              </h2>
              <div className="rounded-[24px] overflow-hidden border-2 border-sage-100 bg-warm-50 relative p-1 transition-all">
                <HeatmapViewer originalUrl={originalUrl} heatmapUrl={heatmapUrl} />
              </div>
              <div className="mt-5 flex flex-wrap gap-4 text-[13px] text-forest-600/80 font-medium justify-center bg-sage-50/50 py-3 rounded-xl border border-sage-100">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-terra-500 shadow-sm"></span>High concern</span>
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm"></span>Moderate</span>
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-sage-500 shadow-sm"></span>Low concern</span>
              </div>
            </div>
            
            <div className="animate-slide-up bg-sage-100 border border-sage-300 rounded-[20px] p-5 sm:p-6 flex items-start gap-4" style={{animationDelay: '0.15s'}}>
              <span className="text-2xl mt-0.5 opacity-80 filter drop-shadow-sm">ℹ️</span>
              <div>
                <p className="text-[15px] font-bold text-forest-900 mb-1 font-display">Heatmap Interpretation</p>
                <p className="text-[13px] text-forest-800/80 leading-relaxed">The glowing areas indicate regions that most influenced the AI's decision. This is for situational awareness and must be verified by a radiologist.</p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6 sm:space-y-8">
            {/* Risk Analysis */}
            <div className="animate-slide-up card-natural p-6 sm:p-8" style={{animationDelay: '0.1s'}}>
              <h2 className="text-xl font-display font-medium text-forest-900 mb-6 flex items-center gap-3">
                <span className="w-10 h-10 rounded-[14px] flex items-center justify-center bg-sage-200 text-forest-800 text-xl shadow-sm border border-warm-50">⚡</span> 
                Risk Analysis
              </h2>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8 mb-8 bg-warm-50 p-6 rounded-[24px] border border-sage-200/50">
                {/* Circular gauge */}
                <div className="relative w-32 h-32 flex-shrink-0 mx-auto sm:mx-0">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90 filter drop-shadow-sm">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="#EFE8D6" strokeWidth="12" />
                    <circle cx="60" cy="60" r="50" fill="none"
                      stroke={riskPct > 75 ? '#B85C2A' : riskPct > 50 ? '#d97706' : '#5A8A3C'}
                      strokeWidth="12" strokeLinecap="round"
                      strokeDasharray={`${riskPct * 3.14} 314`}
                      className="transition-all duration-1000 ease-out" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center animate-count" style={{animationDelay: '0.5s'}}>
                      <p className={`text-3xl font-display font-medium ${riskPct > 75 ? 'text-terra-600' : riskPct > 50 ? 'text-amber-600' : 'text-sage-600'}`}>{riskPct}%</p>
                      <p className="text-[11px] font-bold tracking-[0.1em] text-forest-800/40 uppercase mt-0.5">RISK SCORE</p>
                    </div>
                  </div>
                </div>
                
                <div className="text-center sm:text-left flex-1">
                  <span className={`inline-flex px-4 py-1.5 rounded-xl text-[12px] font-bold uppercase tracking-widest border
                    ${scan.urgency_tier === 'critical' ? 'bg-terra-50 text-terra-700 border-terra-200' : scan.urgency_tier === 'urgent' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-sage-50 text-forest-700 border-sage-200'}`}>
                    {scan.urgency_tier} TIER
                  </span>
                  <p className="text-[14px] text-forest-600/80 mt-3 font-medium leading-snug">
                    {scan.urgency_tier === 'critical' ? 'Immediate medical attention required for severe clinical indicators.' :
                     scan.urgency_tier === 'urgent' ? 'Schedule a clinical evaluation within 24 hours.' :
                     'Routine follow-up is recommended. Continue following best practices.'}
                  </p>
                </div>
              </div>

              {/* Factor bars */}
              {factors && (
                <div className="space-y-4 pt-6 border-t border-sage-200/50">
                  <p className="text-[12px] text-forest-800/50 font-bold uppercase tracking-widest mb-2">Detailed Breakdown</p>
                  {[
                    { label: 'Disease Signal', value: factors.disease_contribution, max: 0.5, color: '#B85C2A' },
                    { label: 'Age Factor', value: factors.age_contribution, max: 0.15, color: '#5A8A3C' },
                    { label: 'Comorbidities', value: factors.comorbidity_contribution, max: 0.2, color: '#f59e0b' },
                    { label: 'SpO2 Level', value: factors.spo2_contribution, max: 0.15, color: '#6366f1' },
                  ].map(f => (
                    <div key={f.label} className="group">
                      <div className="flex justify-between text-[13px] mb-1.5">
                        <span className="text-forest-900 font-medium">{f.label}</span>
                        <span className="font-bold text-forest-800 opacity-80">{(f.value * 100).toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-warm-100 rounded-full h-2.5 overflow-hidden box-content border border-sage-200/30">
                        <div className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{width: `${Math.min(100, (f.value / f.max) * 100)}%`, background: f.color}}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Appointment */}
            {appt && (
              <div className="animate-slide-up card-natural p-6 sm:p-8" style={{animationDelay: '0.2s'}}>
                <h2 className="text-xl font-display font-medium text-forest-900 mb-6 flex items-center gap-3">
                  <span className="w-10 h-10 rounded-[14px] flex items-center justify-center bg-sage-200 text-forest-800 text-xl shadow-sm border border-warm-50">📅</span> 
                  Your Appointment
                </h2>
                
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 mb-6">
                  <div className="w-16 h-16 bg-forest-800 rounded-[20px] flex items-center justify-center text-warm-50 font-display text-2xl shadow-sm border border-sage-300">
                    {appt.doctor_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-forest-900 text-lg mb-1">{appt.doctor_name}</p>
                    <span className="text-[12px] bg-warm-100 text-forest-700 border border-sage-200 px-3 py-1 rounded-[8px] uppercase tracking-wide font-bold">
                      {appt.doctor_specialization?.replace('_', ' ') || 'CLINICIAN'}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-3 text-[14px] text-forest-800/80 font-medium bg-warm-50 border border-sage-200/60 rounded-[20px] p-5">
                  <p className="flex items-center gap-3"><span className="text-lg opacity-60">🏥</span> {appt.clinic_name} — {appt.clinic_address}</p>
                  <p className="flex items-center gap-3"><span className="text-lg opacity-60">📅</span> {new Date(appt.scheduled_at).toLocaleDateString('en-US', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})} <span className="text-forest-800/30 mx-0.5">•</span> {new Date(appt.scheduled_at).toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'})}</p>
                  <p className="flex items-center gap-3"><span className="text-lg opacity-60">📍</span> {appt.distance_km?.toFixed(1)} km from your city</p>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className={`animate-slide-up rounded-[24px] p-6 sm:p-8 border ${isPositive ? 'border-terra-200 bg-terra-50' : 'border-sage-300 bg-sage-100/50'}`} style={{animationDelay: '0.25s'}}>
              <h3 className={`font-display font-medium text-xl mb-4 ${isPositive ? 'text-terra-800' : 'text-forest-900'}`}>
                {isPositive ? '⚠️ Immediate Action Required' : '✅ Recommendations'}
              </h3>
              <ul className={`text-[14px] font-medium space-y-3 ${isPositive ? 'text-terra-700' : 'text-forest-800/90'}`}>
                {isPositive ? (
                  <>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg">•</span> Seek medical evaluation based on the urgency tier provided.</li>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg">•</span> If symptoms worsen significantly, visit an emergency care center immediately.</li>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg">•</span> Wear a mask to protect others until clinically cleared.</li>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg">•</span> Use the prescribed telehealth or in-person appointment for further diagnosis.</li>
                  </>
                ) : (
                  <>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg text-sage-600">•</span> No significant abnormalities detected in this analysis.</li>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg text-sage-600">•</span> Continue following standard health protocols and hygiene best practices.</li>
                    <li className="flex items-start gap-3"><span className="mt-0.5 font-bold opacity-60 text-lg text-sage-600">•</span> Upload a new scan or consult a doctor if your symptoms worsen.</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
