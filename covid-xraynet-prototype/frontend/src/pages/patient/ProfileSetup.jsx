import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import StepForm from '../../components/StepForm'
import { getMyProfileApi, saveProfileApi, addConditionApi, removeConditionApi, uploadRecordApi, getMyRecordsApi } from '../../api'

const CONDITION_OPTIONS = ['Diabetes','Hypertension','Asthma','Cardiac Disease','Chronic Kidney Disease','Immunocompromised','Obesity','COPD','Other']

export default function ProfileSetup() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    full_name:'', date_of_birth:'', sex:'', blood_group:'', phone:'', city:'', state:'',
    vaccination_status:'unvaccinated', vaccine_type:'', previous_respiratory_disease:false, previous_disease_date:'',
    current_medications:'', emergency_contact:''
  })
  const [conditions, setConditions] = useState([])
  const [selectedConditions, setSelectedConditions] = useState({})
  const [records, setRecords] = useState([])
  const [uploadFile, setUploadFile] = useState(null)
  const [uploadType, setUploadType] = useState('other')
  const [uploadDesc, setUploadDesc] = useState('')

  useEffect(() => {
    getMyProfileApi().then(data => {
      if (data && data.full_name) {
        setForm({
          full_name: data.full_name||'', date_of_birth: data.date_of_birth||'', sex: data.sex||'',
          blood_group: data.blood_group||'', phone: data.phone||'', city: data.city||'', state: data.state||'',
          vaccination_status: data.vaccination_status||'unvaccinated', vaccine_type: data.vaccine_type||'',
          previous_respiratory_disease: data.previous_respiratory_disease||false, previous_disease_date: data.previous_disease_date||'',
          current_medications: data.current_medications||'', emergency_contact: data.emergency_contact||''
        })
        if (data.conditions) {
          setConditions(data.conditions)
          const sel = {}
          data.conditions.forEach(c => { sel[c.condition_name] = c.severity || 'mild' })
          setSelectedConditions(sel)
        }
      }
    }).catch(() => {})
    getMyRecordsApi().then(setRecords).catch(() => {})
  }, [])

  const update = (k, v) => setForm(p => ({...p, [k]: v}))

  const toggleCondition = (name) => {
    setSelectedConditions(prev => {
      const copy = {...prev}
      if (copy[name]) delete copy[name]
      else copy[name] = 'mild'
      return copy
    })
  }

  const handleUpload = async () => {
    if (!uploadFile) return
    const fd = new FormData()
    fd.append('file', uploadFile)
    fd.append('record_type', uploadType)
    fd.append('description', uploadDesc)
    try {
      const r = await uploadRecordApi(fd)
      setRecords(prev => [r, ...prev])
      setUploadFile(null); setUploadDesc('')
    } catch(e) { alert(e.message) }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      // Save conditions first
      for (const [name, severity] of Object.entries(selectedConditions)) {
        const exists = conditions.find(c => c.condition_name === name)
        if (!exists) await addConditionApi({ condition_name: name, severity })
      }
      for (const c of conditions) {
        if (!selectedConditions[c.condition_name]) await removeConditionApi(c.id)
      }
      await saveProfileApi(form)
      setSuccess(true)
      setTimeout(() => navigate('/patient/submit-scan'), 2000)
    } catch(e) { alert(e.message) }
    finally { setLoading(false) }
  }

  const steps = ['Personal Info', 'Medical History', 'Upload Records', 'Review']

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 relative">
      
      <style>{`
        .card-natural { 
          background: #FAF6ED;
          border: 1px solid rgba(200, 221, 184, 0.4);
          border-radius: 32px;
          box-shadow: 0 20px 40px -20px rgba(30, 58, 15, 0.05);
        }
        .input-natural { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .input-natural:focus { 
          box-shadow: 0 0 0 4px rgba(90, 138, 60, 0.1); 
          background-color: #ffffff;
          border-color: #5A8A3C;
        }
        .btn-forest {
          background: #1E3A0F;
          color: #FDFAF5;
          transition: all 0.3s ease;
        }
        .btn-forest:not(:disabled):hover {
          background: #2d5519;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px -4px rgba(30, 58, 15, 0.2);
        }
        .label-natural {
          display: block;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: rgba(30, 58, 15, 0.6);
          margin-bottom: 8px;
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div className="text-center mb-10" style={{animation: 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)'}}>
        <h1 className="text-3xl sm:text-4xl font-display font-medium text-forest-900 tracking-tight">Complete Profile</h1>
        <p className="text-[15px] text-forest-600/70 mt-2">Let's get your medical history up to date.</p>
      </div>
      
      <StepForm steps={steps} currentStep={step} onStepClick={setStep} />

      {success ? (
        <div className="text-center py-20 card-natural" style={{animation: 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)'}}>
          <div className="w-24 h-24 bg-sage-200 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-sm border border-warm-50">✨</div>
          <h2 className="text-2xl sm:text-3xl font-display font-medium text-forest-900">Profile Complete!</h2>
          <p className="text-[15px] text-forest-600/70 mt-3">Redirecting you to the dashboard...</p>
        </div>
      ) : (
        <div className="card-natural p-6 sm:p-10 relative overflow-hidden" style={{animation: 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both'}}>
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <label className="label-natural">Full Name *</label>
                <input type="text" value={form.full_name} onChange={e => update('full_name', e.target.value)}
                  className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label className="label-natural">Date of Birth *</label>
                  <input type="date" value={form.date_of_birth} onChange={e => update('date_of_birth', e.target.value)}
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[15px]" />
                </div>
                <div>
                  <label className="label-natural">Sex *</label>
                  <div className="flex gap-2 h-[50px]">
                    {['male','female','other'].map(s => (
                      <label key={s} className={`flex-1 flex items-center justify-center rounded-xl border text-[14px] cursor-pointer transition-all duration-300 font-medium ${form.sex===s ? 'border-sage-400 bg-sage-100 text-forest-900 shadow-sm' : 'border-sage-200 bg-warm-50 text-forest-600 hover:border-sage-300 hover:bg-warm-100'}`}>
                        <input type="radio" className="hidden" checked={form.sex===s} onChange={() => update('sex', s)} />
                        <span className="capitalize">{s}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label className="label-natural">Blood Group *</label>
                  <select value={form.blood_group} onChange={e => update('blood_group', e.target.value)}
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[15px]">
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-natural">Phone</label>
                  <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+1 (555) 000-0000"
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label className="label-natural">City *</label>
                  <input type="text" value={form.city} onChange={e => update('city', e.target.value)} placeholder="E.g. Seattle"
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
                </div>
                <div>
                  <label className="label-natural">State</label>
                  <input type="text" value={form.state} onChange={e => update('state', e.target.value)} placeholder="WA"
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-8">
              <div>
                <label className="label-natural mb-3">Pre-existing Conditions</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CONDITION_OPTIONS.map(name => (
                    <div key={name} className={`p-3.5 rounded-2xl border transition-all duration-300 ${selectedConditions[name] ? 'border-sage-400 bg-sage-50/60 shadow-sm' : 'border-sage-200 bg-warm-50/50 hover:border-sage-300'}`}>
                      <label className="flex items-center gap-3 cursor-pointer w-full">
                        <div className={`w-5 h-5 rounded-[6px] border flex items-center justify-center transition-colors ${selectedConditions[name] ? 'bg-forest-800 border-forest-800 text-warm-50' : 'bg-warm-50 border-sage-300'}`}>
                          {selectedConditions[name] && <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>}
                        </div>
                        <input type="checkbox" checked={!!selectedConditions[name]} onChange={() => toggleCondition(name)} className="hidden" />
                        <span className="text-[14px] font-medium text-forest-900">{name}</span>
                      </label>
                      {selectedConditions[name] && (
                        <div className="mt-3 pl-8">
                          <select value={selectedConditions[name]} onChange={e => setSelectedConditions(p => ({...p, [name]: e.target.value}))}
                            className="input-natural w-full text-[13px] px-3 py-2 bg-warm-50 border border-sage-200 rounded-lg text-forest-800 outline-none">
                            <option value="mild">Mild</option>
                            <option value="moderate">Moderate</option>
                            <option value="severe">Severe</option>
                          </select>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-px bg-sage-200/50"></div>
              <div>
                <label className="label-natural">Have you had any severe respiratory diseases recently?</label>
                <div className="flex gap-3 h-[48px]">
                  {[true, false].map(v => (
                    <label key={String(v)} className={`flex-1 flex items-center justify-center rounded-xl border text-[14px] font-medium cursor-pointer transition-all duration-300 ${form.previous_respiratory_disease===v ? 'border-terra-400 bg-terra-50 text-terra-800 shadow-sm' : 'border-sage-200 bg-warm-50 text-forest-600 hover:border-sage-300 hover:bg-warm-100'}`}>
                      <input type="radio" className="hidden" checked={form.previous_respiratory_disease===v} onChange={() => update('previous_respiratory_disease', v)} />
                      <span>{v ? 'Yes, history of disease' : 'No history'}</span>
                    </label>
                  ))}
                </div>
                {form.previous_respiratory_disease && (
                  <div className="mt-4 animate-fade-up">
                    <label className="label-natural text-[11px] mb-1.5 opacity-70">APPROXIMATE DATE OF INFECTION/DIAGNOSIS</label>
                    <input type="date" value={form.previous_disease_date} onChange={e => update('previous_disease_date', e.target.value)}
                      className="input-natural w-full sm:w-1/2 px-4 py-3 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[14px]" />
                  </div>
                )}
              </div>
              <div className="h-px bg-sage-200/50"></div>
              <div>
                <label className="label-natural">Vaccination Status</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['unvaccinated','partial','fully_vaccinated','boosted'].map(vs => (
                    <label key={vs} className={`text-center py-3 rounded-xl border cursor-pointer text-[13px] font-medium transition-all duration-300 leading-snug flex items-center justify-center px-2 ${form.vaccination_status===vs ? 'border-sage-500 bg-sage-100 text-forest-900 shadow-sm' : 'border-sage-200 bg-warm-50 text-forest-600 hover:bg-warm-100'}`}>
                      <input type="radio" className="hidden" checked={form.vaccination_status===vs} onChange={() => update('vaccination_status', vs)} />
                      {vs.replace('_',' ').toUpperCase()}
                    </label>
                  ))}
                </div>
                {form.vaccination_status !== 'unvaccinated' && (
                  <div className="mt-4 animate-fade-up">
                     <label className="label-natural text-[11px] mb-1.5 opacity-70">VACCINE TYPE / MANUFACTURER</label>
                     <input type="text" value={form.vaccine_type} onChange={e => update('vaccine_type', e.target.value)}
                      placeholder="e.g. Pfizer, Moderna, Covishield" className="input-natural w-full sm:w-1/2 px-4 py-3 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[14px] placeholder-forest-800/30" />
                  </div>
                )}
              </div>
              <div className="h-px bg-sage-200/50"></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="label-natural">Current Medications</label>
                  <textarea value={form.current_medications} onChange={e => update('current_medications', e.target.value)} rows={3}
                    className="input-natural w-full px-4 py-3 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[14px] placeholder-forest-800/30 resize-none" placeholder="List any daily medications..." />
                </div>
                <div>
                  <label className="label-natural">Emergency Contact</label>
                  <input type="text" value={form.emergency_contact} onChange={e => update('emergency_contact', e.target.value)}
                    className="input-natural w-full px-4 py-3 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[14px] placeholder-forest-800/30 mt-1" placeholder="Jane Doe - (555) 123-4567" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="border-2 border-dashed border-sage-300 bg-warm-50/50 rounded-[24px] p-10 text-center transition-all hover:bg-warm-100/50 hover:border-sage-400">
                <input type="file" onChange={e => setUploadFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png" className="hidden" id="record-upload" />
                <label htmlFor="record-upload" className="cursor-pointer block">
                  <div className="w-16 h-16 bg-sage-200 text-forest-800 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl shadow-sm">📁</div>
                  <p className="font-display text-lg text-forest-900 mb-1">{uploadFile ? uploadFile.name : 'Click to select records'}</p>
                  <p className="text-[13px] text-forest-600/60">Supported formats: PDF, JPG, PNG (max 10MB)</p>
                </label>
              </div>
              
              {uploadFile && (
                <div className="flex flex-col sm:flex-row gap-3 bg-sage-50 p-4 rounded-2xl border border-sage-200 animate-fade-up">
                  <div className="flex-1 space-y-3 sm:space-y-0 sm:flex gap-3">
                    <select value={uploadType} onChange={e => setUploadType(e.target.value)} className="input-natural w-full sm:w-auto min-w-[150px] px-3 py-2.5 bg-warm-50 border border-sage-300 rounded-xl text-[14px] text-forest-900 outline-none">
                      <option value="xray">Previous X-Ray</option>
                      <option value="lab_report">Lab Report</option>
                      <option value="prescription">Prescription</option>
                      <option value="discharge_summary">Discharge Summary</option>
                      <option value="other">Other Document</option>
                    </select>
                    <input type="text" value={uploadDesc} onChange={e => setUploadDesc(e.target.value)} placeholder="Add a short description..." 
                      className="input-natural w-full flex-1 px-4 py-2.5 bg-warm-50 border border-sage-300 rounded-xl text-[14px] text-forest-900 outline-none placeholder-forest-800/40" />
                  </div>
                  <button onClick={handleUpload} className="btn-forest px-6 py-2.5 rounded-xl text-[14px] font-bold whitespace-nowrap shadow-sm">
                    Upload File
                  </button>
                </div>
              )}
              
              {records.length > 0 && (
                <div className="mt-8">
                  <h4 className="label-natural mb-3">Uploaded Records</h4>
                  <div className="space-y-2.5">
                    {records.map(r => (
                      <div key={r.id} className="flex justify-between items-center p-4 bg-warm-50 border border-sage-200 rounded-[16px]">
                        <div className="flex items-center gap-3">
                          <span className="text-xl opacity-60">📄</span>
                          <div>
                            <p className="text-[14px] font-bold text-forest-900">{r.file_name}</p>
                            <p className="text-[12px] text-forest-600/60 capitalize mt-0.5">{r.record_type?.replace('_',' ')} {r.description ? `• ${r.description}` : ''}</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold tracking-widest uppercase text-sage-600 bg-sage-100 px-2 py-1 rounded">Added</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px bg-sage-200 flex-1"></div>
                <h3 className="font-display font-medium text-lg text-forest-900 px-2">Final Review</h3>
                <div className="h-px bg-sage-200 flex-1"></div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
                <div className="bg-warm-50 border border-sage-100 p-4 rounded-2xl flex flex-col justify-center">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-forest-800/40 uppercase mb-1">Full Name</span>
                  <strong className="text-forest-900 text-[15px]">{form.full_name || 'Not provided'}</strong>
                </div>
                <div className="bg-warm-50 border border-sage-100 p-4 rounded-2xl flex flex-col justify-center">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-forest-800/40 uppercase mb-1">Date of Birth</span>
                  <strong className="text-forest-900 text-[15px]">{form.date_of_birth || 'Not provided'}</strong>
                </div>
                <div className="bg-warm-50 border border-sage-100 p-4 rounded-2xl flex flex-col justify-center">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-forest-800/40 uppercase mb-1">Sex & Blood Group</span>
                  <strong className="text-forest-900 text-[15px] capitalize">{form.sex || '?'} • {form.blood_group || '?'}</strong>
                </div>
                <div className="bg-warm-50 border border-sage-100 p-4 rounded-2xl flex flex-col justify-center">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-forest-800/40 uppercase mb-1">Location</span>
                  <strong className="text-forest-900 text-[15px]">{form.city ? `${form.city}, ${form.state}` : 'Not provided'}</strong>
                </div>
                <div className="bg-warm-50 border border-sage-100 p-4 rounded-2xl sm:col-span-2 flex flex-col justify-center">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-forest-800/40 uppercase mb-1">COVID-19 History</span>
                  <strong className="text-forest-900 text-[15px] capitalize">
                    {form.vaccination_status?.replace('_',' ')} • {form.previous_covid ? 'Previously Infected' : 'Never Infected'}
                  </strong>
                </div>
              </div>

              {Object.keys(selectedConditions).length > 0 && (
                <div className="mt-6 pt-6 border-t border-sage-200/60">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-forest-800/40 uppercase mb-3 block">Pre-Existing Conditions</span>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(selectedConditions).map(([name, sev]) => (
                      <span key={name} className="px-3 py-1.5 bg-terra-50 border border-terra-200 text-terra-800 rounded-xl text-[13px] font-medium flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${sev === 'severe' ? 'bg-red-500' : sev === 'moderate' ? 'bg-amber-500' : 'bg-sage-500'}`}></span>
                        {name} <span className="opacity-50 text-[11px] uppercase tracking-wider ml-0.5">({sev})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-6 mt-6 border-t border-sage-200/60">
                <button onClick={handleSave} disabled={loading}
                  className="btn-forest w-full py-4 text-warm-50 rounded-2xl font-bold text-[15px] tracking-wide shadow-md disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                      <span>Saving Profile...</span>
                    </>
                  ) : 'Save & Complete Profile →'}
                </button>
              </div>
            </div>
          )}

          {step < 3 && (
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-sage-200/50">
              <button onClick={() => setStep(Math.max(0, step-1))} disabled={step===0}
                className="px-5 py-3 border border-sage-300 text-forest-800 rounded-xl text-[14px] font-bold disabled:opacity-30 hover:bg-warm-100 transition-colors">
                ← Back
              </button>
              <button onClick={() => setStep(step+1)}
                className="btn-forest px-8 py-3 rounded-xl text-[14px] font-bold shadow-sm flex items-center gap-1">
                Continue <span>→</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
