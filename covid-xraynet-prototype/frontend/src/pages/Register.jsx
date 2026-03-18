import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import { registerApi, getDoctorsApi } from '../api'

export default function Register() {
  const [form, setForm] = useState({ email:'', password:'', confirm:'', role:'patient', full_name:'', date_of_birth:'', sex:'', specialization:'general_physician', clinic_id:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const update = (k, v) => setForm(p => ({...p, [k]: v}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    setError('')
    setLoading(true)
    try {
      const data = await registerApi(form)
      login(data.access_token, data.user)
      navigate(data.user.role === 'patient' ? '/patient/profile' : '/doctor/dashboard')
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-warm-50 py-12 px-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-30 mix-blend-multiply filter blur-[100px]" style={{background: '#dce8d4'}}></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-40 mix-blend-multiply filter blur-[120px]" style={{background: '#EFE8D6'}}></div>
      </div>

      <style>{`
        .card-soft { 
          background: rgba(250, 246, 237, 0.95); 
          backdrop-filter: blur(24px); 
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 20px 40px -20px rgba(30, 58, 15, 0.08);
        }
        .input-natural { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .input-natural:focus { 
          box-shadow: 0 0 0 4px rgba(90, 138, 60, 0.1); 
          background-color: #ffffff;
          border-color: #5A8A3C;
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div className="w-full max-w-lg relative z-10" style={{animation: 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)'}}>
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-medium text-forest-900 tracking-tight text-center">Join X-Link</h1>
          <p className="text-center text-[13px] font-bold tracking-widest text-forest-800/60 uppercase mt-1 mb-8">Create your account</p>
        </div>

        <div className="card-soft rounded-[32px] p-8 sm:p-10 relative overflow-hidden">
          
          {error && <div className="mb-6 p-4 bg-red-50/80 border border-red-100 text-red-800 rounded-2xl text-[14px] flex items-start gap-3 shadow-sm"><span className="text-lg mt-0.5">⚠️</span><p className="leading-snug pt-0.5">{error}</p></div>}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Email Address *</label>
              <input type="email" value={form.email} onChange={e => update('email', e.target.value)} required placeholder="name@example.com"
                className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Password *</label>
                <input type="password" value={form.password} onChange={e => update('password', e.target.value)} required placeholder="••••••••"
                  className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
              </div>
              <div>
                <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Confirm *</label>
                <input type="password" value={form.confirm} onChange={e => update('confirm', e.target.value)} required placeholder="••••••••"
                  className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-3">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                {['patient', 'doctor'].map(r => (
                  <button key={r} type="button" onClick={() => update('role', r)}
                    className={`p-4 rounded-[16px] border-2 text-center transition-all duration-300 ${form.role === r ? 'border-sage-400 bg-sage-100 text-forest-800 shadow-sm' : 'border-sage-100 hover:border-sage-200 hover:bg-warm-100 bg-warm-50/50 text-forest-600/60'}`}>
                    <div className="text-3xl mb-2 filter saturate-50 opacity-80">{r === 'patient' ? '🧑' : '👨‍⚕️'}</div>
                    <div className="font-bold tracking-tight capitalize text-sm">{r}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="h-px bg-sage-200/50 my-6"></div>

            <div>
              <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Full Name *</label>
              <input type="text" value={form.full_name} onChange={e => update('full_name', e.target.value)} required placeholder="Arjun Sharma"
                className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" />
            </div>

            {form.role === 'patient' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Date of Birth</label>
                  <input type="date" value={form.date_of_birth} onChange={e => update('date_of_birth', e.target.value)}
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[14px]" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Sex</label>
                  <select value={form.sex} onChange={e => update('sex', e.target.value)}
                    className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[15px]">
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {form.role === 'doctor' && (
              <div>
                <label className="block text-[12px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Specialization</label>
                <select value={form.specialization} onChange={e => update('specialization', e.target.value)}
                  className="input-natural w-full px-4 py-3.5 bg-warm-50/50 border border-sage-200 rounded-xl outline-none text-forest-900 text-[15px]">
                  <option value="general_physician">General Physician</option>
                  <option value="pulmonology">Pulmonology</option>
                  <option value="infectious_disease">Infectious Disease</option>
                  <option value="emergency_medicine">Emergency Medicine</option>
                  <option value="internal_medicine">Internal Medicine</option>
                  <option value="radiology">Radiology</option>
                </select>
              </div>
            )}

            <div className="pt-4">
              <button type="submit" disabled={loading}
                className="w-full py-4 bg-forest-800 text-warm-50 rounded-2xl font-semibold text-[15px] tracking-wide hover:bg-forest-700 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:transform-none">
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </form>
          
          <div className="mt-8 text-center bg-sage-50/50 -mx-8 sm:-mx-10 -mb-8 sm:-mb-10 p-6 border-t border-sage-100">
            <p className="text-[14px] text-forest-800/60">
              Already have an account? <Link to="/login" className="text-sage-700 hover:text-forest-800 font-bold transition-colors underline decoration-sage-300 underline-offset-4">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
