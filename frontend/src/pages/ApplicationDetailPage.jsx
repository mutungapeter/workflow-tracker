import { useParams, Link } from "react-router-dom";
import { useApplication } from "../services/api/applications";
import StatusBadge from "../components/applications/StatusBadge";
import ApplicationActions from "../components/applications/ApplicationActions";
import { MoveLeft } from "lucide-react";

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const { data: app, isLoading, isError, refetch } = useApplication(id);

  if (isLoading)
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (isError)
    return (
      <div className="text-center py-24">
        <p className="text-red-500 font-medium">Application not found.</p>
        <Link
          to="/applications"
          className="text-sm text-primary-600 hover:underline mt-2 inline-block"
        >
          ← Back to list
        </Link>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <Link
        to="/applications"
        className="btn-secondary flex w-fit items-center gap-1"
      >
        <MoveLeft className="w-3 h-3" />
        <span>Back</span>
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900 font-mono">
              {app.tracking_number}
            </h1>
            <StatusBadge status={app.status} />
          </div>
          <p className="text-sm text-gray-500 mt-1">{app.application_type}</p>
        </div>
        <ApplicationActions application={app} onSuccess={refetch} />
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-2">
          Application Details
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
          <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Applicant Name</span>
          <span className="text-sm text-gray-900">{app.applicant_name || "—"}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
          <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Applicant Email</span>
          <span className="text-sm text-gray-900">{app.applicant_email || "—"}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
          <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Company Name</span>
          <span className="text-sm text-gray-900">{app.company_name || "—"}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
          <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Application Type</span>
          <span className="text-sm text-gray-900">{app.application_type || "—"}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
          <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Description</span>
          <span className="text-sm text-gray-900">{app.description || "—"}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
          <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Created</span>
          <span className="text-sm text-gray-900">{new Date(app.created_at).toLocaleString()}</span>
        </div>

        {app.submitted_at && (
          <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50">
            <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Submitted</span>
            <span className="text-sm text-gray-900">{new Date(app.submitted_at).toLocaleString()}</span>
          </div>
        )}

        {app.reviewed_at && (
          <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-gray-50 last:border-0">
            <span className="text-sm font-medium text-gray-500 w-44 shrink-0">Reviewed</span>
            <span className="text-sm text-gray-900">{new Date(app.reviewed_at).toLocaleString()}</span>
          </div>
        )}

        {app.reviewer_comment && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">
              Reviewer Comment
            </p>
            <p className="text-sm text-amber-900">{app.reviewer_comment}</p>
          </div>
        )}
      </div>
    </div>
  );
}