import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import Navbar from '../components/Navbar'

const STATUS_LABELS = {
  en_attente: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
  accepte: { label: '✓ مقبول', color: 'bg-green-100 text-green-700' },
  refuse: { label: '✗ مرفوض', color: 'bg-red-100 text-red-700' },
  en_cours: { label: 'قيد المعالجة', color: 'bg-blue-100 text-blue-700' },
}

export default function DashboardEtudiant({ session }) {
  const [profile, setProfile] = useState(null)
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('candidatures')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const { data: prof } = await supabase
      .from('etudiants')
      .select('*')
      .eq('id', session.user.id)
      .single()

    const { data: cands } = await supabase
      .from('candidatures')
      .select('*, offres(titre, ville, duree, entreprises(nom))')
      .eq('etudiant_id', session.user.id)
      .order('created_at', { ascending: false })

    setProfile(prof)
    setEditForm(prof || {})
    setCandidatures(cands || [])
    setLoading(false)
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    await supabase.from('etudiants').update({
      nom: editForm.nom,
      prenom: editForm.prenom,
      telephone: editForm.telephone,
      ville: editForm.ville,
      niveau: editForm.niveau,
      specialite: editForm.specialite,
    }).eq('id', session.user.id)
    await fetchData()
    setSaving(false)
  }

  const handleCVUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const path = `${session.user.id}/cv_${Date.now()}.pdf`
    const { error } = await supabase.storage.from('cvs').upload(path, file, { upsert: true })
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('cvs').getPublicUrl(path)
      await supabase.from('etudiants').update({ cv_url: publicUrl }).eq('id', session.user.id)
      await fetchData()
    }
    setUploading(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />
      <div className="max-w-5xl mx-auto px-4 py-10 animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="h-32 bg-gray-100 rounded-2xl"></div>
      </div>
    </div>
  )

  const stats = [
    { label: 'طلباتي', value: candidatures.length, color: 'bg-blue-50 text-blue-700' },
    { label: 'مقبول', value: candidatures.filter(c => c.statut === 'accepte').length, color: 'bg-green-50 text-green-700' },
    { label: 'قيد الانتظار', value: candidatures.filter(c => c.statut === 'en_attente').length, color: 'bg-yellow-50 text-yellow-700' },
  ]

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-2xl">🎓</div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              مرحباً {profile?.prenom || ''} {profile?.nom || ''}
            </h1>
            <p className="text-gray-500">{session.user.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {stats.map(s => (
            <div key={s.label} className={`${s.color} rounded-2xl p-4 text-center`}>
              <div className="text-3xl font-extrabold">{s.value}</div>
              <div className="text-sm font-medium mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'candidatures', label: '📋 طلباتي' },
            { key: 'profil', label: '👤 الپروفيل' },
            { key: 'cv', label: '📄 CV' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2 rounded-xl font-medium text-sm transition-colors ${
                tab === t.key ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Candidatures */}
        {tab === 'candidatures' && (
          <div className="space-y-3">
            {candidatures.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <div className="text-4xl mb-3">📭</div>
                <p className="text-gray-500">لم تتقدم لأي عرض بعد</p>
                <Link to="/offres" className="mt-4 inline-block bg-green-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-green-700 transition-colors">
                  ابحث عن تربص ←
                </Link>
              </div>
            ) : candidatures.map(c => (
              <div key={c.id} className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center justify-between gap-4">
                <div>
                  <Link to={`/offres/${c.offre_id}`} className="font-bold text-gray-900 hover:text-green-600 transition-colors">
                    {c.offres?.titre}
                  </Link>
                  <p className="text-gray-500 text-sm mt-0.5">
                    {c.offres?.entreprises?.nom} · {c.offres?.ville} · {c.offres?.duree}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {new Date(c.created_at).toLocaleDateString('ar-MA')}
                  </p>
                </div>
                <span className={`${STATUS_LABELS[c.statut]?.color} px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap`}>
                  {STATUS_LABELS[c.statut]?.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Profil */}
        {tab === 'profil' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h2 className="font-bold text-gray-900 text-lg mb-5">معلوماتي الشخصية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'nom', label: 'الاسم' },
                { key: 'prenom', label: 'النسب' },
                { key: 'telephone', label: 'الهاتف', placeholder: '06XXXXXXXX' },
                { key: 'ville', label: 'المدينة' },
                { key: 'specialite', label: 'التخصص' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                  <input
                    value={editForm[f.key] || ''}
                    onChange={(e) => setEditForm({ ...editForm, [f.key]: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder={f.placeholder}
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المستوى الدراسي</label>
                <select
                  value={editForm.niveau || ''}
                  onChange={(e) => setEditForm({ ...editForm, niveau: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm bg-white"
                >
                  <option value="">اختر...</option>
                  {['Bac', 'Bac+2', 'Bac+3', 'Bac+4', 'Bac+5', 'Doctorat'].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>
            <button onClick={handleSaveProfile} disabled={saving}
              className="mt-5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </div>
        )}

        {/* Tab: CV */}
        {tab === 'cv' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h2 className="font-bold text-gray-900 text-lg mb-2">CV الخاص بي</h2>
            <p className="text-gray-500 text-sm mb-5">ارفع CV بصيغة PDF — سيظهر للشركات عند تقديمك</p>

            {profile?.cv_url ? (
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-xl">📄</div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">CV محفوظ</p>
                  <a href={profile.cv_url} target="_blank" rel="noreferrer"
                    className="text-green-600 text-xs hover:underline">عرض / تحميل</a>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-yellow-50 rounded-xl mb-4 text-yellow-700 text-sm">
                ⚠️ لم ترفع CV بعد — الشركات لن تتمكن من الاطلاع على ملفك
              </div>
            )}

            <label className="cursor-pointer inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors">
              {uploading ? '⏳ جاري الرفع...' : '📤 رفع CV جديد (PDF)'}
              <input type="file" accept=".pdf" className="hidden" onChange={handleCVUpload} disabled={uploading} />
            </label>
          </div>
        )}
      </div>
    </div>
  )
}
