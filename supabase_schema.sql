-- =============================================
-- StageMaroc — Supabase Database Schema
-- انسخ هذا الكود وشغله في Supabase SQL Editor
-- =============================================

-- 1. جدول الطلاب
CREATE TABLE IF NOT EXISTS etudiants (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  prenom TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT,
  ville TEXT,
  niveau TEXT CHECK (niveau IN ('Bac', 'Bac+2', 'Bac+3', 'Bac+4', 'Bac+5', 'Doctorat')),
  specialite TEXT,
  cv_url TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. جدول الشركات
CREATE TABLE IF NOT EXISTS entreprises (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT,
  secteur TEXT,
  ville TEXT,
  description TEXT,
  logo_url TEXT,
  site_web TEXT,
  est_verifie BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. جدول عروض التربص
CREATE TABLE IF NOT EXISTS offres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entreprise_id UUID NOT NULL REFERENCES entreprises(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  secteur TEXT NOT NULL,
  ville TEXT NOT NULL,
  duree TEXT NOT NULL,               -- مثال: "2 مشهر", "6 أشهر"
  niveau_requis TEXT,
  specialite_requise TEXT,
  remuneration TEXT,                 -- مثال: "1500 درهم", "غير مدفوع"
  date_limite DATE,
  est_active BOOLEAN DEFAULT TRUE,
  est_en_vedette BOOLEAN DEFAULT FALSE,  -- للعروض المميزة (مدفوعة)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. جدول الطلبات (candidatures)
CREATE TABLE IF NOT EXISTS candidatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  etudiant_id UUID NOT NULL REFERENCES etudiants(id) ON DELETE CASCADE,
  offre_id UUID NOT NULL REFERENCES offres(id) ON DELETE CASCADE,
  statut TEXT DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'accepte', 'refuse', 'en_cours')),
  lettre_motivation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(etudiant_id, offre_id)      -- الطالب لا يتقدم مرتين لنفس العرض
);

-- 5. جدول الحفظ (offres sauvegardées)
CREATE TABLE IF NOT EXISTS offres_sauvegardees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  etudiant_id UUID NOT NULL REFERENCES etudiants(id) ON DELETE CASCADE,
  offre_id UUID NOT NULL REFERENCES offres(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(etudiant_id, offre_id)
);

-- =============================================
-- Row Level Security (RLS) — الأمان
-- =============================================

ALTER TABLE etudiants ENABLE ROW LEVEL SECURITY;
ALTER TABLE entreprises ENABLE ROW LEVEL SECURITY;
ALTER TABLE offres ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE offres_sauvegardees ENABLE ROW LEVEL SECURITY;

-- الطالب يرى ويعدل فقط پروفيله
CREATE POLICY "etudiant_own" ON etudiants
  FOR ALL USING (auth.uid() = id);

-- الشركة ترى وتعدل فقط پروفيلها
CREATE POLICY "entreprise_own" ON entreprises
  FOR ALL USING (auth.uid() = id);

-- الكل يقرأ الشركات
CREATE POLICY "entreprises_read_all" ON entreprises
  FOR SELECT USING (TRUE);

-- الكل يقرأ العروض النشطة
CREATE POLICY "offres_read_all" ON offres
  FOR SELECT USING (est_active = TRUE);

-- الشركة تضيف وتعدل عروضها فقط
CREATE POLICY "offres_entreprise_write" ON offres
  FOR ALL USING (auth.uid() = entreprise_id);

-- الطالب يرى طلباته فقط
CREATE POLICY "candidatures_etudiant" ON candidatures
  FOR ALL USING (auth.uid() = etudiant_id);

-- الشركة ترى طلبات عروضها
CREATE POLICY "candidatures_entreprise" ON candidatures
  FOR SELECT USING (
    offre_id IN (SELECT id FROM offres WHERE entreprise_id = auth.uid())
  );

-- الشركة تغير حالة الطلبات
CREATE POLICY "candidatures_entreprise_update" ON candidatures
  FOR UPDATE USING (
    offre_id IN (SELECT id FROM offres WHERE entreprise_id = auth.uid())
  );

-- الطالب يدير عروضه المحفوظة
CREATE POLICY "sauvegardees_own" ON offres_sauvegardees
  FOR ALL USING (auth.uid() = etudiant_id);

-- =============================================
-- Storage Buckets — رفع الملفات
-- =============================================
-- شغل هذا في Supabase Dashboard > Storage > New Bucket:
-- 1. اسم: "cvs"       — public: false
-- 2. اسم: "photos"    — public: true
-- 3. اسم: "logos"     — public: true

-- =============================================
-- بيانات تجريبية (اختياري للاختبار)
-- =============================================
-- INSERT INTO offres (entreprise_id, titre, description, secteur, ville, duree, niveau_requis)
-- VALUES ('...', 'تربص في التطوير', 'نبحث عن طالب...', 'IT', 'الدار البيضاء', '3 أشهر', 'Bac+3');
