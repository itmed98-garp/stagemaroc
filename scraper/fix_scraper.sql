-- إنشاء جدول منفصل للشركات المجمعة من الـ scraper
CREATE TABLE IF NOT EXISTS entreprises_scraper (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  secteur TEXT,
  ville TEXT,
  description TEXT,
  logo_url TEXT,
  site_web TEXT,
  source TEXT DEFAULT 'scraper',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- السماح بالقراءة للجميع
ALTER TABLE entreprises_scraper ENABLE ROW LEVEL SECURITY;
CREATE POLICY "scraper_read_all" ON entreprises_scraper FOR SELECT USING (TRUE);
CREATE POLICY "scraper_insert" ON entreprises_scraper FOR INSERT WITH CHECK (TRUE);

-- جدول عروض الـ scraper منفصل
CREATE TABLE IF NOT EXISTS offres_scraper (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entreprise_id UUID REFERENCES entreprises_scraper(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  description TEXT,
  secteur TEXT,
  ville TEXT,
  duree TEXT,
  niveau_requis TEXT,
  remuneration TEXT,
  est_active BOOLEAN DEFAULT TRUE,
  est_en_vedette BOOLEAN DEFAULT FALSE,
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE offres_scraper ENABLE ROW LEVEL SECURITY;
CREATE POLICY "offres_scraper_read" ON offres_scraper FOR SELECT USING (TRUE);
CREATE POLICY "offres_scraper_insert" ON offres_scraper FOR INSERT WITH CHECK (TRUE);
