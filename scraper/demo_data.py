"""
demo_data.py — بيانات تجريبية لـ StageMaroc
=============================================
شغّل هذا أولاً لملء الموقع بعروض فورية
تشغيل: python demo_data.py
"""

import requests

SUPABASE_URL = "https://lesctkynaqmaciclpkve.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxlc2N0a3luYXFtYWNpY2xwa3ZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMjQ5ODUsImV4cCI6MjA5NTgwMDk4NX0.6FE6NNPpdFnr0mjA1YTh_EdBJBxklpDF2AEAaYEXflU"

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=minimal"
}

# =============================================
# الخطوة 1: إنشاء شركات تجريبية
# =============================================
COMPANIES = [
    {"nom": "OCP Group", "secteur": "الهندسة الصناعية", "ville": "الدار البيضاء", "description": "مجموعة OCP الرائدة في تعدين الفوسفاط على المستوى العالمي"},
    {"nom": "Maroc Telecom", "secteur": "تقنية المعلومات", "ville": "الرباط", "description": "شركة الاتصالات الرائدة في المغرب وأفريقيا"},
    {"nom": "Attijariwafa Bank", "secteur": "المحاسبة والمالية", "ville": "الدار البيضاء", "description": "أكبر مجموعة بنكية في المغرب وأفريقيا"},
    {"nom": "CBI Maroc", "secteur": "تقنية المعلومات", "ville": "الدار البيضاء", "description": "شركة تقنية متخصصة في حلول المعلوميات"},
    {"nom": "Lydec", "secteur": "الهندسة الصناعية", "ville": "الدار البيضاء", "description": "شركة توزيع الماء والكهرباء بالدار البيضاء"},
    {"nom": "Royal Air Maroc", "secteur": "التسويق والإعلام", "ville": "الدار البيضاء", "description": "الخطوط الملكية المغربية للطيران"},
    {"nom": "Société Générale Maroc", "secteur": "المحاسبة والمالية", "ville": "الرباط", "description": "بنك فرنسي دولي بحضور قوي في المغرب"},
    {"nom": "Digital Factory Maroc", "secteur": "تقنية المعلومات", "ville": "مراكش", "description": "شركة ناشئة متخصصة في التحول الرقمي"},
]

