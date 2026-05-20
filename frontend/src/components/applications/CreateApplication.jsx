import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { applicationSchema } from '../../lib/validations/application'
import Modal from '../shared/Modal'

const APPLICATION_TYPES = [
  'Recordation',
  'Renewal',
  'Change of Ownership',
  'Change of Name',
  'Discontinuation',
]

export default function ApplicationFormModal({ isOpen, onClose, onSubmit, initialData, isLoading }) {
  const isEditing = !!initialData

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: initialData || {},
  })

  
  useEffect(() => {
    if (isOpen) reset(initialData || {})
  }, [isOpen, initialData, reset])

  const onValid = (data) => onSubmit(data)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Application' : 'New Application'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onValid)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="label">Applicant Name</label>
            <input
              {...register('applicant_name')}
              className={`input ${errors.applicant_name ? 'input-error' : ''}`}
              placeholder="John Doe"
            />
            {errors.applicant_name && <p className="error-msg">{errors.applicant_name.message}</p>}
          </div>

          <div>
            <label className="label">Applicant Email</label>
            <input
              {...register('applicant_email')}
              type="email"
              className={`input ${errors.applicant_email ? 'input-error' : ''}`}
              placeholder="john@example.com"
            />
            {errors.applicant_email && <p className="error-msg">{errors.applicant_email.message}</p>}
          </div>

          <div>
            <label className="label">Company Name</label>
            <input
              {...register('company_name')}
              className={`input ${errors.company_name ? 'input-error' : ''}`}
              placeholder="Acme Ltd"
            />
            {errors.company_name && <p className="error-msg">{errors.company_name.message}</p>}
          </div>

          <div>
            <label className="label">Application Type</label>
            <select
              {...register('application_type')}
              className={`input ${errors.application_type ? 'input-error' : ''}`}
            >
              <option value="">Select type...</option>
              {APPLICATION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.application_type && <p className="error-msg">{errors.application_type.message}</p>}
          </div>
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            {...register('description')}
            rows={4}
            className={`input resize-none ${errors.description ? 'input-error' : ''}`}
            placeholder="Describe your application..."
          />
          {errors.description && <p className="error-msg">{errors.description.message}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isLoading} className="btn-primary">
            {isLoading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Draft'}
          </button>
        </div>
      </form>
    </Modal>
  )
}