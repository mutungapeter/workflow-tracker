import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Edit2, Send, PlayCircle, ClipboardCheck,
  RefreshCw, PlusCircle
} from 'lucide-react'
import {
  useSubmitApplication,
  useStartReview,
  useRecordDecision,
  useUpdateApplication,
  useCreateApplication,
} from '../../services/api/applications'
import ApplicationFormModal from './CreateApplication'
import ReviewerDecisionModal from './ReviewDecision'
import ConfirmModal from '../shared/ConfirmModal'


export default function ApplicationActions({ application, onSuccess, compact = false }) {
  const navigate = useNavigate()
  const [modal, setModal] = useState(null)

  const { mutate: createApp,      isPending: creating   } = useCreateApplication()
  const { mutate: updateApp,      isPending: updating   } = useUpdateApplication(application?.id)
  const { mutate: submitApp,      isPending: submitting } = useSubmitApplication()
  const { mutate: startReview,    isPending: reviewing  } = useStartReview()
  const { mutate: recordDecision, isPending: deciding   } = useRecordDecision()

  const close = () => setModal(null)

  const handleCreate = (data) => {
    createApp(data, {
      onSuccess: (app) => { toast.success('Draft created!'); close(); navigate(`/applications/${app.id}`) },
      onError: (err) => toast.error(err.response?.data?.detail || 'Failed to create.'),
    })
  }

  const handleUpdate = (data) => {
    updateApp(data, {
      onSuccess: () => { toast.success('Updated!'); close(); onSuccess?.() },
      onError: (err) => toast.error(err.response?.data?.detail || 'Failed to update.'),
    })
  }

  const handleSubmit = () => {
    submitApp(application.id, {
      onSuccess: () => { toast.success('Submitted!'); close(); onSuccess?.() },
      onError: (err) => toast.error(err.response?.data?.detail || 'Failed to submit.'),
    })
  }

  const handleStartReview = () => {
    startReview(application.id, {
      onSuccess: () => { toast.success('Review started!'); close(); onSuccess?.() },
      onError: (err) => toast.error(err.response?.data?.detail || 'Failed to start review.'),
    })
  }

  const handleDecision = ({ decision, comment }) => {
    recordDecision({ id: application.id, decision, comment }, {
      onSuccess: () => { toast.success(`Decision: ${decision}`); close(); onSuccess?.() },
      onError: (err) => toast.error(err.response?.data?.detail || 'Failed to record decision.'),
    })
  }

  const status = application?.status


  if (compact) {
    return (
      <>
        <div className="flex items-center gap-1.5 flex-wrap">
          {status === 'Draft' && (
            <>
              <OutlineBtn onClick={() => setModal('edit')}    icon={<Edit2 className="w-3.5 h-3.5" />}         label="Edit"         color="gray"  size="sm" />
              <OutlineBtn onClick={() => setModal('submit')}  icon={<Send className="w-3.5 h-3.5" />}          label="Submit"       color="teal"  size="sm" />
            </>
          )}
          {status === 'Submitted' && (
            <OutlineBtn onClick={() => setModal('review')}   icon={<PlayCircle className="w-3.5 h-3.5" />}    label="Start Review" color="blue"  size="sm" />
          )}
          {status === 'Under Review' && (
            <OutlineBtn onClick={() => setModal('decision')} icon={<ClipboardCheck className="w-3.5 h-3.5" />} label="Make Decision"    color="amber" size="sm" />
          )}
          {status === 'Need More Information' && (
            <>
              <OutlineBtn onClick={() => setModal('edit')}   icon={<Edit2 className="w-3.5 h-3.5" />}         label="Edit"         color="gray"  size="sm" />
              <OutlineBtn onClick={() => setModal('submit')} icon={<RefreshCw className="w-3.5 h-3.5" />}     label="Resubmit"     color="teal"  size="sm" />
            </>
          )}
          {(status === 'Approved' || status === 'Rejected') && (
            <span className="text-xs text-gray-300">—</span>
          )}
        </div>
        <Modals {...{ modal, close, application, handleCreate, handleUpdate, handleSubmit, handleStartReview, handleDecision, creating, updating, submitting, reviewing, deciding }} />
      </>
    )
  }


  return (
    <>
      <div className="flex flex-wrap gap-2">
        {!application && (
          <OutlineBtn onClick={() => setModal('create')} icon={<PlusCircle className="w-4 h-4" />} label="New Application" color="teal" />
        )}
        {status === 'Draft' && (
          <>
            <OutlineBtn onClick={() => setModal('edit')}   icon={<Edit2 className="w-4 h-4" />}          label="Edit"            color="gray" />
            <OutlineBtn onClick={() => setModal('submit')} icon={<Send className="w-4 h-4" />}           label="Submit"          color="teal" />
          </>
        )}
        {status === 'Submitted' && (
          <OutlineBtn onClick={() => setModal('review')}   icon={<PlayCircle className="w-4 h-4" />}    label="Start Review"    color="blue" />
        )}
        {status === 'Under Review' && (
          <OutlineBtn onClick={() => setModal('decision')} icon={<ClipboardCheck className="w-4 h-4" />} label="Record Decision" color="amber" />
        )}
        {status === 'Need More Information' && (
          <>
            <OutlineBtn onClick={() => setModal('edit')}   icon={<Edit2 className="w-4 h-4" />}         label="Edit"            color="gray" />
            <OutlineBtn onClick={() => setModal('submit')} icon={<RefreshCw className="w-4 h-4" />}     label="Resubmit"        color="teal" />
          </>
        )}
        {(status === 'Approved' || status === 'Rejected') && (
          <span className="text-sm text-gray-400 italic">No actions available</span>
        )}
      </div>
      <Modals {...{ modal, close, application, handleCreate, handleUpdate, handleSubmit, handleStartReview, handleDecision, creating, updating, submitting, reviewing, deciding }} />
    </>
  )
}



