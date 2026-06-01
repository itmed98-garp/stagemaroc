import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Offres from './pages/Offres'
import OffreDetail from './pages/OffreDetail'
import DashboardEtudiant from './pages/DashboardEtudiant'
import DashboardEntreprise from './pages/DashboardEntreprise'
import CompleteProfile from './pages/CompleteProfile'

function ProtectedRoute({ children, session }) {
  if (!session) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing session={session} />} />
        <Route path="/login" element={session ? <Navigate to="/offres" /> : <Login />} />
        <Route path="/register" element={session ? <Navigate to="/offres" /> : <Register />} />
        <Route path="/offres" element={<Offres session={session} />} />
        <Route path="/offres/:id" element={<OffreDetail session={session} />} />
        <Route path="/complete-profile" element={
          <ProtectedRoute session={session}>
            <CompleteProfile session={session} />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/etudiant" element={
          <ProtectedRoute session={session}>
            <DashboardEtudiant session={session} />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/entreprise" element={
          <ProtectedRoute session={session}>
            <DashboardEntreprise session={session} />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
