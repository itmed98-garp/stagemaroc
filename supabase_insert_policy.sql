-- السماح بالـ INSERT عند التسجيل
DROP POLICY IF EXISTS "etudiant_insert" ON etudiants;
DROP POLICY IF EXISTS "entreprise_insert" ON entreprises;

CREATE POLICY "etudiant_insert" ON etudiants
  FOR INSERT WITH CHECK (auth.uid() = id OR auth.uid() IS NOT NULL);

CREATE POLICY "entreprise_insert" ON entreprises
  FOR INSERT WITH CHECK (auth.uid() = id OR auth.uid() IS NOT NULL);
