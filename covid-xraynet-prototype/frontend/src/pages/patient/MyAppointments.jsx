import React, { useState, useEffect } from 'react'
import { getMyAppointmentsApi, getNotesApi } from '../../api'

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([])
  const [tab, setTab] = useState('upcoming')
  const [notes, setNotes] = useState({})

  useEffect(() => {
    getMyAppointmentsApi().then(setAppointments).catch(() => {})
  }, [])

  const upcoming = appointments.filter(a => ['scheduled','confirmed'].includes(a.status))
  const past = appointments.filter(a => ['completed','cancelled','no_show'].includes(a.status))
  const shown = tab === 'upcoming' ? upcoming : past

  const loadNotes = async (id) => {
    if (notes[id]) return
    try {
      const n = await getNotesApi(id)
      if (n) setNotes(prev => ({...prev, [id]: n}))
    } catch(e) {}
  }

  const urgencyColor = (tier) => {
    if (tier === 'critical') return 'border-l-terra-500 bg-terra-50/30'
    if (tier === 'urgent') return 'border-l-amber-500 bg-amber-50/30'
    return 'border-l-sage-500 bg-sage-50/30'
  }

  return (
    <div className="min-h-screen bg-warm-50 py-8 relative overflow-hidden">
      {/* Organic Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px]" style={{background: '#C8DDB8'}}></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px]" style={{background: '#EFE8D6'}}></div>
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <h1 className="text-3xl sm:text-4xl font-display font-medium text-forest-900 tracking-tight mb-8 text-center sm:text-left">My Appointments</h1>
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-8 bg-warm-100/50 p-1.5 rounded-2xl w-fit sm:mx-0 mx-auto border border-sage-200/50">
          {['upcoming','past'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-6 py-2.5 rounded-[12px] text-[15px] font-bold capitalize transition-all duration-300 ${tab===t ? 'bg-forest-900 text-warm-50 shadow-md' : 'text-forest-800/60 hover:text-forest-900 hover:bg-warm-100'}`}>
              {t === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
            </button>
          ))}
        </div>
        
        {shown.length === 0 ? (
          <div className="card-natural py-20 text-center" style={{background: '#FAF6ED', border: '1px solid rgba(200, 221, 184, 0.4)', borderRadius: '32px'}}>
            <div className="w-20 h-20 bg-warm-100 rounded-[24px] flex items-center justify-center mx-auto mb-5 text-4xl shadow-sm border border-sage-200">📭</div>
            <p className="text-xl font-display font-medium text-forest-900">No {tab} appointments</p>
            <p className="text-[14px] text-forest-600/70 mt-2">When you book an appointment, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {shown.map(appt => (
              <div key={appt.id} className={`border-l-[6px] rounded-[24px] p-6 sm:p-8 shadow-sm border border-sage-200/60 hover:shadow-md transition-shadow relative overflow-hidden group`} style={{background: '#FAF6ED'}}>
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${urgencyColor(appt.urgency_tier)}`} style={{filter: 'blur(40px)', mixBlendMode: 'multiply'}}></div>
                
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 relative z-10">
                  <div className="flex gap-4 sm:gap-5">
                    <div className="w-14 h-14 bg-forest-800 rounded-[16px] flex items-center justify-center text-warm-50 font-display text-xl shadow-sm border border-sage-300 shrink-0">
                      {appt.doctor_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-display font-medium text-[20px] text-forest-900 mb-1">{appt.doctor_name}</p>
                      <p className="text-[13px] font-bold text-forest-800/60 uppercase tracking-widest">{appt.doctor_specialization?.replace('_',' ')}</p>
                      <p className="text-[14px] text-forest-600/80 mt-2 flex items-center gap-1.5 font-medium"><span className="text-lg opacity-60">🏥</span> {appt.clinic_name} <span className="text-forest-800/30 mx-1">•</span> {appt.clinic_city}</p>
                    </div>
                  </div>
                  <div className="sm:text-right bg-warm-50 p-4 rounded-[16px] border border-sage-200/50 min-w-[150px]">
                    <p className="text-[15px] font-bold text-forest-900">{new Date(appt.scheduled_at).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'})}</p>
                    <p className="text-[14px] text-forest-600/80 mt-1 font-medium">{new Date(appt.scheduled_at).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}</p>
                    <div className="mt-3">
                      <span className={`inline-flex px-3 py-1 text-[11px] font-bold tracking-widest uppercase rounded-[8px] border whitespace-nowrap
                        ${appt.status==='completed'?'bg-sage-50 text-sage-700 border-sage-200':appt.status==='cancelled'?'bg-terra-50 text-terra-700 border-terra-200':'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        {appt.status}
                      </span>
                    </div>
                  </div>
                </div>
                {appt.has_notes && appt.status === 'completed' && (
                  <button onClick={() => loadNotes(appt.id)}
                    className="mt-6 text-[14px] flex items-center gap-2 font-bold text-terra-600 hover:text-terra-800 transition-colors bg-terra-50 border border-terra-200/50 px-4 py-2 rounded-[12px] relative z-10">
                    <span className="text-lg">📋</span>
                    {notes[appt.id] ? 'Hide Notes' : 'View Consultation Notes'}
                  </button>
                )}
                {notes[appt.id] && (
                  <div className="mt-4 p-5 sm:p-6 bg-warm-50 rounded-[20px] border border-sage-200/60 text-[14px] space-y-4 animate-slide-up relative z-10">
                    {notes[appt.id].diagnosis && (
                      <div className="flex flex-col gap-1">
                        <strong className="text-[12px] font-bold tracking-widest uppercase text-forest-800/50">Diagnosis</strong>
                        <p className="text-forest-900 font-medium">{notes[appt.id].diagnosis}</p>
                      </div>
                    )}
                    {notes[appt.id].treatment_plan && (
                      <div className="flex flex-col gap-1">
                        <strong className="text-[12px] font-bold tracking-widest uppercase text-forest-800/50">Treatment Plan</strong>
                        <p className="text-forest-900 font-medium">{notes[appt.id].treatment_plan}</p>
                      </div>
                    )}
                    {notes[appt.id].follow_up_date && (
                      <div className="flex flex-col gap-1">
                        <strong className="text-[12px] font-bold tracking-widest uppercase text-forest-800/50">Follow-up Date</strong>
                        <p className="text-forest-900 font-medium">{notes[appt.id].follow_up_date}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
