-- السماح للـ scraper بإضافة شركات وعروض بدون auth
-- شغّل هذا في Supabase SQL Editor قبل تشغيل demo_data.py

-- السماح بقراءة الشركات للجميع
DROP POLICY IF EXISTS "entreprises_insert_open" ON entreprises;
CREATE POLICY "entreprises_insert_open" ON entreprises
  FOR INSERT WITH CHECK (TRUE);

-- السماح بإضافة عروض
DROP POLICY IF EXISTS "offres_insert_open" ON offres;
CREATE POLICY "offres_insert_open" ON offres
  FOR INSERT WITH CHECK (TRUE);

-- السماح بقراءة الشركات للجميع
DROP POLICY IF EXISTS "entreprises_select_all" ON entreprises;
CREATE POLICY "entreprises_select_all" ON entreprises
  FOR SELECT USING (TRUE);
