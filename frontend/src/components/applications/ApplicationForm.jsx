import { useState } from 'react'

const APPLICATION_TYPES = [
  'Recordation',
  'Renewal',
  'Change of Ownership',
  'Change of Name',
  'Discontinuation',
]

export default function ApplicationForm({ initialData = {}, onSubmit, isLoading }) {
  const [form, setForm] = useState({
    applicant_name:   initialData.applicant_name   || '',
    applicant_email:  initialData.applicant_email  || '',
    company_name:     initialData.company_name     || '',
    application_type: initialData.application_type || '',
    description:      initialData.description      || '',
  })

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="label">Applicant Name</label>
          <input
            name="applicant_name"
            value={form.applicant_name}
            onChange={handleChange}
            required
            className="input"
            placeholder="John Doe"
          />
        </div>
        <div>
          <label className="label">Applicant Email</label>
          <input
            name="applicant_email"
            type="email"
            value={form.applicant_email}
            onChange={handleChange}
            required
            className="input"
            placeholder="john@example.com"
          />
        </div>
        <div>
          <label className="label">Company Name</label>
          <input
            name="company_name"
            value={form.company_name}
            onChange={handleChange}
            required
            className="input"
            placeholder="Acme Ltd"
          />
        </div>
        <div>
          <label className="label">Application Type</label>
          <select
            name="application_type"
            value={form.application_type}
            onChange={handleChange}
            required
            className="input"
          >
            <option value="">Select type...</option>
            {APPLICATION_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          required
          rows={4}
          className="input resize-none"
          placeholder="Describe your application..."
        />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => window.history.back()} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Saving...' : 'Save Draft'}
        </button>
      </div>
    </form>
  )
}