# =============================================
# الخطوة 2: عروض التربص
# =============================================
OFFRES_TEMPLATE = [
    # OCP
    {
        "company_idx": 0,
        "titre": "Stage Ingénieur — Automatisation des processus industriels",
        "description": "Dans le cadre de notre programme de stages, OCP Group recherche un(e) stagiaire ingénieur pour rejoindre notre équipe d'automatisation industrielle. Vous participerez à l'optimisation des processus de production et à la mise en place de solutions d'automatisation avancées.",
        "secteur": "الهندسة الصناعية",
        "ville": "الدار البيضاء",
        "duree": "6 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "3000 درهم",
        "est_en_vedette": True,
    },
    {
        "company_idx": 0,
        "titre": "تربص — مهندس بيانات وذكاء اصطناعي",
        "description": "يبحث مجمع OCP عن متدرب في مجال علم البيانات والذكاء الاصطناعي للمشاركة في مشاريع تحليل البيانات الضخمة وتطوير نماذج التعلم الآلي.",
        "secteur": "تقنية المعلومات",
        "ville": "الدار البيضاء",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "2500 درهم",
        "est_en_vedette": False,
    },
    # Maroc Telecom
    {
        "company_idx": 1,
        "titre": "Stage Développeur Full Stack — Application Mobile",
        "description": "Maroc Telecom offre un stage dans le domaine du développement mobile. Le stagiaire participera à la conception et au développement d'applications mobiles iOS/Android pour nos millions de clients.",
        "secteur": "تقنية المعلومات",
        "ville": "الرباط",
        "duree": "4 أشهر",
        "niveau_requis": "Bac+3",
        "remuneration": "2000 درهم",
        "est_en_vedette": True,
    },
    {
        "company_idx": 1,
        "titre": "تربص — تسويق رقمي وسوشيال ميديا",
        "description": "اتصالات المغرب تبحث عن متدرب في مجال التسويق الرقمي وإدارة وسائل التواصل الاجتماعي. ستشاركون في إدارة الحملات الإعلانية الرقمية وتحليل الأداء.",
        "secteur": "التسويق والإعلام",
        "ville": "الرباط",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+3",
        "remuneration": "1500 درهم",
        "est_en_vedette": False,
    },
    # Attijariwafa
    {
        "company_idx": 2,
        "titre": "Stage Analyste Financier — Direction des Risques",
        "description": "Attijariwafa Bank recrute un stagiaire analyste financier pour renforcer son équipe de gestion des risques. Vous analyserez les données financières et préparerez des rapports de risque.",
        "secteur": "المحاسبة والمالية",
        "ville": "الدار البيضاء",
        "duree": "6 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "2500 درهم",
        "est_en_vedette": True,
    },
    {
        "company_idx": 2,
        "titre": "تربص — محاسبة وتدقيق مالي",
        "description": "مجموعة التجاري وفا بنك توفر فرصة تربص في قسم المحاسبة العامة. ستكتسبون خبرة عملية في مجال المحاسبة المالية والتدقيق.",
        "secteur": "المحاسبة والمالية",
        "ville": "الدار البيضاء",
        "duree": "2 شهر",
        "niveau_requis": "Bac+4",
        "remuneration": "1800 درهم",
        "est_en_vedette": False,
    },
    # CBI
    {
        "company_idx": 3,
        "titre": "Stage Développeur React.js / Node.js",
        "description": "CBI Maroc cherche un développeur web stagiaire maîtrisant React.js et Node.js. Vous travaillerez sur des projets clients concrets dans un environnement agile et dynamique.",
        "secteur": "تقنية المعلومات",
        "ville": "الدار البيضاء",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+3",
        "remuneration": "1500 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 3,
        "titre": "تربص — مهندس DevOps وCloud",
        "description": "CBI Maroc تبحث عن متدرب في مجال DevOps والحوسبة السحابية. ستعملون على بنية تحتية AWS/Azure وتتعلمون أحدث تقنيات النشر والأتمتة.",
        "secteur": "تقنية المعلومات",
        "ville": "الدار البيضاء",
        "duree": "4 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "2000 درهم",
        "est_en_vedette": False,
    },
    # Lydec
    {
        "company_idx": 4,
        "titre": "Stage Ingénieur Génie Civil — Réseau hydraulique",
        "description": "Lydec offre un stage en génie civil pour participer à la supervision des travaux de réhabilitation du réseau hydraulique de Casablanca.",
        "secteur": "الهندسة الصناعية",
        "ville": "الدار البيضاء",
        "duree": "6 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "2800 درهم",
        "est_en_vedette": False,
    },
    # Royal Air Maroc
    {
        "company_idx": 5,
        "titre": "تربص — تسويق وعلاقات عامة",
        "description": "الخطوط الملكية المغربية تفتح أبوابها للمتدربين في مجال التسويق والعلاقات العامة. فرصة ذهبية للعمل مع فريق متخصص في قطاع الطيران.",
        "secteur": "التسويق والإعلام",
        "ville": "الدار البيضاء",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+3",
        "remuneration": "1500 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 5,
        "titre": "Stage Communication Digitale",
        "description": "Royal Air Maroc recherche un stagiaire en communication digitale pour renforcer sa présence sur les réseaux sociaux et gérer le contenu créatif de la marque.",
        "secteur": "التسويق والإعلام",
        "ville": "الدار البيضاء",
        "duree": "2 شهر",
        "niveau_requis": "Bac+3",
        "remuneration": "غير مدفوع",
        "est_en_vedette": False,
    },
    # SG Maroc
    {
        "company_idx": 6,
        "titre": "Stage Audit Interne — Secteur Bancaire",
        "description": "Société Générale Maroc propose un stage en audit interne au sein de sa direction générale. Vous participerez aux missions d'audit et contribuerez à l'amélioration des processus.",
        "secteur": "المحاسبة والمالية",
        "ville": "الرباط",
        "duree": "6 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "3000 درهم",
        "est_en_vedette": True,
    },
    # Digital Factory
    {
        "company_idx": 7,
        "titre": "تربص — مصمم UX/UI",
        "description": "Digital Factory Maroc تبحث عن مصمم UX/UI موهوب للمشاركة في تصميم تجارب مستخدم مبتكرة لتطبيقات الويب والموبايل. إتقان Figma شرط أساسي.",
        "secteur": "الفنون والتصميم",
        "ville": "مراكش",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+3",
        "remuneration": "1200 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 7,
        "titre": "Stage Développeur Python — Data Science",
        "description": "Digital Factory recrute un stagiaire data scientist maîtrisant Python, Pandas et Scikit-learn pour travailler sur des projets d'analyse de données pour nos clients.",
        "secteur": "تقنية المعلومات",
        "ville": "مراكش",
        "duree": "4 أشهر",
        "niveau_requis": "Bac+4",
        "remuneration": "1800 درهم",
        "est_en_vedette": False,
    },
    # Extra offers
    {
        "company_idx": 1,
        "titre": "تربص — مهندس شبكات وأمن معلوماتي",
        "description": "اتصالات المغرب تتيح فرصة تدريب في قسم الشبكات وأمن المعلومات. ستكتسبون خبرة قيمة في مجال الأمن السيبراني وإدارة الشبكات.",
        "secteur": "تقنية المعلومات",
        "ville": "الرباط",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "2000 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 3,
        "titre": "Stage Chef de Projet Digital",
        "description": "CBI Maroc offre un stage de chef de projet digital pour coordonner des projets de transformation numérique auprès de clients grands comptes.",
        "secteur": "تقنية المعلومات",
        "ville": "الدار البيضاء",
        "duree": "4 أشهر",
        "niveau_requis": "Bac+4",
        "remuneration": "2200 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 0,
        "titre": "تربص — مهندس بيئة وتنمية مستدامة",
        "description": "مجمع OCP يبحث عن متدرب في مجال البيئة والتنمية المستدامة للمشاركة في مشاريع تقليل البصمة الكربونية وإدارة النفايات الصناعية.",
        "secteur": "الهندسة الصناعية",
        "ville": "أكادير",
        "duree": "6 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "2500 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 2,
        "titre": "Stage Juriste d'entreprise",
        "description": "Attijariwafa Bank recrute un stagiaire juriste pour renforcer son département juridique. Vous travaillerez sur des dossiers de droit bancaire et droit des affaires.",
        "secteur": "القانون",
        "ville": "الدار البيضاء",
        "duree": "3 أشهر",
        "niveau_requis": "Bac+5",
        "remuneration": "1500 درهم",
        "est_en_vedette": False,
    },
    {
        "company_idx": 6,
        "titre": "تربص — مهندس بيانات BI",
        "description": "سوسييتيه جنرال المغرب تفتح تربصاً في مجال ذكاء الأعمال وتحليل البيانات. ستعملون على أدوات Power BI وTableau لإنجاز تقارير الأداء.",
        "secteur": "المحاسبة والمالية",
        "ville": "الرباط",
        "duree": "4 أشهر",
        "niveau_requis": "Bac+4",
        "remuneration": "1800 درهم",
        "est_en_vedette": False,
    },
]


