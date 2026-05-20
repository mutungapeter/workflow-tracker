import { LayoutDashboard } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const location = useLocation()
 
  return (
    <>
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/applications" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">WT</span>
              </div>
              <span className="font-semibold text-gray-900 text-base">Workflow Tracker</span>
            </Link>

            {/* Nav links */}
            <div className="flex items-center gap-2">
              <Link
                to="/applications"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/applications')
                    ? 'text-primary-700 bg-primary-50'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Applications
              </Link>

             
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}