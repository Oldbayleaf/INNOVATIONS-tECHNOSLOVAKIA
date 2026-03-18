import React, { useRef, useState, useEffect } from 'react'

export default function HeatmapViewer({ originalUrl, heatmapUrl }) {
  const canvasRef = useRef(null)
  const [opacity, setOpacity] = useState(50)
  const [imagesLoaded, setImagesLoaded] = useState(false)
  const origRef = useRef(null)
  const heatRef = useRef(null)

  useEffect(() => {
    const original = new Image()
    const heatmap = new Image()
    original.crossOrigin = 'anonymous'
    heatmap.crossOrigin = 'anonymous'
    let loadCount = 0
    const onLoad = () => {
      loadCount++
      if (loadCount === 2) {
        origRef.current = original
        heatRef.current = heatmap
        setImagesLoaded(true)
      }
    }
    original.onload = onLoad
    heatmap.onload = onLoad
    original.onerror = () => { origRef.current = null }
    heatmap.onerror = () => { heatRef.current = null }
    original.src = originalUrl
    heatmap.src = heatmapUrl
  }, [originalUrl, heatmapUrl])

  useEffect(() => {
    if (imagesLoaded) draw()
  }, [opacity, imagesLoaded])

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas || !origRef.current) return
    const ctx = canvas.getContext('2d')
    const img = origRef.current
    const hm = heatRef.current
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetWidth
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    if (hm) {
      ctx.globalAlpha = opacity / 100
      ctx.drawImage(hm, 0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = 1
    }
  }

  const downloadBlended = () => {
    const link = document.createElement('a')
    link.download = 'xray-analysis.png'
    link.href = canvasRef.current.toDataURL()
    link.click()
  }

  return (
    <div className="flex flex-col gap-4">
      <canvas ref={canvasRef} className="w-full rounded-2xl border-2 border-sage-100 shadow-sm" style={{aspectRatio:'1/1'}} />
      {!imagesLoaded && (
        <div className="w-full w-full aspect-square bg-warm-100 rounded-2xl animate-pulse flex items-center justify-center text-forest-800/40 font-medium">
          Loading X-ray...
        </div>
      )}
      <div className="flex items-center gap-4 bg-warm-50 p-2 rounded-xl border border-sage-200/50">
        <button onClick={() => setOpacity(0)}
          className="text-[12px] font-bold tracking-wide uppercase px-3 py-1.5 border border-sage-200 text-forest-800/70 rounded-lg hover:bg-sage-100 transition-colors">
          Original
        </button>
        <input type="range" min="0" max="100" value={opacity}
          onChange={e => setOpacity(Number(e.target.value))}
          className="flex-1 accent-terra-600" />
        <button onClick={() => setOpacity(100)}
          className="text-[12px] font-bold tracking-wide uppercase px-3 py-1.5 border border-terra-200 text-terra-700 rounded-lg hover:bg-terra-50 transition-colors">
          Heatmap
        </button>
      </div>
      <div className="text-[12px] font-bold tracking-widest uppercase text-forest-800/40 mt-1 text-center border-t border-sage-200/30 pt-3">Heatmap intensity: {opacity}%</div>
      <button onClick={downloadBlended}
        className="text-[13px] font-medium text-terra-600 hover:text-terra-800 transition-colors text-center inline-flex items-center justify-center gap-1.5 mx-auto">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
        Download blended image
      </button>
    </div>
  )
}
