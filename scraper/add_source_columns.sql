-- إضافة عمودي source و source_url لجدول offres_scraper
ALTER TABLE offres_scraper ADD COLUMN IF NOT EXISTS source TEXT DEFAULT '';
ALTER TABLE offres_scraper ADD COLUMN IF NOT EXISTS source_url TEXT DEFAULT '';
