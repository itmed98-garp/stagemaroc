import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import Navbar from '../components/Navbar'

export default function OffreDetail({ session }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [offre, setOffre] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [motivation, setMotivation] = useState('')
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchOffre()
    if (session) checkAlreadyApplied()
  }, [id, session])

  const fetchOffre = async () => {
    // نبحث أولاً في جدول الشركات الحقيقية
    const { data: d1 } = await supabase
      .from('offres')
      .select('*, entreprises(nom, logo_url, ville, secteur, description, site_web)')
      .eq('id', id)
      .single()

    if (d1) {
      setOffre(d1)
      setLoading(false)
      return
    }

    // إذا ما لقيناش نبحث في جدول الـ scraper
    const { data: d2 } = await supabase
      .from('offres_scraper')
      .select('*, entreprises_scraper(nom, logo_url, ville, secteur, description, site_web)')
      .eq('id', id)
      .single()

    if (d2) {
      // نوحد البيانات
      setOffre({ ...d2, entreprises: d2.entreprises_scraper, _isScraper: true })
    }
    setLoading(false)
  }

  const checkAlreadyApplied = async () => {
    const { data } = await supabase
      .from('candidatures')
      .select('id')
      .eq('etudiant_id', session.user.id)
      .eq('offre_id', id)
      .single()
    if (data) setAlreadyApplied(true)
  }

  const handleApply = async () => {
    if (!session) { navigate('/login'); return }
    setApplying(true)
    const { error } = await supabase.from('candidatures').insert({
      etudiant_id: session.user.id,
      offre_id: id,
      lettre_motivation: motivation,
    })
    if (!error) {
      setSuccess(true)
      setAlreadyApplied(true)
    }
    setApplying(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-100 rounded w-1/3"></div>
          <div className="h-32 bg-gray-100 rounded"></div>
        </div>
      </div>
    </div>
  )

  if (!offre) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
      <div className="text-center">
        <p className="text-gray-500 text-lg">العرض غير موجود</p>
        <Link to="/offres" className="text-green-600 font-medium mt-2 inline-block">← العودة للعروض</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/offres" className="text-green-600 hover:underline text-sm flex items-center gap-1 mb-6">
          ← العودة لكل العروض
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex flex-wrap gap-2 mb-3">
                {offre.est_en_vedette && (
                  <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-1 rounded-full">⭐ عرض مميز</span>
                )}
                {offre._isScraper && offre.source && (
                  <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full">🔗 {offre.source}</span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-gray-900">{offre.titre}</h1>
              <p className="text-green-600 font-semibold mt-1 text-lg">{offre.entreprises?.nom}</p>
              {offre._isScraper && offre.source_url && (
                <a href={offre.source_url} target="_blank" rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                  🔗 عرض الإعلان الأصلي
                </a>
              )}

              <div className="flex flex-wrap gap-2 mt-4">
                <span className="bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full">📍 {offre.ville}</span>
                <span className="bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full">⏱ {offre.duree}</span>
                <span className="bg-blue-50 text-blue-600 text-sm px-3 py-1 rounded-full">{offre.secteur}</span>
                {offre.niveau_requis && <span className="bg-purple-50 text-purple-600 text-sm px-3 py-1 rounded-full">{offre.niveau_requis}</span>}
                {offre.remuneration && <span className="bg-green-50 text-green-600 text-sm px-3 py-1 rounded-full">💰 {offre.remuneration}</span>}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-3">تفاصيل العرض</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{offre.description}</p>
              {offre.specialite_requise && (
                <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">التخصص المطلوب: </span>
                  <span className="text-sm text-gray-600">{offre.specialite_requise}</span>
                </div>
              )}
              {offre.date_limite && (
                <div className="mt-3 p-3 bg-red-50 rounded-xl">
                  <span className="text-sm font-medium text-red-700">آخر أجل للتقديم: </span>
                  <span className="text-sm text-red-600">{new Date(offre.date_limite).toLocaleDateString('ar-MA')}</span>
                </div>
              )}
            </div>

            {/* About Company */}
            {offre.entreprises?.description && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-3">عن الشركة</h2>
                <p className="text-gray-600 leading-relaxed">{offre.entreprises.description}</p>
                {offre.entreprises.site_web && (
                  <a href={offre.entreprises.site_web} target="_blank" rel="noreferrer"
                    className="text-green-600 hover:underline text-sm mt-2 inline-block">
                    🌐 زيارة الموقع
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Apply Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-20">
              {/* عرض scraper — زر للرابط الأصلي فقط */}
              {offre._isScraper ? (
                <div className="text-center">
                  <p className="text-gray-500 text-sm mb-4">هذا العرض من موقع خارجي — التقديم يكون مباشرة على الموقع الأصلي</p>
                  {offre.source_url ? (
                    <a href={offre.source_url} target="_blank" rel="noreferrer"
                      className="block w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors text-center">
                      تقدم على {offre.source || 'الموقع الأصلي'} 🚀
                    </a>
                  ) : (
                    <p className="text-gray-400 text-sm">الرابط غير متاح</p>
                  )}
                </div>
              ) : null}
              {!offre._isScraper && <>
              {success ? (
                <div className="text-center">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1">تم إرسال طلبك!</h3>
                  <p className="text-gray-500 text-sm">سيتواصل معك المسؤول قريباً</p>
                  <Link to="/dashboard/etudiant" className="mt-4 block bg-green-50 text-green-700 py-2 rounded-xl text-sm font-medium text-center hover:bg-green-100 transition-colors">
                    عرض طلباتي
                  </Link>
                </div>
              ) : alreadyApplied ? (
                <div className="text-center">
                  <div className="bg-blue-50 text-blue-700 py-3 rounded-xl font-medium text-sm">
                    ✓ لقد تقدمت لهذا العرض مسبقاً
                  </div>
                  <Link to="/dashboard/etudiant" className="mt-3 block text-green-600 text-sm hover:underline">
                    تتبع طلبك ←
                  </Link>
                </div>
              ) : (
                <>
                  <h3 className="font-bold text-gray-900 mb-4">التقدم لهذا العرض</h3>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">رسالة تحفيزية (اختياري)</label>
                    <textarea
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      rows={4}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm resize-none"
                      placeholder="اكتب لماذا تريد هذا التربص..."
                    />
                  </div>
                  {session ? (
                    <button
                      onClick={handleApply}
                      disabled={applying}
                      className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-colors"
                    >
                      {applying ? 'جاري الإرسال...' : 'تقدم الآن 🚀'}
                    </button>
                  ) : (
                    <Link to="/login"
                      className="block w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors text-center">
                      سجل دخولك للتقديم
                    </Link>
                  )}
                </>
              )}
              </>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
