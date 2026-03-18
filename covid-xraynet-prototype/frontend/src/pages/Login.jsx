import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import { loginApi } from '../api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginApi(email, password)
      login(data.access_token, data.user)
      const role = data.user.role
      navigate(role === 'patient' ? '/patient/dashboard' : role === 'doctor' ? '/doctor/dashboard' : role === 'admin' ? '/admin/dashboard' : '/radiologist/queue')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const quickLogin = (em, pw) => { setEmail(em); setPassword(pw) }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-warm-50">
      {/* Organic Animated Background Blooms */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[800px] h-[800px] rounded-full opacity-40 mix-blend-multiply filter blur-[100px]" style={{background: '#dce8d4', animation: 'blob-move 15s infinite alternate ease-in-out'}}></div>
        <div className="absolute top-[40%] -left-[10%] w-[600px] h-[600px] rounded-full opacity-30 mix-blend-multiply filter blur-[120px]" style={{background: '#EFE8D6', animation: 'blob-move 12s infinite alternate-reverse ease-in-out'}}></div>
        <div className="absolute -bottom-[20%] right-[20%] w-[700px] h-[700px] rounded-full opacity-30 mix-blend-multiply filter blur-[100px]" style={{background: '#fdf3ed', animation: 'blob-move 18s infinite alternate ease-in-out'}}></div>
        
        {/* Subtle grid pattern for texture */}
        <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage: 'linear-gradient(#1E3A0F 1px, transparent 1px), linear-gradient(90deg, #1E3A0F 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
      </div>

      <style>{`
        @keyframes blob-move { 
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(50px, -30px) scale(1.05); }
          100% { transform: translate(-30px, 40px) scale(0.95); }
        }
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .card-soft { 
          background: rgba(250, 246, 237, 0.95); /* Cream */
          backdrop-filter: blur(24px); 
          -webkit-backdrop-filter: blur(24px); 
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 20px 40px -20px rgba(30, 58, 15, 0.08), inset 0 0 0 1px rgba(255, 255, 255, 0.5);
        }
        .input-natural { 
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
        }
        .input-natural:focus { 
          box-shadow: 0 0 0 4px rgba(90, 138, 60, 0.1), inset 0 2px 4px rgba(0,0,0,0.02); 
          background-color: #ffffff;
        }
        .btn-primary { 
          background: #1E3A0F;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
          position: relative;
          overflow: hidden;
        }
        .btn-primary:not(:disabled):hover {
          background: #2d5519;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px -4px rgba(30, 58, 15, 0.2);
        }
        .btn-primary:not(:disabled):active {
          transform: translateY(0);
        }
      `}</style>

      <div className="w-full max-w-[440px] relative z-10 px-4" style={{animation: 'slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1)'}}>
        
        <div className="mb-8 text-center">
          <div className="inline-flex justify-center items-center w-20 h-20 rounded-[28px] bg-forest-800 shadow-xl mb-6 relative">
             <svg className="w-10 h-10 text-warm-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
             <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-terra-400 border-[3px] border-warm-50"></div>
          </div>
          <h1 className="text-3xl font-display font-medium text-forest-900 tracking-tight text-center">X-Link</h1>
          <p className="text-center text-[13px] font-bold tracking-widest text-forest-800/60 uppercase mt-1 mb-8">Chest X-Ray Analysis Platform</p>
        </div>

        {/* Main Card */}
        <div className="card-soft rounded-[32px] p-8 sm:p-10 relative overflow-hidden">
          
          {error && (
            <div className="mb-6 p-4 bg-red-50/80 border border-red-100 text-red-800 rounded-2xl text-[14px] flex items-start gap-3 shadow-sm animate-fade-up">
              <span className="text-lg mt-0.5">⚠️</span>
              <p className="leading-snug pt-0.5">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div>
              <label className="block text-[13px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-forest-800/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                </div>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  className="input-natural w-full pl-11 pr-4 py-4 bg-warm-50/50 border border-sage-200 rounded-2xl focus:border-sage-500 outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" 
                  placeholder="name@clinic.com" />
              </div>
            </div>
            
            <div>
              <label className="block text-[13px] font-bold tracking-[0.04em] uppercase text-forest-800/60 mb-2">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-forest-800/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                </div>
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  className="input-natural w-full pl-11 pr-16 py-4 bg-warm-50/50 border border-sage-200 rounded-2xl focus:border-sage-500 outline-none text-forest-900 placeholder-forest-800/20 text-[15px]" 
                  placeholder="Enter your password" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-800/40 hover:text-forest-800 text-[11px] font-bold tracking-[0.08em] uppercase px-2 py-1.5 rounded-lg hover:bg-forest-800/5 transition-all">
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" disabled={loading}
                className="btn-primary w-full py-4 text-warm-50 rounded-2xl font-semibold text-[15px] tracking-wide disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                    <span>Authenticating...</span>
                  </>
                ) : 'Sign In'}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[14px] text-forest-800/60">
              New patient? <Link to="/register" className="text-sage-600 hover:text-forest-800 font-bold transition-colors underline decoration-sage-300 underline-offset-4">Create account</Link>
            </p>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 mx-2" style={{animation: 'slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both'}}>
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="h-px bg-sage-200 flex-1"></div>
            <p className="text-[11px] font-bold text-forest-800/40 uppercase tracking-[0.1em]">Test Credentials</p>
            <div className="h-px bg-sage-200 flex-1"></div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2">
            {[
              ['Admin', 'admin@demo.com', 'Admin@123', '🛡️', 'terra'],
              ['Doctor', 'doctor1@demo.com', 'Doctor@123', '🩺', 'forest'],
              ['Patient', 'patient1@demo.com', 'Patient@123', '🧑', 'sage'],
              ['Radiologist', 'radio@demo.com', 'Radio@123', '🔬', 'terra'],
            ].map(([role, em, pw, icon, color]) => (
              <button key={em} onClick={() => quickLogin(em, pw)}
                className={`flex items-center gap-2 px-3 py-2 bg-warm-100/50 hover:bg-warm-100 border border-warm-200 hover:border-sage-300 rounded-[14px] transition-all group backdrop-blur-sm cursor-pointer`}>
                <span className="text-sm opacity-80 filter saturate-50 group-hover:saturate-100 transition-all">{icon}</span>
                <div className="text-left leading-none">
                  <p className="text-[12px] font-bold text-forest-800 group-hover:text-forest-900 transition-colors">{role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
        
      </div>
    </div>
  )
}
