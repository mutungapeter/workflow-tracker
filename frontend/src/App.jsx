import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ApplicationListPage from './pages/ApplicationListPage'
import ApplicationDetailPage from './pages/ApplicationDetailPage'
import CreateApplicationPage from './pages/CreateApplicationPage'
import EditApplicationPage from './pages/EditApplicationPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/applications" replace />} />
        <Route path="applications" element={<ApplicationListPage />} />
        <Route path="applications/new" element={<CreateApplicationPage />} />
        <Route path="applications/:id" element={<ApplicationDetailPage />} />
        <Route path="applications/:id/edit" element={<EditApplicationPage />} />
      </Route>
    </Routes>
  )
}