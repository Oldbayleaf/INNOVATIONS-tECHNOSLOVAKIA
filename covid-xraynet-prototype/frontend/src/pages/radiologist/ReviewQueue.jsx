import React, { useState, useEffect } from 'react'
import { getUnreviewedScansApi, reviewScanApi, getScanResultApi } from '../../api'
import HeatmapViewer from '../../components/HeatmapViewer'

export default function ReviewQueue() {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedScan, setSelectedScan] = useState(null)
  const [scanDetail, setScanDetail] = useState(null)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getUnreviewedScansApi().then(d => { setScans(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const handleReview = async (scanId) => {
    setSelectedScan(scanId)
    try {
      const detail = await getScanResultApi(scanId)
      setScanDetail(detail)
    } catch(e) { alert(e.message) }
  }

  const handleSubmitReview = async () => {
    if (!notes.trim()) { alert('Please add review notes'); return }
    setSaving(true)
    try {
      await reviewScanApi(selectedScan, { notes })
      setScans(prev => prev.filter(s => s.id !== selectedScan))
      setSelectedScan(null); setScanDetail(null); setNotes('')
    } catch(e) { alert(e.message) }
    finally { setSaving(false) }
  }

  if (loading) return (
    <div className="min-h-screen bg-warm-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-[16px] h-12 w-12 border-b-4 border-sage-200 border-t-4 border-t-forest-800 mx-auto"></div>
        <p className="text-forest-800/60 font-bold tracking-widest uppercase text-[11px] mt-4">Loading queue...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-warm-50 py-8 relative overflow-hidden">
      {/* Organic Background */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#C8DDB8'}}></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-20 mix-blend-multiply filter blur-[100px] pointer-events-none" style={{background: '#EFE8D6'}}></div>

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

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <div className="mb-8 p-6 bg-warm-100/50 rounded-[24px] border border-sage-200/50 inline-block w-full sm:w-auto">
          <h1 className="text-3xl font-display font-medium text-forest-900 mb-1">Unreviewed Scans</h1>
          <p className="text-[14px] text-forest-800/60 font-medium">Sorted by risk score <span className="opacity-60">(highest first)</span></p>
        </div>

        {scanDetail && (
          <div className="fixed inset-0 bg-forest-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="card-natural max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative">
              
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-sage-200/50">
                <h2 className="text-2xl font-display font-medium text-forest-900">Scan Review Panel</h2>
                <button onClick={() => { setSelectedScan(null); setScanDetail(null); setNotes('') }} className="w-10 h-10 rounded-full flex items-center justify-center bg-warm-100 text-forest-800/60 hover:text-forest-900 hover:bg-warm-200 transition-colors text-lg">✕</button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-4">Radiology Heatmap</h3>
                  <div className="bg-warm-50 rounded-[24px] overflow-hidden p-1 border-2 border-sage-100 shadow-sm relative">
                    {scanDetail.scan?.original_image_path && scanDetail.scan?.heatmap_image_path ? (
                      <HeatmapViewer
                        originalUrl={`http://localhost:8000/${scanDetail.scan.original_image_path.replace(/\\/g,'/')}`}
                        heatmapUrl={`http://localhost:8000/${scanDetail.scan.heatmap_image_path.replace(/\\/g,'/')}`}
                      />
                    ) : (
                      <div className="w-full aspect-square flex items-center justify-center text-forest-800/40">Images not available</div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-[13px] font-bold tracking-widest text-forest-800/50 uppercase mb-4">AI Analysis</h3>
                  
                  <div className="bg-warm-50 p-5 rounded-[20px] border border-sage-200/60 shadow-sm">
                    <p className="text-[12px] font-bold tracking-widest uppercase text-forest-800/50 mb-2 block">Prediction</p>
                    <span className={`px-4 py-1.5 rounded-[10px] text-[14px] font-bold tracking-wide inline-block border ${scanDetail.scan?.prediction_label!=='normal'?'bg-terra-50 text-terra-700 border-terra-200':'bg-sage-50 text-sage-700 border-sage-200'}`}>
                      {scanDetail.scan?.prediction_label!=='normal'?(scanDetail.scan.prediction_label.replace('_', ' ') + ' detected').toUpperCase():'Normal lungs'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-warm-50 p-5 rounded-[20px] border border-sage-200/60 shadow-sm">
                      <p className="text-[12px] font-bold tracking-widest uppercase text-forest-800/50 mb-1">Abnormality Prob.</p>
                      <p className={`text-3xl font-display font-medium ${scanDetail.scan?.abnormality_probability > 0.5 ? 'text-terra-600' : 'text-sage-600'}`}>{((scanDetail.scan?.abnormality_probability||0)*100).toFixed(1)}%</p>
                    </div>
                    <div className="bg-warm-50 p-5 rounded-[20px] border border-sage-200/60 shadow-sm">
                      <p className="text-[12px] font-bold tracking-widest uppercase text-forest-800/50 mb-1">Risk Score</p>
                      <p className="text-3xl font-display font-medium text-forest-900">{((scanDetail.scan?.risk_score||0)*100).toFixed(0)}%</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-sage-200/50 mt-4">
                    <label className="block text-[13px] font-bold tracking-widest text-forest-800/60 uppercase mb-2">Radiologist Notes <span className="text-terra-600">*</span></label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4}
                      className="input-natural w-full px-4 py-3"
                      placeholder="Enter verified diagnostic notes for the attending physician..." />
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4 border-t border-sage-200/50 pt-6">
                <button onClick={() => { setSelectedScan(null); setScanDetail(null); setNotes('') }} className="px-6 py-3.5 bg-warm-100 text-forest-800/80 rounded-[14px] font-bold tracking-wide hover:bg-warm-200 transition-colors">
                  Cancel
                </button>
                <button onClick={handleSubmitReview} disabled={saving}
                  className="flex-1 py-3.5 bg-forest-900 text-warm-50 rounded-[14px] font-bold tracking-wide hover:bg-forest-800 transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:shadow-none flex items-center justify-center gap-2">
                  {saving ? (
                    <span className="w-5 h-5 border-2 border-sage-200 border-t-warm-50 rounded-full animate-spin"></span>
                  ) : 'Mark as Reviewed & Validated'}
                </button>
              </div>
            </div>
          </div>
        )}

        {scans.length === 0 ? (
          <div className="text-center py-24 card-natural">
            <div className="w-20 h-20 bg-sage-100 rounded-[24px] flex items-center justify-center mx-auto mb-5 text-4xl shadow-sm border border-sage-200">✨</div>
            <p className="text-2xl font-display font-medium text-forest-900 mb-1">All clear!</p>
            <p className="text-[15px] text-forest-600/70">All scans in the system have been successfully reviewed.</p>
          </div>
        ) : (
          <div className="card-natural overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-warm-50/80 border-b border-sage-200/60">
                  <tr className="text-[11px] font-bold tracking-widest text-forest-800/50 uppercase">
                    <th className="px-6 py-4">Date Submitted</th>
                    <th className="px-6 py-4">Patient Profile</th>
                    <th className="px-6 py-4">AI Probs</th>
                    <th className="px-6 py-4">Urgency</th>
                    <th className="px-6 py-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage-200/30">
                  {scans.map(s => (
                    <tr key={s.id} className="hover:bg-warm-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="font-bold text-forest-900 block">{s.created_at ? new Date(s.created_at).toLocaleDateString() : '-'}</span>
                        <span className="text-[12px] text-forest-800/50">{s.created_at ? new Date(s.created_at).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}) : '-'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-warm-50 border border-sage-200/50 px-2 py-1 rounded font-medium text-[13px] text-forest-800 inline-block">{s.patient_age}y / {s.patient_sex}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-4 items-center">
                          <div className="w-16">
                            <span className="block text-[10px] uppercase font-bold text-forest-800/40 tracking-wider">ABNORM</span>
                            <span className={`font-bold ${((s.abnormality_probability||0)*100)>50?'text-terra-600':'text-sage-600'}`}>{((s.abnormality_probability||0)*100).toFixed(1)}%</span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase font-bold text-forest-800/40 tracking-wider">RISK</span>
                            <span className="font-bold text-forest-900">{((s.risk_score||0)*100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1.5 rounded-[8px] text-[10px] font-bold uppercase tracking-widest border
                          ${s.urgency_tier==='critical'?'bg-terra-50 text-terra-700 border-terra-200':s.urgency_tier==='urgent'?'bg-amber-50 text-amber-700 border-amber-200':'bg-sage-50 text-sage-700 border-sage-200'}`}>
                          {s.urgency_tier}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => handleReview(s.id)}
                          className="px-5 py-2.5 bg-warm-100 text-forest-900 border border-sage-300 rounded-[10px] text-[13px] font-bold hover:bg-forest-900 hover:text-warm-50 hover:border-forest-800 transition-all shadow-sm group-hover:shadow-md">
                          Review Scan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
