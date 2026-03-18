import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../App'
import { submitScanApi, getMyProfileApi } from '../../api'

export default function SubmitScan() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [spo2, setSpo2] = useState('')
  const [symptoms, setSymptoms] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [processingStep, setProcessingStep] = useState(-1)
  const [profileComplete, setProfileComplete] = useState(true)

  useEffect(() => {
    getMyProfileApi().then(data => {
      setProfileComplete(data?.profile_complete || false)
    }).catch(() => {})
  }, [])

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (f) {
      setFile(f)
      const reader = new FileReader()
      reader.onload = (ev) => setPreview(ev.target.result)
      reader.readAsDataURL(f)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) {
      setFile(f)
      const reader = new FileReader()
      reader.onload = (ev) => setPreview(ev.target.result)
      reader.readAsDataURL(f)
    }
  }

  const handleSubmit = async () => {
    if (!file) return
    setSubmitting(true)
    setProcessingStep(0)

    let stepIndex = 0
    const interval = setInterval(() => {
      stepIndex++
      if (stepIndex < 4) setProcessingStep(stepIndex)
      else clearInterval(interval)
    }, 900)

    try {
      const fd = new FormData()
      fd.append('file', file)
      if (spo2) fd.append('spo2', parseFloat(spo2))
      if (symptoms) fd.append('symptom_onset_days', parseInt(symptoms))

      const result = await submitScanApi(fd)
      clearInterval(interval)
      setProcessingStep(4)
      setTimeout(() => navigate(`/patient/scan/${result.scan.id}`), 600)
    } catch (err) {
      clearInterval(interval)
      setSubmitting(false)
      setProcessingStep(-1)
      alert(err.message || 'Scan submission failed')
    }
  }

  const processingSteps = [
    { label: 'Preprocessing image...', icon: '🖼️' },
    { label: 'Running AI analysis...', icon: '🧠' },
    { label: 'Computing risk score...', icon: '⚡' },
    { label: 'Finding your doctor...', icon: '🩺' },
  ]

  if (!profileComplete) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center px-4 relative overflow-hidden">
        {/* Organic background */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-terra-100 rounded-full mix-blend-multiply filter blur-[80px] opacity-60"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-sage-200 rounded-full mix-blend-multiply filter blur-[80px] opacity-60"></div>
        
        <div className="max-w-md text-center card-natural p-10 relative z-10" style={{background: '#FAF6ED', border: '1px solid rgba(200, 221, 184, 0.6)', borderRadius: '32px'}}>
          <div className="w-20 h-20 bg-terra-100 rounded-[24px] flex items-center justify-center mx-auto mb-6 text-4xl shadow-sm border border-terra-200">📋</div>
          <h2 className="text-2xl sm:text-3xl font-display font-medium text-forest-900 tracking-tight">Profile Incomplete</h2>
          <p className="text-[15px] text-forest-600/70 mt-3 leading-relaxed">We need your medical details to provide accurate risk assessment. Please complete your profile first.</p>
          <button onClick={() => navigate('/patient/profile')}
            className="mt-8 px-8 py-3.5 w-full bg-terra-600 text-warm-50 rounded-xl font-bold hover:bg-terra-700 transition-all shadow-sm text-[15px]">
            Complete Profile →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-50 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] -left-[10%] w-[500px] h-[500px] rounded-full opacity-30 mix-blend-multiply filter blur-[100px]" style={{background: '#C8DDB8'}}></div>
        <div className="absolute bottom-[20%] -right-[5%] w-[400px] h-[400px] rounded-full opacity-25 mix-blend-multiply filter blur-[120px]" style={{background: '#EFE8D6'}}></div>
      </div>

      <style>{`
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(90, 138, 60, 0.4); } 50% { box-shadow: 0 0 0 16px rgba(90, 138, 60, 0); } }
        .animate-slide-up { animation: slideUpFade 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .card-natural { 
          background: #FAF6ED;
          border: 1px solid rgba(200, 221, 184, 0.4);
          border-radius: 32px;
        }
        .btn-forest {
          background: #1E3A0F;
          color: #FDFAF5;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .btn-forest:not(:disabled):hover {
          background: #2d5519;
          transform: translateY(-2px);
          box-shadow: 0 12px 24px -8px rgba(30, 58, 15, 0.25);
        }
        .input-natural { transition: all 0.3s; }
        .input-natural:focus { 
          box-shadow: 0 0 0 4px rgba(90, 138, 60, 0.1); 
          background-color: #ffffff;
          border-color: #5A8A3C;
        }
      `}</style>

      {/* Processing Overlay */}
      {submitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-900/60 backdrop-blur-md transition-all duration-300">
          <div className="bg-warm-50 rounded-[32px] p-8 sm:p-10 max-w-sm w-full shadow-2xl animate-slide-up border border-sage-200/50">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-forest-800 rounded-[28px] flex items-center justify-center mx-auto mb-6"
                style={{animation: 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'}}>
                <svg className="w-10 h-10 text-warm-50 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25"/><path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
              </div>
              <h3 className="text-2xl font-display font-medium text-forest-900">Analyzing X-Ray</h3>
              <p className="text-[14px] text-forest-600/70 mt-2">Please wait while our AI processes your image</p>
            </div>
            <div className="space-y-4">
              {processingSteps.map((s, i) => (
                <div key={i} className="flex items-center gap-4">
                  {processingStep > i ? (
                    <div className="w-9 h-9 bg-sage-500 rounded-xl flex items-center justify-center text-warm-50 text-[14px] shadow-sm font-bold">✓</div>
                  ) : processingStep === i ? (
                    <div className="w-9 h-9 border-[3px] border-forest-800 border-t-transparent rounded-xl animate-spin"></div>
                  ) : (
                    <div className="w-9 h-9 bg-warm-100 rounded-xl flex items-center justify-center text-[15px] border border-sage-200/50 opacity-50">{s.icon}</div>
                  )}
                  <span className={`text-[15px] font-medium transition-colors ${processingStep >= i ? 'text-forest-900 font-bold' : 'text-forest-800/40'}`}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-12 relative z-10">
        <div className="animate-slide-up text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-display font-medium text-forest-900 tracking-tight">Submit Chest X-Ray</h1>
          <p className="text-forest-600/70 text-[15px] mt-3">Upload a frontal chest X-ray for AI-powered respiratory abnormality detection.</p>
        </div>

        <div className="space-y-6">
          {/* Upload Zone */}
          <div className="animate-slide-up card-natural p-6 sm:p-8 relative overflow-hidden group">
            <h2 className="text-[14px] font-bold text-forest-900 mb-5 flex items-center gap-3 uppercase tracking-wider">
              <span className="w-7 h-7 bg-sage-200 rounded-[10px] flex items-center justify-center text-[12px] text-forest-900 shadow-sm border border-warm-50">1</span>
              Upload Image
            </h2>

            {!preview ? (
              <div onDragOver={e => e.preventDefault()} onDrop={handleDrop}
                className="border-2 border-dashed border-sage-300 bg-warm-50/50 rounded-[24px] p-12 text-center transition-all duration-300 hover:bg-warm-100/50 hover:border-sage-400 cursor-pointer"
                onClick={() => document.getElementById('xray-input').click()}>
                <div className="w-16 h-16 bg-sage-200 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-105 transition-transform duration-300 text-3xl shadow-sm">🫁</div>
                <p className="font-display text-lg text-forest-900 font-medium">Drop your chest X-ray here</p>
                <p className="text-[14px] text-forest-600/60 mt-1">or click to browse files</p>
                <p className="text-[12px] text-forest-800/40 mt-5 px-4 py-2 bg-warm-100/50 rounded-xl inline-block border border-sage-200/50">Accepted: JPEG, PNG • Max 10MB</p>
                <input type="file" id="xray-input" className="hidden" accept="image/jpeg,image/png" onChange={handleFileChange} />
              </div>
            ) : (
              <div className="text-center">
                <div className="relative inline-block mt-2">
                  <img src={preview} alt="X-ray preview" className="max-w-[280px] rounded-2xl border-4 border-warm-50 shadow-lg object-cover" />
                  <button onClick={() => { setFile(null); setPreview(null) }}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-terra-500 text-warm-50 rounded-full flex items-center justify-center text-[14px] font-bold shadow-lg hover:bg-terra-600 transition-colors border-2 border-warm-50">✕</button>
                </div>
                <div className="mt-5 flex flex-col items-center">
                  <p className="text-[15px] font-bold text-forest-900 font-display">{file?.name}</p>
                  <p className="text-[13px] text-forest-600/60 mt-0.5">{(file?.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
            )}
          </div>

          {/* Additional Details */}
          <div className="animate-slide-up card-natural p-6 sm:p-8" style={{animationDelay: '0.1s'}}>
            <h2 className="text-[14px] font-bold text-forest-900 mb-6 flex items-center justify-between uppercase tracking-wider">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 bg-sage-200 rounded-[10px] flex items-center justify-center text-[12px] text-forest-900 shadow-sm border border-warm-50">2</span>
                Clinical Details
              </div>
              <span className="text-[11px] font-medium text-forest-600/50 tracking-widest bg-warm-100 px-2.5 py-1 rounded-lg border border-sage-200/50">OPTIONAL</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
              <div>
                <label className="block text-[13px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2 flex items-center justify-between">
                  SpO2 Reading (%)
                  <span className="cursor-help opacity-50 hover:opacity-100 transition-opacity text-lg" title="Oxygen saturation level from a pulse oximeter">❓</span>
                </label>
                <input type="number" min="80" max="100" step="0.1" value={spo2} onChange={e => setSpo2(e.target.value)}
                  className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl text-forest-900 outline-none text-[15px] placeholder-forest-800/20" placeholder="e.g. 96.5" />
                <p className="text-[12px] text-forest-600/50 mt-1.5 font-medium">Normal range: 95-100%</p>
              </div>
              <div>
                <label className="block text-[13px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Symptom Onset</label>
                <input type="number" min="0" max="30" value={symptoms} onChange={e => setSymptoms(e.target.value)}
                  className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl text-forest-900 outline-none text-[15px] placeholder-forest-800/20" placeholder="Days ago" />
                <p className="text-[12px] text-forest-600/50 mt-1.5 font-medium">When did symptoms begin?</p>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="animate-slide-up bg-sage-100 border border-sage-300 rounded-[20px] p-5 sm:p-6 flex items-start gap-4" style={{animationDelay: '0.15s'}}>
            <span className="text-2xl mt-0.5 opacity-80 filter drop-shadow-sm">ℹ️</span>
            <div>
              <p className="text-[15px] font-bold text-forest-900 mb-1 font-display">Preliminary Assessment</p>
              <p className="text-[13px] text-forest-800/80 leading-relaxed">This AI screening tool is for preliminary assessment only. Results must be confirmed by a qualified radiologist. Please upload a frontal (PA or AP) chest X-ray.</p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4" style={{animationDelay: '0.2s'}}>
            <button onClick={handleSubmit} disabled={!file || submitting}
              className={`animate-slide-up w-full py-4.5 rounded-2xl font-bold text-[16px] tracking-wide disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all duration-300 ${!file || submitting ? 'bg-warm-200 text-forest-800/40 opacity-70 border border-sage-200' : 'btn-forest shadow-lg'}`}>
              <span className="text-xl">🔬</span>
              {submitting ? 'Processing...' : 'Analyze X-Ray'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
