import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase'

export default function CompleteProfile({ session }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [role, setRole] = useState(searchParams.get('role') || 'etudiant')
  const [form, setForm] = useState({ nom: '', prenom: '', specialite: '', ville: '' })
  const [saving, setSaving] = useState(false)
  const [alreadyDone, setAlreadyDone] = useState(false)

  useEffect(() => {
    // إذا كان البروفيل موجوداً مسبقاً → ريديركت
    const check = async () => {
      const { data: e } = await supabase.from('etudiants').select('id').eq('id', session.user.id).single()
      const { data: ent } = await supabase.from('entreprises').select('id').eq('id', session.user.id).single()
      if (e) { navigate('/dashboard/etudiant'); return }
      if (ent) { navigate('/dashboard/entreprise'); return }
      // Pre-fill from Google
      const meta = session.user.user_metadata
      if (meta?.full_name) {
        const parts = meta.full_name.split(' ')
        setForm(f => ({ ...f, nom: parts[0] || '', prenom: parts.slice(1).join(' ') || '' }))
      }
    }
    check()
  }, [])

  const handleSave = async () => {
    if (!form.nom) return
    setSaving(true)
    if (role === 'etudiant') {
      await supabase.from('etudiants').insert({
        id: session.user.id,
        email: session.user.email,
        nom: form.nom,
        prenom: form.prenom,
        specialite: form.specialite,
        ville: form.ville,
      })
      navigate('/dashboard/etudiant')
    } else {
      await supabase.from('entreprises').insert({
        id: session.user.id,
        email: session.user.email,
        nom: form.nom,
        ville: form.ville,
      })
      navigate('/dashboard/entreprise')
    }
    setSaving(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" dir="rtl">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🎉</div>
          <h1 className="text-2xl font-bold text-gray-900">أكمل پروفيلك</h1>
          <p className="text-gray-500 text-sm mt-1">خطوة أخيرة قبل البدء</p>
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

        <div className="space-y-4">
          {role === 'etudiant' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الاسم *</label>
                  <input value={form.nom} onChange={e => setForm({...form, nom: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="محمد" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">النسب</label>
                  <input value={form.prenom} onChange={e => setForm({...form, prenom: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="أمين" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">التخصص</label>
                <input value={form.specialite} onChange={e => setForm({...form, specialite: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  placeholder="مثال: هندسة المعلوميات" />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم الشركة *</label>
              <input value={form.nom} onChange={e => setForm({...form, nom: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="مثال: شركة المغرب للتكنولوجيا" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
            <input value={form.ville} onChange={e => setForm({...form, ville: e.target.value})}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              placeholder="الدار البيضاء" />
          </div>

          <button onClick={handleSave} disabled={saving || !form.nom}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-colors">
            {saving ? 'جاري الحفظ...' : 'ابدأ الآن 🚀'}
          </button>
        </div>
      </div>
    </div>
  )
}
