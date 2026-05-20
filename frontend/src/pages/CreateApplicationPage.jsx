import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useCreateApplication } from '../services/api/applications'
import ApplicationForm from '../components/applications/ApplicationForm'

export default function CreateApplicationPage() {
  const navigate = useNavigate()
  const { mutate, isPending } = useCreateApplication()

  const handleSubmit = (data) => {
    mutate(data, {
      onSuccess: (app) => {
        toast.success('Application draft created!')
        navigate(`/applications/${app.id}`)
      },
      onError: (err) => {
        toast.error(err.response?.data?.detail || 'Failed to create application.')
      },
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Application</h1>
        <p className="text-sm text-gray-500 mt-1">Fill in the details to create a draft</p>
      </div>
      <div className="card">
        <ApplicationForm onSubmit={handleSubmit} isLoading={isPending} />
      </div>
    </div>
  )
}