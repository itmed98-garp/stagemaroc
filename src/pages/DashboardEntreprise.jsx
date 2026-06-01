import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import Navbar from '../components/Navbar'

const SECTEURS = ['تقنية المعلومات', 'المحاسبة والمالية', 'التسويق والإعلام', 'الهندسة الصناعية', 'الهندسة المعمارية', 'العلوم والبحث', 'القانون', 'الفنون والتصميم']
const VILLES = ['الدار البيضاء', 'الرباط', 'مراكش', 'فاس', 'أكادير', 'طنجة', 'مكناس', 'وجدة']

export default function DashboardEntreprise({ session }) {
  const [profile, setProfile] = useState(null)
  const [offres, setOffres] = useState([])
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('offres')
  const [showNewOffre, setShowNewOffre] = useState(false)
  const [newOffre, setNewOffre] = useState({ titre: '', description: '', secteur: '', ville: '', duree: '', niveau_requis: '', remuneration: '' })
  const [saving, setSaving] = useState(false)
  const [selectedOffre, setSelectedOffre] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const { data: prof } = await supabase.from('entreprises').select('*').eq('id', session.user.id).single()
    const { data: myOffres } = await supabase.from('offres').select('*, candidatures(count)').eq('entreprise_id', session.user.id).order('created_at', { ascending: false })
    setProfile(prof)
    setOffres(myOffres || [])
    setLoading(false)
  }

  const fetchCandidatures = async (offreId) => {
    const { data } = await supabase
      .from('candidatures')
      .select('*, etudiants(nom, prenom, email, telephone, cv_url, niveau, specialite, ville)')
      .eq('offre_id', offreId)
      .order('created_at', { ascending: false })
    setCandidatures(data || [])
    setSelectedOffre(offreId)
    setTab('candidatures')
  }

  const handleAddOffre = async () => {
    if (!newOffre.titre || !newOffre.description || !newOffre.secteur || !newOffre.ville || !newOffre.duree) return
    setSaving(true)
    await supabase.from('offres').insert({ ...newOffre, entreprise_id: session.user.id })
    setShowNewOffre(false)
    setNewOffre({ titre: '', description: '', secteur: '', ville: '', duree: '', niveau_requis: '', remuneration: '' })
    await fetchData()
    setSaving(false)
  }

  const handleToggleOffre = async (offreId, current) => {
    await supabase.from('offres').update({ est_active: !current }).eq('id', offreId)
    await fetchData()
  }

  const handleDeleteOffre = async (offreId) => {
    if (!window.confirm('هل أنت متأكد؟')) return
    await supabase.from('offres').delete().eq('id', offreId)
    await fetchData()
  }

  const handleUpdateStatut = async (candidatureId, statut) => {
    await supabase.from('candidatures').update({ statut }).eq('id', candidatureId)
    setCandidatures(prev => prev.map(c => c.id === candidatureId ? { ...c, statut } : c))
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />
      <div className="max-w-5xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl"></div>
      </div>
    </div>
  )

  const totalCandidatures = offres.reduce((sum, o) => sum + (o.candidatures?.[0]?.count || 0), 0)

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl">🏢</div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">{profile?.nom}</h1>
            <p className="text-gray-500">{session.user.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-50 text-blue-700 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold">{offres.length}</div>
            <div className="text-sm font-medium mt-1">عروض منشورة</div>
          </div>
          <div className="bg-green-50 text-green-700 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold">{offres.filter(o => o.est_active).length}</div>
            <div className="text-sm font-medium mt-1">عروض نشطة</div>
          </div>
          <div className="bg-purple-50 text-purple-700 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold">{totalCandidatures}</div>
            <div className="text-sm font-medium mt-1">إجمالي الطلبات</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'offres', label: '📋 عروضي' },
            { key: 'candidatures', label: '👥 الطلبات الواردة' },
            { key: 'profil', label: '🏢 پروفيل الشركة' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2 rounded-xl font-medium text-sm transition-colors ${
                tab === t.key ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Offres */}
        {tab === 'offres' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">عروض التربص</h2>
              <button onClick={() => setShowNewOffre(!showNewOffre)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                + إضافة عرض جديد
              </button>
            </div>

            {/* New Offre Form */}
            {showNewOffre && (
              <div className="bg-white rounded-2xl p-6 border-2 border-green-200 mb-5">
                <h3 className="font-bold text-gray-900 mb-4">عرض تربص جديد</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان العرض *</label>
                    <input value={newOffre.titre} onChange={e => setNewOffre({...newOffre, titre: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                      placeholder="مثال: تربص في تطوير الويب" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">وصف العرض *</label>
                    <textarea value={newOffre.description} onChange={e => setNewOffre({...newOffre, description: e.target.value})} rows={3}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm resize-none"
                      placeholder="اكتب تفاصيل العرض، المهام المطلوبة..." />
                  </div>
                  {[
                    { key: 'secteur', label: 'القطاع', options: SECTEURS },
                    { key: 'ville', label: 'المدينة', options: VILLES },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{f.label} *</label>
                      <select value={newOffre[f.key]} onChange={e => setNewOffre({...newOffre, [f.key]: e.target.value})}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm bg-white">
                        <option value="">اختر...</option>
                        {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  ))}
                  {[
                    { key: 'duree', label: 'المدة *', placeholder: 'مثال: 3 أشهر' },
                    { key: 'niveau_requis', label: 'المستوى المطلوب', placeholder: 'مثال: Bac+3' },
                    { key: 'remuneration', label: 'التعويض', placeholder: 'مثال: 1500 درهم أو غير مدفوع' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                      <input value={newOffre[f.key]} onChange={e => setNewOffre({...newOffre, [f.key]: e.target.value})}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                        placeholder={f.placeholder} />
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-5">
                  <button onClick={handleAddOffre} disabled={saving}
                    className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-colors">
                    {saving ? 'جاري النشر...' : 'نشر العرض'}
                  </button>
                  <button onClick={() => setShowNewOffre(false)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors">
                    إلغاء
                  </button>
                </div>
              </div>
            )}

            {offres.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <div className="text-4xl mb-3">📭</div>
                <p className="text-gray-500">لم تنشر أي عرض بعد</p>
              </div>
            ) : (
              <div className="space-y-3">
                {offres.map(o => (
                  <div key={o.id} className="bg-white rounded-2xl p-5 border border-gray-100">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-gray-900">{o.titre}</h3>
                        <p className="text-gray-500 text-sm mt-0.5">{o.ville} · {o.duree} · {o.secteur}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          {o.candidatures?.[0]?.count || 0} طلب · {new Date(o.created_at).toLocaleDateString('ar-MA')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${o.est_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {o.est_active ? 'نشط' : 'موقوف'}
                        </span>
                        <button onClick={() => fetchCandidatures(o.id)}
                          className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors font-medium">
                          الطلبات
                        </button>
                        <button onClick={() => handleToggleOffre(o.id, o.est_active)}
                          className="text-xs bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors font-medium">
                          {o.est_active ? 'إيقاف' : 'تفعيل'}
                        </button>
                        <button onClick={() => handleDeleteOffre(o.id)}
                          className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors font-medium">
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Candidatures */}
        {tab === 'candidatures' && (
          <div>
            {!selectedOffre ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <p className="text-gray-500">اختر عرضاً من قائمة عروضي لعرض الطلبات</p>
                <button onClick={() => setTab('offres')} className="mt-3 text-green-600 font-medium hover:underline">
                  ← العودة للعروض
                </button>
              </div>
            ) : candidatures.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <div className="text-4xl mb-3">📭</div>
                <p className="text-gray-500">لا توجد طلبات لهذا العرض بعد</p>
              </div>
            ) : (
              <div className="space-y-3">
                {candidatures.map(c => (
                  <div key={c.id} className="bg-white rounded-2xl p-5 border border-gray-100">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {c.etudiants?.prenom} {c.etudiants?.nom}
                        </h3>
                        <p className="text-gray-500 text-sm">{c.etudiants?.email} · {c.etudiants?.telephone}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          {c.etudiants?.specialite} · {c.etudiants?.niveau} · {c.etudiants?.ville}
                        </p>
                        {c.etudiants?.cv_url && (
                          <a href={c.etudiants.cv_url} target="_blank" rel="noreferrer"
                            className="text-green-600 text-xs hover:underline mt-1 inline-block">
                            📄 تحميل CV
                          </a>
                        )}
                        {c.lettre_motivation && (
                          <p className="text-gray-600 text-sm mt-2 bg-gray-50 p-3 rounded-xl italic">
                            "{c.lettre_motivation}"
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 items-end">
                        <select
                          value={c.statut}
                          onChange={e => handleUpdateStatut(c.id, e.target.value)}
                          className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                        >
                          <option value="en_attente">قيد الانتظار</option>
                          <option value="en_cours">قيد المعالجة</option>
                          <option value="accepte">✓ قبول</option>
                          <option value="refuse">✗ رفض</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Profil */}
        {tab === 'profil' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h2 className="font-bold text-gray-900 text-lg mb-2">پروفيل الشركة</h2>
            <p className="text-gray-500 text-sm mb-5">هذه المعلومات تظهر للطلاب عند عرض عروضك</p>
            <div className="space-y-4">
              {[
                { key: 'nom', label: 'اسم الشركة' },
                { key: 'telephone', label: 'الهاتف' },
                { key: 'site_web', label: 'الموقع الإلكتروني', placeholder: 'https://...' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                  <input
                    value={profile?.[f.key] || ''}
                    onChange={e => setProfile({ ...profile, [f.key]: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder={f.placeholder}
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">وصف الشركة</label>
                <textarea
                  value={profile?.description || ''}
                  onChange={e => setProfile({ ...profile, description: e.target.value })}
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm resize-none"
                  placeholder="اكتب وصفاً قصيراً عن شركتك..."
                />
              </div>
              <button
                onClick={async () => {
                  await supabase.from('entreprises').update({
                    nom: profile.nom, telephone: profile.telephone,
                    site_web: profile.site_web, description: profile.description
                  }).eq('id', session.user.id)
                  alert('تم حفظ التغييرات ✓')
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
              >
                حفظ التغييرات
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
