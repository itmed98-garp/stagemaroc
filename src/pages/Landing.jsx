import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const stats = [
  { number: '500+', label: 'عرض تربص' },
  { number: '200+', label: 'شركة مسجلة' },
  { number: '1200+', label: 'طالب استفاد' },
  { number: '15+', label: 'مدينة مغربية' },
]

const sectors = [
  { icon: '💻', name: 'تقنية المعلومات' },
  { icon: '📊', name: 'المحاسبة والمالية' },
  { icon: '📢', name: 'التسويق والإعلام' },
  { icon: '⚙️', name: 'الهندسة الصناعية' },
  { icon: '🏗️', name: 'الهندسة المعمارية' },
  { icon: '🧪', name: 'العلوم والبحث' },
  { icon: '⚖️', name: 'القانون' },
  { icon: '🎨', name: 'الفنون والتصميم' },
]

const howItWorks = [
  { step: '01', title: 'سجل حسابك', desc: 'تسجيل مجاني في ثوانٍ بـ Gmail أو البريد الإلكتروني' },
  { step: '02', title: 'أكمل پروفيلك', desc: 'أضف CV وتخصصك ومستواك الدراسي' },
  { step: '03', title: 'ابحث عن تربص', desc: 'فلتر العروض حسب المدينة والقطاع والمستوى' },
  { step: '04', title: 'قدّم بنقرة', desc: 'أرسل طلبك مباشرة وانتظر رد الشركة' },
]

export default function Landing({ session }) {
  return (
    <div className="min-h-screen bg-white" dir="rtl">
      <Navbar session={session} />

      {/* Hero Section */}
      <section className="bg-gradient-to-bl from-green-50 to-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-semibold inline-block mb-6">
            🇲🇦 المنصة المغربية الأولى للتربص
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            ابحث عن تربصك
            <span className="text-green-600"> بسهولة وسرعة</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
            نربط الطلاب المغاربة بأفضل فرص التربص في الشركات — مجاناً وبدون تعقيد
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/offres"
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg shadow-green-200"
            >
              🔍 ابحث عن تربص الآن
            </Link>
            <Link
              to="/register"
              className="bg-white hover:bg-gray-50 text-gray-800 border-2 border-gray-200 px-8 py-4 rounded-xl font-bold text-lg transition-colors"
            >
              أنا شركة — انشر عرضاً
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 px-4 bg-green-600">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-4xl font-extrabold text-white">{s.number}</div>
              <div className="text-green-100 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sectors */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">تصفح حسب القطاع</h2>
          <p className="text-center text-gray-500 mb-10">اختر قطاعك واعثر على التربص المناسب</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sectors.map((s) => (
              <Link
                key={s.name}
                to={`/offres?secteur=${encodeURIComponent(s.name)}`}
                className="bg-white rounded-xl p-5 text-center hover:shadow-md hover:border-green-300 border border-transparent transition-all cursor-pointer"
              >
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="font-semibold text-gray-700 text-sm">{s.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">كيف تشتغل المنصة؟</h2>
          <p className="text-center text-gray-500 mb-12">4 خطوات بسيطة وتجد تربصك</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {howItWorks.map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-14 h-14 bg-green-100 text-green-700 rounded-2xl flex items-center justify-center text-xl font-extrabold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-4 bg-gradient-to-l from-green-700 to-green-500">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-extrabold text-white mb-4">جاهز تبدأ؟</h2>
          <p className="text-green-100 text-lg mb-8">سجل مجاناً وابدأ البحث عن تربصك اليوم</p>
          <Link
            to="/register"
            className="bg-white text-green-700 hover:bg-green-50 px-8 py-4 rounded-xl font-bold text-lg transition-colors inline-block"
          >
            إنشاء حساب مجاني 🚀
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-4 text-center">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-white font-bold text-lg">StageMaroc</span>
          </div>
          <p className="text-sm">© 2024 StageMaroc — منصة التربص المغربية الأولى</p>
        </div>
      </footer>
    </div>
  )
}
