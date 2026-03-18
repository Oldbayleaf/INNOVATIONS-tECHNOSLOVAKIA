import React, { useEffect, useRef } from 'react'

export default function TrendLine({ data, title }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!data || !data.length || !window.Chart) return
    const ctx = canvasRef.current.getContext('2d')
    const existing = window.Chart.getChart(canvasRef.current)
    if (existing) existing.destroy()

    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(d => d.date ? d.date.slice(5) : ''),
        datasets: [
          {
            label: 'COVID+',
            data: data.map(d => d.positive_count),
            borderColor: '#DC2626',
            backgroundColor: 'rgba(220, 38, 38, 0.1)',
            fill: true,
            tension: 0.3,
          },
          {
            label: 'Total',
            data: data.map(d => d.total_count),
            borderColor: '#0D9488',
            backgroundColor: 'rgba(13, 148, 136, 0.1)',
            fill: true,
            tension: 0.3,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' }, title: { display: !!title, text: title } },
        scales: { y: { beginAtZero: true } }
      }
    })
  }, [data, title])

  return <canvas ref={canvasRef} />
}
