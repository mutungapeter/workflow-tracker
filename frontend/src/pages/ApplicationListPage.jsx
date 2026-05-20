import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useApplications } from "../services/api/applications";
import StatusBadge from "../components/applications/StatusBadge";
import ApplicationActions from "../components/applications/ApplicationActions";
import Pagination from "../components/shared/Pagination";
import Select from "../components/shared/Select";

const STATUS_OPTIONS = [
  { value: "Draft", label: "Draft" },
  { value: "Submitted", label: "Submitted" },
  { value: "Under Review", label: "Under Review" },
  { value: "Need More Information", label: "Need More Information" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

const TYPE_OPTIONS = [
  { value: "Recordation", label: "Recordation" },
  { value: "Renewal", label: "Renewal" },
  { value: "Change of Ownership", label: "Change of Ownership" },
  { value: "Change of Name", label: "Change of Name" },
  { value: "Discontinuation", label: "Discontinuation" },
];

const PAGE_SIZE = 10;

export default function ApplicationListPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState(null);
  const [typeFilter, setTypeFilter] = useState(null);

  const params = {
    page,
    page_size: PAGE_SIZE,
    ...(statusFilter && { status: statusFilter.value }),
    ...(typeFilter && { application_type: typeFilter.value }),
  };

  const { data, isLoading, isError } = useApplications(params);

  const applications = Array.isArray(data) ? data : data?.results || [];
  const total = data?.count ?? applications.length;

  const handleStatusChange = (opt) => {
    setStatusFilter(opt);
    setPage(1);
  };
  const handleTypeChange = (opt) => {
    setTypeFilter(opt);
    setPage(1);
  };

  const hasFilters = statusFilter || typeFilter;
  const clearAll = () => {
    setStatusFilter(null);
    setTypeFilter(null);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage and track all workflow applications
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-row justify-end">
        <ApplicationActions />
      </div>
      <div className="flex justify-end">
        <div className="flex items-center gap-2">
          <div className="w-44">
            <Select
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={handleStatusChange}
              placeholder="All Statuses"
              accentColor="emerald"
              hideFooter
            />
          </div>
          <div className="w-44">
            <Select
              options={TYPE_OPTIONS}
              value={typeFilter}
              onChange={handleTypeChange}
              placeholder="All Types"
              accentColor="emerald"
              hideFooter
            />
          </div>

          {hasFilters && (
            <button
              onClick={clearAll}
              className="text-xs text-primary-700 hover:underline font-medium whitespace-nowrap px-1"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-7 h-7 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-red-500">
            Failed to load applications.
          </div>
        ) : applications.length === 0 ? (
          <div className="p-12 text-center">
            <Search className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No applications found</p>
            <p className="text-sm text-gray-300 mt-1">
              Try adjusting your filters
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {[
                      "Tracking No.",
                      "Applicant",
                      "Company",
                      "Type",
                      "Status",
                      "Created",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {applications.map((app) => (
                    <tr
                      key={app.id}
                      className="hover:bg-gray-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/applications/${app.id}`}
                          className="font-inter text-primary-700 font-bold hover:underline text-xs"
                        >
                          {app.tracking_number}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">
                        {app.applicant_name}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {app.company_name}
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs">
                        {app.application_type}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs whitespace-nowrap">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <ApplicationActions application={app} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-gray-100 px-5">
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={total}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
