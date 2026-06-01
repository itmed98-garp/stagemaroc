import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase'
import Navbar from '../components/Navbar'

const VILLES = ['الكل', 'الدار البيضاء', 'الرباط', 'مراكش', 'فاس', 'أكادير', 'طنجة', 'مكناس', 'وجدة']
const SECTEURS = ['الكل', 'تقنية المعلومات', 'المحاسبة والمالية', 'التسويق والإعلام', 'الهندسة الصناعية', 'الهندسة المعمارية', 'العلوم والبحث', 'القانون', 'الفنون والتصميم']
const NIVEAUX = ['الكل', 'Bac', 'Bac+2', 'Bac+3', 'Bac+4', 'Bac+5', 'Doctorat']

function OffreCard({ offre }) {
  const daysAgo = Math.floor((new Date() - new Date(offre.created_at)) / (1000 * 60 * 60 * 24))
  const isScraper = !!offre.entreprises_scraper  // عرض من scraper
  const source = offre.source_url               // رابط المصدر الأصلي

  const cardContent = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          {offre.est_en_vedette && (
            <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-1 rounded-full mb-2 inline-block">
              ⭐ عرض مميز
            </span>
          )}
          {isScraper && (
            <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full mb-2 inline-block mr-1">
              🔗 {offre.source || 'خارجي'}
            </span>
          )}
          <h3 className="font-bold text-gray-900 text-lg leading-tight">{offre.titre}</h3>
          <p className="text-green-600 font-medium mt-1">{offre.entreprises?.nom || offre.entreprises_scraper?.nom || 'شركة'}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">📍 {offre.ville}</span>
        <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">⏱ {offre.duree}</span>
        <span className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full">{offre.secteur}</span>
        {offre.niveau_requis && <span className="bg-purple-50 text-purple-600 text-xs px-3 py-1 rounded-full">{offre.niveau_requis}</span>}
        {offre.remuneration && <span className="bg-green-50 text-green-600 text-xs px-3 py-1 rounded-full">💰 {offre.remuneration}</span>}
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
        <span className="text-gray-400 text-xs">{daysAgo === 0 ? 'اليوم' : `منذ ${daysAgo} يوم`}</span>
        <span className="text-green-600 text-sm font-semibold">
          {isScraper ? 'عرض التفاصيل ←' : 'تقدم الآن ←'}
        </span>
      </div>
    </>
  )

  // عرض scraper → فتح الرابط الأصلي في تاب جديد
  if (isScraper && source) {
    return (
      <a href={source} target="_blank" rel="noreferrer"
        className="block bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-md hover:border-green-200 transition-all">
        {cardContent}
      </a>
    )
  }

  // عرض داخلي → صفحة التقديم في الموقع
  return (
    <Link to={`/offres/${offre.id}`}
      className="block bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-md hover:border-green-200 transition-all">
      {cardContent}
    </Link>
  )
}

export default function Offres({ session }) {
  const [searchParams] = useSearchParams()
  const [offres, setOffres] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [ville, setVille] = useState(searchParams.get('ville') || 'الكل')
  const [secteur, setSecteur] = useState(decodeURIComponent(searchParams.get('secteur') || 'الكل'))
  const [niveau, setNiveau] = useState('الكل')

  useEffect(() => {
    fetchOffres()
  }, [ville, secteur, niveau])

  const fetchOffres = async () => {
    setLoading(true)

    // جلب العروض من الجدولين
    let q1 = supabase
      .from('offres')
      .select('*, entreprises(nom, logo_url)')
      .eq('est_active', true)
      .order('est_en_vedette', { ascending: false })
      .order('created_at', { ascending: false })

    let q2 = supabase
      .from('offres_scraper')
      .select('*, entreprises_scraper(nom, logo_url)')
      .eq('est_active', true)
      .order('est_en_vedette', { ascending: false })
      .order('created_at', { ascending: false })

    if (ville !== 'الكل') { q1 = q1.eq('ville', ville); q2 = q2.eq('ville', ville) }
    if (secteur !== 'الكل') { q1 = q1.eq('secteur', secteur); q2 = q2.eq('secteur', secteur) }
    if (niveau !== 'الكل') { q1 = q1.eq('niveau_requis', niveau); q2 = q2.eq('niveau_requis', niveau) }

    const [{ data: d1 }, { data: d2 }] = await Promise.all([q1, q2])

    // دمج النتيجتين مع توحيد اسم الشركة
    const normalized1 = (d1 || []).map(o => ({ ...o, _company: o.entreprises }))
    const normalized2 = (d2 || []).map(o => ({ ...o, _company: o.entreprises_scraper, entreprises: o.entreprises_scraper }))
    const all = [...normalized1, ...normalized2].sort((a, b) => {
      if (b.est_en_vedette !== a.est_en_vedette) return b.est_en_vedette - a.est_en_vedette
      return new Date(b.created_at) - new Date(a.created_at)
    })

    setOffres(all)
    setLoading(false)
  }

  const filteredOffres = offres.filter(o =>
    o.titre.toLowerCase().includes(search.toLowerCase()) ||
    o.entreprises?.nom?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar session={session} />

      {/* Search Header */}
      <div className="bg-white border-b border-gray-100 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">عروض التربص 🎯</h1>
          <div className="relative">
            <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن وظيفة أو شركة..."
              className="w-full border border-gray-200 rounded-xl pr-12 pl-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50"
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6">
        {/* Filters Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 sticky top-20">
            <h3 className="font-bold text-gray-900 mb-4">الفلاتر</h3>

            <div className="mb-5">
              <label className="text-sm font-medium text-gray-700 mb-2 block">المدينة</label>
              {VILLES.map(v => (
                <button key={v} onClick={() => setVille(v)}
                  className={`block w-full text-right text-sm py-1.5 px-2 rounded-lg mb-1 transition-colors ${
                    ville === v ? 'bg-green-100 text-green-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'
                  }`}>
                  {v}
                </button>
              ))}
            </div>

            <div className="mb-5">
              <label className="text-sm font-medium text-gray-700 mb-2 block">القطاع</label>
              {SECTEURS.map(s => (
                <button key={s} onClick={() => setSecteur(s)}
                  className={`block w-full text-right text-sm py-1.5 px-2 rounded-lg mb-1 transition-colors ${
                    secteur === s ? 'bg-green-100 text-green-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'
                  }`}>
                  {s}
                </button>
              ))}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">المستوى</label>
              {NIVEAUX.map(n => (
                <button key={n} onClick={() => setNiveau(n)}
                  className={`block w-full text-right text-sm py-1.5 px-2 rounded-lg mb-1 transition-colors ${
                    niveau === n ? 'bg-green-100 text-green-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'
                  }`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 text-sm">
              {loading ? '...' : `${filteredOffres.length} عرض متاح`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : filteredOffres.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-gray-500 text-lg">لا توجد عروض مطابقة</p>
              <p className="text-gray-400 text-sm mt-1">جرب تغيير الفلاتر</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOffres.map(offre => (
                <OffreCard key={offre.id} offre={offre} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
