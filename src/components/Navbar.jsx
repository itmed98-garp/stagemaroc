import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

export default function Navbar({ session }) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userRole, setUserRole] = useState(null)

  useEffect(() => {
    if (session) {
      // نحدد نوع المستخدم
      const checkRole = async () => {
        const { data: etudiant } = await supabase
          .from('etudiants')
          .select('id')
          .eq('id', session.user.id)
          .single()
        if (etudiant) { setUserRole('etudiant'); return }
        const { data: entreprise } = await supabase
          .from('entreprises')
          .select('id')
          .eq('id', session.user.id)
          .single()
        if (entreprise) setUserRole('entreprise')
      }
      checkRole()
    }
  }, [session])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const dashboardLink = userRole === 'entreprise'
    ? '/dashboard/entreprise'
    : '/dashboard/etudiant'

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo — إذا مسجل يرجع للداشبورد، إذا لا يرجع للصفحة الرئيسية */}
        <Link to={session ? dashboardLink : '/'} className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="font-bold text-green-700 text-lg">StageMaroc</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/offres" className="text-gray-600 hover:text-green-600 font-medium transition-colors">
            العروض
          </Link>
          {session ? (
            <>
              <Link to={dashboardLink} className="text-gray-600 hover:text-green-600 font-medium transition-colors">
                لوحة التحكم
              </Link>
              <button
                onClick={handleLogout}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                خروج
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-green-600 font-medium transition-colors">
                دخول
              </Link>
              <Link to="/register" className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg font-medium transition-colors">
                تسجيل مجاني
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t px-4 py-3 flex flex-col gap-3">
          <Link to="/offres" className="text-gray-700 font-medium py-2" onClick={() => setMenuOpen(false)}>العروض</Link>
          {session ? (
            <>
              <Link to={dashboardLink} className="text-gray-700 font-medium py-2" onClick={() => setMenuOpen(false)}>لوحة التحكم</Link>
              <button onClick={handleLogout} className="text-right text-red-600 font-medium py-2">خروج</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 font-medium py-2" onClick={() => setMenuOpen(false)}>دخول</Link>
              <Link to="/register" className="bg-green-600 text-white px-4 py-2 rounded-lg text-center font-medium" onClick={() => setMenuOpen(false)}>تسجيل مجاني</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