def create_company(company: dict) -> str | None:
    """إنشاء شركة وإرجاع الـ ID"""
    # أولاً نتحقق إذا الشركة موجودة
    check = requests.get(
        f"{SUPABASE_URL}/rest/v1/entreprises_scraper",
        headers={**HEADERS, "Prefer": "return=representation"},
        params={"nom": f"eq.{company['nom']}", "select": "id"}
    )
    data = check.json()
    if data:
        print(f"  ℹ️  شركة موجودة: {company['nom']} — ID: {data[0]['id']}")
        return data[0]["id"]

    # إنشاء مستخدم وهمي في auth (غير ممكن بـ anon key)
    # بدلاً من ذلك نضيف الشركة مع ID عشوائي
    import uuid
    company_with_id = {**company, "id": str(uuid.uuid4())}

    resp = requests.post(
        f"{SUPABASE_URL}/rest/v1/entreprises_scraper",
        headers={**HEADERS, "Prefer": "return=representation"},
        json=company_with_id
    )

    if resp.status_code in [200, 201]:
        result = resp.json()
        if result:
            cid = result[0]["id"] if isinstance(result, list) else result.get("id")
            print(f"  ✅ شركة جديدة: {company['nom']} — ID: {cid}")
            return cid
    else:
        print(f"  ❌ فشل إنشاء: {company['nom']} — {resp.text[:100]}")
    return None


def create_offre(offre: dict, company_id: str) -> bool:
    """إنشاء عرض تربص"""
    offre_data = {
        "entreprise_id": company_id,
        "titre": offre["titre"],
        "description": offre["description"],
        "secteur": offre["secteur"],
        "ville": offre["ville"],
        "duree": offre["duree"],
        "niveau_requis": offre.get("niveau_requis", "Bac+3"),
        "remuneration": offre.get("remuneration", "غير محدد"),
        "est_active": True,
        "est_en_vedette": offre.get("est_en_vedette", False),
    }

    resp = requests.post(
        f"{SUPABASE_URL}/rest/v1/offres_scraper",
        headers=HEADERS,
        json=offre_data
    )
    return resp.status_code in [200, 201]


if __name__ == "__main__":
    print("=" * 50)
    print("🚀 إضافة بيانات تجريبية — StageMaroc")
    print("=" * 50)

    # إنشاء الشركات وجمع IDs
    company_ids = []
    print("\n📋 إنشاء الشركات...")
    for company in COMPANIES:
        cid = create_company(company)
        company_ids.append(cid)

    # إضافة العروض
    print(f"\n📄 إضافة {len(OFFRES_TEMPLATE)} عرض تربص...")
    added = 0
    for offre in OFFRES_TEMPLATE:
        idx = offre["company_idx"]
        cid = company_ids[idx] if idx < len(company_ids) else None
        if cid:
            success = create_offre(offre, cid)
            if success:
                added += 1
                print(f"  ✅ {offre['titre'][:60]}...")
            else:
                print(f"  ❌ فشل: {offre['titre'][:40]}")

    print(f"\n🎉 تم إضافة {added}/{len(OFFRES_TEMPLATE)} عرض بنجاح!")
    print("افتح الموقع ← /offres وشوف النتيجة 🚀")
