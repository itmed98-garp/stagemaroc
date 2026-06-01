-- امسح الـ policies القديمة وأعد إنشاءها
DROP POLICY IF EXISTS "etudiant_own" ON etudiants;
DROP POLICY IF EXISTS "entreprise_own" ON entreprises;
DROP POLICY IF EXISTS "entreprises_read_all" ON entreprises;
DROP POLICY IF EXISTS "offres_read_all" ON offres;
DROP POLICY IF EXISTS "offres_entreprise_write" ON offres;
DROP POLICY IF EXISTS "candidatures_etudiant" ON candidatures;
DROP POLICY IF EXISTS "candidatures_entreprise" ON candidatures;
DROP POLICY IF EXISTS "candidatures_entreprise_update" ON candidatures;
DROP POLICY IF EXISTS "sauvegardees_own" ON offres_sauvegardees;

-- أعد إنشاءها
CREATE POLICY "etudiant_own" ON etudiants FOR ALL USING (auth.uid() = id);
CREATE POLICY "entreprise_own" ON entreprises FOR ALL USING (auth.uid() = id);
CREATE POLICY "entreprises_read_all" ON entreprises FOR SELECT USING (TRUE);
CREATE POLICY "offres_read_all" ON offres FOR SELECT USING (est_active = TRUE);
CREATE POLICY "offres_entreprise_write" ON offres FOR ALL USING (auth.uid() = entreprise_id);
CREATE POLICY "candidatures_etudiant" ON candidatures FOR ALL USING (auth.uid() = etudiant_id);
CREATE POLICY "candidatures_entreprise" ON candidatures FOR SELECT USING (offre_id IN (SELECT id FROM offres WHERE entreprise_id = auth.uid()));
CREATE POLICY "candidatures_entreprise_update" ON candidatures FOR UPDATE USING (offre_id IN (SELECT id FROM offres WHERE entreprise_id = auth.uid()));
CREATE POLICY "sauvegardees_own" ON offres_sauvegardees FOR ALL USING (auth.uid() = etudiant_id);
