import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getAppointmentApi, getPatientFullApi, saveNotesApi, getNotesApi, confirmAppointmentApi, updateAppointmentStatusApi } from '../../api'
import HeatmapViewer from '../../components/HeatmapViewer'

export default function PatientConsult() {
  const { appointmentId } = useParams()
  const [appt, setAppt] = useState(null)
  const [patient, setPatient] = useState(null)
  const [noteForm, setNoteForm] = useState({ chief_complaint:'', clinical_findings:'', diagnosis:'', treatment_plan:'', additional_tests:'', follow_up_date:'' })
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAppointmentApi(appointmentId).then(data => {
      setAppt(data)
      if (data.patient_id) {
        getPatientFullApi(data.patient_id).then(setPatient).catch(() => {})
      }
      getNotesApi(appointmentId).then(n => {
        if (n) setNoteForm({
          chief_complaint: n.chief_complaint||'', clinical_findings: n.clinical_findings||'',
          diagnosis: n.diagnosis||'', treatment_plan: n.treatment_plan||'',
          additional_tests: n.additional_tests||'', follow_up_date: n.follow_up_date||''
        })
      }).catch(() => {})
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [appointmentId])

  const handleSaveNotes = async () => {
    try { await saveNotesApi(appointmentId, noteForm); setSaved(true); setTimeout(() => setSaved(false), 3000) } catch(e) { alert(e.message) }
  }

  const handleStatus = async (status) => {
    try {
      if (status === 'confirmed') await confirmAppointmentApi(appointmentId)
      else await updateAppointmentStatusApi(appointmentId, status)
      setAppt(prev => ({...prev, status}))
    } catch(e) { alert(e.message) }
  }

  if (loading) return (
    <div className="min-h-screen bg-warm-50 flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-sage-200 border-t-forest-800 rounded-full animate-spin"></div>
    </div>
  )
  if (!appt) return (
    <div className="min-h-screen bg-warm-50 flex items-center justify-center">
      <div className="text-center p-10 card-natural" style={{background: '#FAF6ED', border: '1px solid rgba(200, 221, 184, 0.4)', borderRadius: '32px'}}>
        <span className="text-4xl mb-4 block">🔍</span>
        <p className="text-xl font-display font-medium text-forest-900">Appointment not found</p>
      </div>
    </div>
  )

  const age = appt.patient_age || 0
  const origUrl = appt.original_image_path ? `http://localhost:8000/${appt.original_image_path.replace(/\\/g,'/')}` : ''
  const heatUrl = appt.heatmap_image_path ? `http://localhost:8000/${appt.heatmap_image_path.replace(/\\/g,'/')}` : ''

  return (
    <div className="min-h-screen bg-warm-50 py-8 relative overflow-hidden">
      {/* Organic Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-25 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#C8DDB8'}}></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#EFE8D6'}}></div>

      <style>{`
        .card-natural { 
          background: #FAF6ED;
          border: 1px solid rgba(200, 221, 184, 0.4);
          border-radius: 24px;
          box-shadow: 0 10px 30px -15px rgba(30, 58, 15, 0.05);
        }
        .input-natural {
          background: rgba(253, 250, 245, 0.5);
          border: 1px solid rgba(200, 221, 184, 0.6);
          border-radius: 12px;
          color: #1E3A0F;
          font-size: 14px;
          transition: all 0.3s ease;
        }
        .input-natural:focus {
          background: #FFFFFF;
          border-color: #5A8A3C;
          box-shadow: 0 0 0 4px rgba(90, 138, 60, 0.1);
          outline: none;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          
          {/* LEFT: Patient Profile (Span 5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="card-natural p-6 sm:p-8">
              <div className="flex items-center gap-5 mb-2">
                <div className="w-16 h-16 bg-forest-900 rounded-[20px] flex items-center justify-center text-warm-50 font-display text-2xl shadow-sm border border-forest-800 shrink-0">
                  {appt.patient_name?.split(' ').map(n=>n[0]).join('').slice(0,2)}
                </div>
                <div>
                  <h2 className="text-2xl font-display font-medium text-forest-900">{appt.patient_name}</h2>
                  <p className="text-[14px] text-forest-600/80 mt-1 font-medium">{age}y <span className="mx-1">•</span> {appt.patient_sex} <span className="mx-1">•</span> <span className={`font-bold ${['O-','AB-'].includes(appt.patient_blood_group)?'text-terra-600 bg-terra-50 px-1.5 py-0.5 rounded':''}`}>{appt.patient_blood_group||'Unknown Blood Group'}</span></p>
                  <p className="text-[13px] text-forest-800/50 mt-1">{appt.patient_city} <span className="mx-1">•</span> {appt.clinic_name}</p>
                </div>
              </div>
            </div>

            {(appt.spo2_at_scan || appt.symptom_onset_days) && (
              <div className="card-natural p-6">
                <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-4">Vitals & Symptoms</h3>
                <div className="grid grid-cols-2 gap-4">
                  {appt.spo2_at_scan && (
                    <div className="bg-warm-50 border border-sage-200/60 rounded-xl p-4">
                      <span className="text-[12px] font-bold tracking-widest text-forest-800/40 uppercase block mb-1">SpO2 Level</span>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-3xl font-display font-medium ${appt.spo2_at_scan<92?'text-terra-600':appt.spo2_at_scan<95?'text-amber-500':'text-sage-600'}`}>{appt.spo2_at_scan}%</span>
                      </div>
                    </div>
                  )}
                  {appt.symptom_onset_days != null && (
                    <div className="bg-warm-50 border border-sage-200/60 rounded-xl p-4">
                      <span className="text-[12px] font-bold tracking-widest text-forest-800/40 uppercase block mb-1">Onset</span>
                      <span className="text-3xl font-display font-medium text-forest-900">{appt.symptom_onset_days} <span className="text-sm font-sans tracking-normal text-forest-600/50">days</span></span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {appt.conditions && appt.conditions.length > 0 && (
              <div className="card-natural p-6">
                <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-4">Known Conditions</h3>
                <div className="flex flex-wrap gap-2.5">
                  {appt.conditions.map(c => (
                    <span key={c.id || c.condition_name} className={`px-4 py-2 border rounded-[12px] text-[13px] font-bold tracking-wide ${c.severity==='severe'?'bg-terra-50 text-terra-700 border-terra-200':c.severity==='moderate'?'bg-amber-50 text-amber-700 border-amber-200':'bg-sage-50 text-sage-700 border-sage-200'}`}>
                      {c.condition_name} <span className="opacity-60 font-medium ml-1">({c.severity})</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="card-natural p-6 space-y-5">
              <div>
                <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-2">Vaccination Status</h3>
                <p className="text-[14px] font-medium text-forest-900 capitalize bg-warm-50 border border-sage-200/60 rounded-xl p-3 inline-block">
                  {appt.patient_vaccination_status?.replace('_',' ') || 'Unknown'} {appt.patient_vaccine_type ? <span className="text-forest-600/60 font-normal">({appt.patient_vaccine_type})</span> : ''}
                </p>
              </div>
              
              {appt.patient_current_medications && (
                <div>
                  <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-2">Current Medications</h3>
                  <p className="text-[14px] leading-relaxed text-forest-800 bg-warm-50 border border-sage-200/60 rounded-xl p-4">{appt.patient_current_medications}</p>
                </div>
              )}

              <div>
                <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-2">Previous Respiratory History</h3>
                <p className="text-[14px] font-medium text-forest-900 bg-warm-50 border border-sage-200/60 rounded-xl p-3 inline-block">
                  {appt.patient_previous_respiratory_disease ? <span><span className="text-terra-600 font-bold mr-1">Yes</span> • {appt.patient_previous_disease_date || 'Date unknown'}</span> : 'No previous documented severe infection'}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Clinical Panel (Span 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="card-natural p-6 sm:p-8 border-2 border-sage-200">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h3 className="text-xl font-display font-medium text-forest-900 flex items-center gap-3">
                  <span className="text-2xl shadow-sm border border-warm-50 bg-warm-50 rounded-lg w-10 h-10 flex items-center justify-center">🤖</span>
                  AI Screening Result
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`px-4 py-1.5 rounded-[12px] text-[13px] font-bold uppercase tracking-widest border ${appt.prediction_label!=='normal'?'bg-terra-50 text-terra-700 border-terra-200':'bg-sage-50 text-sage-700 border-sage-200'}`}>
                    {appt.prediction_label!=='normal'?appt.prediction_label.replace('_', ' ').toUpperCase():'Normal'}
                  </span>
                  <span className={`px-4 py-1.5 rounded-[12px] text-[13px] font-bold uppercase tracking-widest border ${appt.urgency_tier==='critical'?'bg-terra-50 text-terra-700 border-terra-200':appt.urgency_tier==='urgent'?'bg-amber-50 text-amber-700 border-amber-200':'bg-sage-50 text-sage-700 border-sage-200'}`}>
                    {appt.urgency_tier} TIER
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-warm-50 border border-sage-200/60 p-4 rounded-2xl flex items-center justify-between">
                  <span className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase">Abnormality Prob.</span> 
                  <span className={`text-2xl font-display font-medium ${appt.abnormality_probability > 0.5 ? 'text-terra-600' : 'text-sage-600'}`}>{((appt.abnormality_probability||0)*100).toFixed(1)}%</span>
                </div>
                <div className="bg-warm-50 border border-sage-200/60 p-4 rounded-2xl flex items-center justify-between">
                  <span className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase">Risk Score</span> 
                  <span className="text-2xl font-display font-medium text-forest-900">{((appt.risk_score||0)*100).toFixed(0)}%</span>
                </div>
              </div>

              {origUrl && heatUrl && (
                <div className="pt-2 border-t border-sage-200/50">
                  <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-4 mt-4">Radiology Heatmap</h3>
                  <div className="border shadow-sm border-sage-200/50 rounded-2xl overflow-hidden p-1 bg-warm-50">
                    <HeatmapViewer originalUrl={origUrl} heatmapUrl={heatUrl} />
                  </div>
                </div>
              )}
            </div>

            <div className="card-natural p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-medium text-forest-900 flex items-center gap-3">
                  <span className="text-2xl shadow-sm border border-warm-50 bg-warm-50 rounded-lg w-10 h-10 flex items-center justify-center">📋</span>
                  Consultation Notes
                </h3>
                {saved && <span className="px-3 py-1 bg-sage-100 border border-sage-300 text-sage-700 rounded-xl text-[12px] font-bold uppercase tracking-widest shadow-sm">✓ Saved successfully</span>}
              </div>
              
              <div className="space-y-4">
                {['chief_complaint','clinical_findings','diagnosis','treatment_plan','additional_tests'].map(field => (
                  <div key={field}>
                    <label className="block text-[13px] font-bold tracking-widest text-forest-800/60 uppercase mb-1.5">{field.replace('_',' ')}</label>
                    <textarea value={noteForm[field]} onChange={e => setNoteForm(p => ({...p, [field]: e.target.value}))}
                      rows={2} placeholder={`Enter ${field.replace('_',' ')}...`} className="input-natural w-full px-4 py-3" />
                  </div>
                ))}
                
                <div className="pt-2">
                  <label className="block text-[13px] font-bold tracking-widest text-forest-800/60 uppercase mb-1.5">Follow-up Date</label>
                  <input type="date" value={noteForm.follow_up_date} onChange={e => setNoteForm(p => ({...p, follow_up_date: e.target.value}))}
                    className="input-natural w-full px-4 py-3 sm:w-1/2 block" />
                </div>
                
                <div className="pt-4">
                  <button onClick={handleSaveNotes} className="w-full py-4 bg-forest-900 text-warm-50 rounded-[16px] font-bold tracking-wide text-[15px] hover:bg-forest-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 border border-forest-800/50 border-b-forest-950/50 flex justify-center items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                    Save Notes securely
                  </button>
                </div>
              </div>
            </div>

            <div className="card-natural p-6 bg-sage-50/50 border-sage-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-medium text-forest-900 text-lg">Update Status</h3>
                  <p className="text-[13px] text-forest-600/70 mt-1">Current status: <span className="font-bold border border-sage-200 px-2 py-0.5 rounded-md uppercase tracking-wider text-[11px] bg-warm-50 ml-1">{appt.status}</span></p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {[['confirmed','Confirm','bg-warm-50 text-forest-900 border border-sage-300 hover:bg-warm-100'],
                    ['completed','Complete','bg-sage-600 text-warm-50 border border-sage-700 hover:bg-sage-700'],
                    ['no_show','No Show','bg-warm-200 text-forest-800/60 border border-sage-300 hover:bg-warm-300'],
                    ['cancelled','Cancel','bg-terra-600 text-warm-50 border border-terra-700 hover:bg-terra-700']].map(([s,l,classes]) => (
                    <button key={s} onClick={() => handleStatus(s)} disabled={appt.status===s}
                      className={`px-4 py-2 font-bold uppercase tracking-widest text-[11px] rounded-[10px] transition-all shadow-sm ${classes} disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none`}>{l}</button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
