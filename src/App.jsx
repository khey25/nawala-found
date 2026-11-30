import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import AuditLogs from './pages/AuditLogs'
import ArchivedPage from './pages/ArchivedPage'
import Login from './pages/Login'
import Signup from './pages/Signup'
import { ToastProvider } from './components/Toast'

export default function App() {
  return (
    <ToastProvider>
    <div className="min-h-screen bg-white font-sans text-stone-800 antialiased">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {/* old links still work */}
          <Route path="/surrendered" element={<Navigate to="/" replace />} />
          <Route path="/claimed" element={<Navigate to="/?tab=claimed" replace />} />
          <Route path="/archived" element={<ArchivedPage />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
    </ToastProvider>
  )
}
