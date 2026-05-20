import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { reviewerDecisionSchema } from '../../lib/validations/application'
import Modal from '../shared/Modal'
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react'

const DECISIONS = [
  {
    value: 'Approved',
    label: 'Approve',
    description: 'Application meets all requirements',
    icon: CheckCircle2,
    idle:     'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50',
    selected: 'border-emerald-500 bg-emerald-50',
    iconColor: 'text-emerald-500',
    labelColor: 'text-emerald-800',
  },
  {
    value: 'Need More Information',
    label: 'Request More Info',
    description: 'Additional documents or details needed',
    icon: AlertCircle,
    idle:     'border-gray-200 hover:border-amber-300 hover:bg-amber-50/50',
    selected: 'border-amber-400 bg-amber-50',
    iconColor: 'text-amber-500',
    labelColor: 'text-amber-800',
  },
  {
    value: 'Rejected',
    label: 'Reject',
    description: 'Application does not meet requirements',
    icon: XCircle,
    idle:     'border-gray-200 hover:border-red-300 hover:bg-red-50/50',
    selected: 'border-red-400 bg-red-50',
    iconColor: 'text-red-500',
    labelColor: 'text-red-800',
  },
]

export default function ReviewerDecisionModal({ isOpen, onClose, onSubmit, isLoading }) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewerDecisionSchema),
    defaultValues: { decision: '', comment: '' },
  })

  const decision = watch('decision')
  const commentRequired = ['Rejected', 'Need More Information'].includes(decision)

  useEffect(() => {
    if (isOpen) reset({ decision: '', comment: '' })
  }, [isOpen, reset])

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record Decision" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        <div className="space-y-2">
          <label className="label">Decision</label>
          <div className="space-y-2">
            {DECISIONS.map((d) => {
              const Icon = d.icon
              const isSelected = decision === d.value
              return (
                <label key={d.value} className="cursor-pointer block">
                  <input
                    type="radio"
                    value={d.value}
                    {...register('decision')}
                    className="sr-only"
                  />
                  <div className={`flex items-center gap-3 border rounded-lg px-4 py-3 transition-all ${isSelected ? d.selected : d.idle}`}>
                    <Icon className={`w-5 h-5 shrink-0 ${isSelected ? d.iconColor : 'text-gray-300'}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${isSelected ? d.labelColor : 'text-gray-700'}`}>
                        {d.label}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{d.description}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 shrink-0 transition-all ${
                      isSelected ? `${d.iconColor} border-current bg-current` : 'border-gray-300'
                    }`} />
                  </div>
                </label>
              )
            })}
          </div>
          {errors.decision && <p className="error-msg">{errors.decision.message}</p>}
        </div>

        <div>
          <label className="label">
            Comment {commentRequired && <span className="text-red-500">*</span>}
          </label>
          <textarea
            {...register('comment')}
            rows={3}
            className={`input resize-none ${errors.comment ? 'input-error' : ''}`}
            placeholder={commentRequired ? 'Required — explain your decision...' : 'Optional notes...'}
          />
          {errors.comment && <p className="error-msg">{errors.comment.message}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isLoading || !decision} className="btn-primary">
            {isLoading ? 'Submitting...' : 'Submit Decision'}
          </button>
        </div>
      </form>
    </Modal>
  )
}