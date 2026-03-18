import React from 'react'

export default function StepForm({ steps, currentStep, onStepClick }) {
  return (
    <div className="flex items-center justify-center mb-10 w-full overflow-x-auto pb-4">
      <div className="flex items-center min-w-max px-2">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center">
            <button
              onClick={() => onStepClick && onStepClick(idx)}
              className={`flex items-center justify-center w-10 h-10 rounded-[14px] text-[15px] font-bold transition-all duration-300
                ${idx < currentStep ? 'bg-forest-800 text-warm-50 shadow-sm' :
                  idx === currentStep ? 'bg-forest-800 text-warm-50 ring-4 ring-sage-200 shadow-md transform -translate-y-0.5' :
                  'bg-warm-100 text-forest-800/40 border border-warm-200 hover:bg-warm-200'}`}>
              {idx < currentStep ? '✓' : idx + 1}
            </button>
            <span className={`ml-3 text-[14px] font-medium transition-colors ${idx === currentStep ? 'text-forest-900 font-bold' : idx < currentStep ? 'text-forest-800/80' : 'text-forest-800/40'}`}>
              {step}
            </span>
            {idx < steps.length - 1 && (
              <div className={`w-8 sm:w-16 h-[2px] mx-3 sm:mx-4 rounded-full transition-colors ${idx < currentStep ? 'bg-forest-800' : 'bg-warm-200'}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