const colorStyles = {
  gray:  'border-gray-400  text-gray-600  hover:bg-gray-50  hover:border-gray-500',
  teal:  'border-teal-600  text-teal-700  hover:bg-teal-50  hover:border-teal-700',
  blue:  'border-blue-500  text-blue-600  hover:bg-blue-50  hover:border-blue-600',
  amber: 'border-amber-500 text-amber-600 hover:bg-amber-50 hover:border-amber-600',
}

const sizeStyles = {
  sm: 'px-2.5 py-1 text-xs gap-1.5',
  md: 'px-3.5 py-1.5 text-sm gap-2',
}

function OutlineBtn({ onClick, icon, label, color = 'gray', size = 'md' }) {
  return (
    <button
      onClick={onClick}
      className={`
        inline-flex items-center font-medium rounded-md border bg-white
        transition-colors duration-150 cursor-pointer
        ${colorStyles[color]}
        ${sizeStyles[size]}
      `}
    >
      {icon}
      {label}
    </button>
  )
}


function Modals({ modal, close, application, handleCreate, handleUpdate, handleSubmit, handleStartReview, handleDecision, creating, updating, submitting, reviewing, deciding }) {
  return (
    <>
      <ApplicationFormModal isOpen={modal === 'create'} onClose={close} onSubmit={handleCreate} isLoading={creating} />
      <ApplicationFormModal isOpen={modal === 'edit'}   onClose={close} onSubmit={handleUpdate} initialData={application} isLoading={updating} />
      <ConfirmModal
        isOpen={modal === 'submit'} onClose={close} onConfirm={handleSubmit} isLoading={submitting}
        title="Submit Application"
        message={`Submit ${application?.tracking_number}? You won't be able to edit it after submission.`}
        confirmLabel="Yes, Submit"
      />
      <ConfirmModal
        isOpen={modal === 'review'} onClose={close} onConfirm={handleStartReview} isLoading={reviewing}
        title="Start Review"
        message={`Start reviewing ${application?.tracking_number}?`}
        confirmLabel="Start Review"
      />
      <ReviewerDecisionModal isOpen={modal === 'decision'} onClose={close} onSubmit={handleDecision} isLoading={deciding} />
    </>
  )
}