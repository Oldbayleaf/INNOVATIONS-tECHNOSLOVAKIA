import React, { useEffect, useRef } from 'react'

export default function DonutChart({ data, title }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!data || !window.Chart) return
    const ctx = canvasRef.current.getContext('2d')
    const existing = window.Chart.getChart(canvasRef.current)
    if (existing) existing.destroy()

    new window.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Critical', 'Urgent', 'Routine'],
        datasets: [{
          data: [data.critical || 0, data.urgent || 0, data.routine || 0],
          backgroundColor: ['#DC2626', '#D97706', '#16A34A'],
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' },
          title: { display: !!title, text: title }
        }
      }
    })
  }, [data, title])

  return <canvas ref={canvasRef} />
}
