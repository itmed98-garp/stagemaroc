import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

export default function Register() {
  const navigate = useNavigate()
  const [role, setRole] = useState('etudiant')
  const [form, setForm] = useState({ email: '', password: '', nom: '', prenom: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // الخطوة 1: تسجيل المستخدم
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      })

      if (signUpError) throw new Error(signUpError.message)

      // الخطوة 2: دخول مباشر لجلب الـ session
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      })

      if (signInError) throw new Error(signInError.message)

      const userId = signInData.user.id

      // الخطوة 3: إضافة البروفيل مع session نشطة
      if (role === 'etudiant') {
        const { error: insertError } = await supabase.from('etudiants').insert({
          id: userId,
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
        })
        if (insertError) throw new Error('فشل إنشاء البروفيل: ' + insertError.message)
        navigate('/dashboard/etudiant')
      } else {
        const { error: insertError } = await supabase.from('entreprises').insert({
          id: userId,
          nom: form.nom,
          email: form.email,
        })
        if (insertError) throw new Error('فشل إنشاء البروفيل: ' + insertError.message)
        navigate('/dashboard/entreprise')
      }

    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10" dir="rtl">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="font-bold text-green-700 text-xl">StageMaroc</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">إنشاء حساب مجاني</h1>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
          <button onClick={() => setRole('etudiant')}
            className={`flex-1 py-2 rounded-lg font-medium text-sm transition-all ${role === 'etudiant' ? 'bg-white shadow text-green-700' : 'text-gray-500'}`}>
            🎓 أنا طالب
          </button>
          <button onClick={() => setRole('entreprise')}
            className={`flex-1 py-2 rounded-lg font-medium text-sm transition-all ${role === 'entreprise' ? 'bg-white shadow text-green-700' : 'text-gray-500'}`}>
            🏢 أنا شركة
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm break-all">
              ⚠️ {error}
            </div>
          )}

          {role === 'etudiant' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                <input name="nom" value={form.nom} onChange={handleChange} required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  placeholder="محمد" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">النسب</label>
                <input name="prenom" value={form.prenom} onChange={handleChange} required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  placeholder="أمين" />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم الشركة</label>
              <input name="nom" value={form.nom} onChange={handleChange} required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="مثال: شركة المغرب للتكنولوجيا" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="exemple@gmail.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="6 أحرف على الأقل" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-colors">
            {loading ? '⏳ جاري التسجيل...' : 'إنشاء الحساب مجاناً'}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-5 text-sm">
          عندك حساب؟{' '}
          <Link to="/login" className="text-green-600 font-semibold hover:underline">ادخل هنا</Link>
        </p>
      </div>
    </div>
  )
}
