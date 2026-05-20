import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApplication, useUpdateApplication } from '../services/api/applications'
import ApplicationForm from '../components/applications/ApplicationForm'

export default function EditApplicationPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: application, isLoading } = useApplication(id)
  const { mutate, isPending } = useUpdateApplication(id)

  const handleSubmit = (data) => {
    mutate(data, {
      onSuccess: () => {
        toast.success('Application updated!')
        navigate(`/applications/${id}`)
      },
      onError: (err) => {
        toast.error(err.response?.data?.detail || 'Failed to update application.')
      },
    })
  }

  if (isLoading) return <div className="text-center py-12 text-gray-400">Loading...</div>

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Application</h1>
        <p className="text-sm text-gray-500 mt-1 font-mono">{application?.tracking_number}</p>
      </div>
      <div className="card">
        <ApplicationForm
          initialData={application}
          onSubmit={handleSubmit}
          isLoading={isPending}
        />
      </div>
    </div>
  )
}