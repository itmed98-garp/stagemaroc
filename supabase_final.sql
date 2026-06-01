-- =============================================
-- StageMaroc — Full Reset & Setup
-- شغّل هذا كاملاً في SQL Editor
-- =============================================

-- حذف كل شيء قديم
DROP TABLE IF EXISTS offres_sauvegardees CASCADE;
DROP TABLE IF EXISTS candidatures CASCADE;
DROP TABLE IF EXISTS offres CASCADE;
DROP TABLE IF EXISTS entreprises CASCADE;
DROP TABLE IF EXISTS etudiants CASCADE;

-- 1. جدول الطلاب
CREATE TABLE etudiants (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT,
  prenom TEXT,
  email TEXT,
  telephone TEXT,
  ville TEXT,
  niveau TEXT,
  specialite TEXT,
  cv_url TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. جدول الشركات
CREATE TABLE entreprises (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT,
  email TEXT,
  telephone TEXT,
  secteur TEXT,
  ville TEXT,
  description TEXT,
  logo_url TEXT,
  site_web TEXT,
  est_verifie BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. جدول العروض
CREATE TABLE offres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entreprise_id UUID NOT NULL REFERENCES entreprises(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  secteur TEXT NOT NULL,
  ville TEXT NOT NULL,
  duree TEXT NOT NULL,
  niveau_requis TEXT,
  specialite_requise TEXT,
  remuneration TEXT,
  date_limite DATE,
  est_active BOOLEAN DEFAULT TRUE,
  est_en_vedette BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. جدول الطلبات
CREATE TABLE candidatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  etudiant_id UUID NOT NULL REFERENCES etudiants(id) ON DELETE CASCADE,
  offre_id UUID NOT NULL REFERENCES offres(id) ON DELETE CASCADE,
  statut TEXT DEFAULT 'en_attente',
  lettre_motivation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(etudiant_id, offre_id)
);

-- 5. جدول العروض المحفوظة
CREATE TABLE offres_sauvegardees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  etudiant_id UUID NOT NULL REFERENCES etudiants(id) ON DELETE CASCADE,
  offre_id UUID NOT NULL REFERENCES offres(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(etudiant_id, offre_id)
);

-- =============================================
-- تفعيل الأمان RLS
-- =============================================
ALTER TABLE etudiants ENABLE ROW LEVEL SECURITY;
ALTER TABLE entreprises ENABLE ROW LEVEL SECURITY;
ALTER TABLE offres ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE offres_sauvegardees ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "etudiant_own" ON etudiants FOR ALL USING (auth.uid() = id);
CREATE POLICY "entreprise_own" ON entreprises FOR ALL USING (auth.uid() = id);
CREATE POLICY "entreprises_read_all" ON entreprises FOR SELECT USING (TRUE);
CREATE POLICY "offres_read_all" ON offres FOR SELECT USING (est_active = TRUE);
CREATE POLICY "offres_entreprise_write" ON offres FOR ALL USING (auth.uid() = entreprise_id);
CREATE POLICY "candidatures_etudiant" ON candidatures FOR ALL USING (auth.uid() = etudiant_id);
CREATE POLICY "candidatures_entreprise_select" ON candidatures FOR SELECT USING (offre_id IN (SELECT id FROM offres WHERE entreprise_id = auth.uid()));
CREATE POLICY "candidatures_entreprise_update" ON candidatures FOR UPDATE USING (offre_id IN (SELECT id FROM offres WHERE entreprise_id = auth.uid()));
CREATE POLICY "sauvegardees_own" ON offres_sauvegardees FOR ALL USING (auth.uid() = etudiant_id);
