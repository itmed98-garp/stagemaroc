"""
StageMaroc — Playwright Scraper
================================
يجمع عروض التربص من Rekrute و Emploi.ma تلقائياً كل يوم
تشغيل محلي: python scraper_playwright.py
"""

import asyncio
import os
import requests
from playwright.async_api import async_playwright

# =============================================
# إعداد Supabase (يُقرأ من environment variables في GitHub Actions)
# =============================================
SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://lesctkynaqmaciclpkve.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxlc2N0a3luYXFtYWNpY2xwa3ZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMjQ5ODUsImV4cCI6MjA5NTgwMDk4NX0.6FE6NNPpdFnr0mjA1YTh_EdBJBxklpDF2AEAaYEXflU")

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=minimal"
}

# =============================================
# Supabase Helpers
# =============================================
def get_or_create_company(nom: str, secteur: str = "", ville: str = "") -> str | None:
    """جلب شركة موجودة أو إنشاء واحدة جديدة"""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/entreprises_scraper",
        headers=HEADERS,
        params={"nom": f"eq.{nom}", "select": "id", "limit": "1"}
    )
    data = r.json()
    if data:
        return data[0]["id"]

    # إنشاء شركة جديدة
    r2 = requests.post(
        f"{SUPABASE_URL}/rest/v1/entreprises_scraper",
        headers={**HEADERS, "Prefer": "return=representation"},
        json={"nom": nom, "secteur": secteur, "ville": ville}
    )
    if r2.status_code in [200, 201]:
        result = r2.json()
        return result[0]["id"] if isinstance(result, list) else result.get("id")
    return None


def offre_exists(titre: str) -> bool:
    """تحقق إذا العرض موجود مسبقاً"""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/offres_scraper",
        headers=HEADERS,
        params={"titre": f"eq.{titre[:100]}", "select": "id", "limit": "1"}
    )
    return len(r.json()) > 0


def insert_offre(offre: dict) -> bool:
    """إضافة عرض جديد"""
    r = requests.post(
        f"{SUPABASE_URL}/rest/v1/offres_scraper",
        headers=HEADERS,
        json=offre
    )
    return r.status_code in [200, 201]


# =============================================
# Scraper — Rekrute.com
# =============================================
async def scrape_rekrute(page, max_pages=5):
    print("\n🔍 Rekrute.com...")
    offres = []

    for p in range(1, max_pages + 1):
        try:
            url = f"https://www.rekrute.com/offres-de-stage.html?s=1&p={p}"
            await page.goto(url, wait_until="networkidle", timeout=30000)
            await page.wait_for_timeout(2000)

            # جمع كروت العروض
            cards = await page.query_selector_all("li.post-id")
            if not cards:
                print(f"  صفحة {p}: لا عروض — توقف")
                break

            print(f"  صفحة {p}: {len(cards)} عرض")

            for card in cards:
                try:
                    titre_el = await card.query_selector("h2 a, h3 a, .titreJob")
                    ville_el = await card.query_selector(".ville, .location")
                    societe_el = await card.query_selector(".societe, .company")
                    desc_el = await card.query_selector(".description, p.texte")
                    link_el = await card.query_selector("a")

                    titre = await titre_el.inner_text() if titre_el else None
                    if not titre or len(titre.strip()) < 3:
                        continue

                    titre = titre.strip()[:200]
                    if offre_exists(titre):
                        continue

                    ville_txt = await ville_el.inner_text() if ville_el else "الدار البيضاء"
                    societe_txt = await societe_el.inner_text() if societe_el else "شركة"
                    desc_txt = await desc_el.inner_text() if desc_el else f"عرض تربص في {societe_txt}"
                    href = await link_el.get_attribute("href") if link_el else url

                    if href and not href.startswith("http"):
                        href = "https://www.rekrute.com" + href

                    offres.append({
                        "societe": societe_txt.strip()[:100],
                        "titre": titre,
                        "description": desc_txt.strip()[:1000],
                        "secteur": detect_secteur(titre),
                        "ville": clean_ville(ville_txt),
                        "duree": "3 أشهر",
                        "niveau_requis": detect_niveau(titre + desc_txt),
                        "remuneration": "غير محدد",
                        "source": "rekrute.com",
                        "source_url": href,
                    })
                except Exception:
                    continue

            await page.wait_for_timeout(1500)

        except Exception as e:
            print(f"  ❌ صفحة {p}: {e}")
            break

    return offres


# =============================================
# Scraper — Emploi.ma
# =============================================
async def scrape_emploima(page, max_pages=5):
    print("\n🔍 Emploi.ma...")
    offres = []

    for p in range(1, max_pages + 1):
        try:
            url = f"https://www.emploi.ma/recherche-jobs-maroc/stage.html?page={p}"
            await page.goto(url, wait_until="networkidle", timeout=30000)
            await page.wait_for_timeout(2000)

            cards = await page.query_selector_all(".job-item, .result-item, article.job")
            if not cards:
                print(f"  صفحة {p}: لا عروض — توقف")
                break

            print(f"  صفحة {p}: {len(cards)} عرض")

            for card in cards:
                try:
                    titre_el = await card.query_selector("h2 a, h3 a, .job-title a")
                    ville_el = await card.query_selector(".location, .ville, .city")
                    societe_el = await card.query_selector(".company, .employer, .societe")
                    desc_el = await card.query_selector(".description, .excerpt, p")
                    link_el = await card.query_selector("a")

                    titre = await titre_el.inner_text() if titre_el else None
                    if not titre or len(titre.strip()) < 3:
                        continue

                    titre = titre.strip()[:200]
                    if offre_exists(titre):
                        continue

                    ville_txt = await ville_el.inner_text() if ville_el else "الرباط"
                    societe_txt = await societe_el.inner_text() if societe_el else "شركة"
                    desc_txt = await desc_el.inner_text() if desc_el else f"عرض تربص في {societe_txt}"
                    href = await link_el.get_attribute("href") if link_el else url

                    if href and not href.startswith("http"):
                        href = "https://www.emploi.ma" + href

                    offres.append({
                        "societe": societe_txt.strip()[:100],
                        "titre": titre,
                        "description": desc_txt.strip()[:1000],
                        "secteur": detect_secteur(titre),
                        "ville": clean_ville(ville_txt),
                        "duree": "3 أشهر",
                        "niveau_requis": detect_niveau(titre + desc_txt),
                        "remuneration": "غير محدد",
                        "source": "emploi.ma",
                        "source_url": href,
                    })
                except Exception:
                    continue

            await page.wait_for_timeout(1500)

        except Exception as e:
            print(f"  ❌ صفحة {p}: {e}")
            break

    return offres


# =============================================
# Helper Functions
# =============================================
SECTEUR_MAP = {
    "informatique": "تقنية المعلومات",
    "développeur": "تقنية المعلومات",
    "developpeur": "تقنية المعلومات",
    "web": "تقنية المعلومات",
    "data": "تقنية المعلومات",
    "software": "تقنية المعلومات",
    "réseau": "تقنية المعلومات",
    "comptab": "المحاسبة والمالية",
    "finance": "المحاسبة والمالية",
    "audit": "المحاسبة والمالية",
    "marketing": "التسويق والإعلام",
    "communication": "التسويق والإعلام",
    "commercial": "التسويق والإعلام",
    "ingénieur": "الهندسة الصناعية",
    "ingenieur": "الهندسة الصناعية",
    "génie": "الهندسة الصناعية",
    "juridique": "القانون",
    "droit": "القانون",
    "design": "الفنون والتصميم",
    "graphique": "الفنون والتصميم",
    "architecture": "الهندسة المعمارية",
}

def detect_secteur(text: str) -> str:
    t = text.lower()
    for k, v in SECTEUR_MAP.items():
        if k in t:
            return v
    return "تقنية المعلومات"

def detect_niveau(text: str) -> str:
    t = text.lower()
    if "bac+5" in t or "master" in t or "ingénieur" in t:
        return "Bac+5"
    if "bac+4" in t:
        return "Bac+4"
    if "bac+3" in t or "licence" in t:
        return "Bac+3"
    if "bac+2" in t or "bts" in t:
        return "Bac+2"
    return "Bac+3"

VILLE_MAP = {
    "casablanca": "الدار البيضاء",
    "rabat": "الرباط",
    "marrakech": "مراكش",
    "fes": "فاس", "fès": "فاس",
    "agadir": "أكادير",
    "tanger": "طنجة",
    "meknes": "مكناس",
    "oujda": "وجدة",
}

def clean_ville(ville: str) -> str:
    v = ville.lower().strip()
    for fr, ar in VILLE_MAP.items():
        if fr in v:
            return ar
    return ville.strip() or "الدار البيضاء"


# =============================================
# إدخال العروض في Supabase
# =============================================
def save_offres(offres: list):
    print(f"\n💾 إدخال {len(offres)} عرض في Supabase...")
    added = 0

    for offre in offres:
        company_id = get_or_create_company(
            offre["societe"],
            offre["secteur"],
            offre["ville"]
        )
        if not company_id:
            continue

        offre_data = {
            "entreprise_id": company_id,
            "titre": offre["titre"],
            "description": offre["description"],
            "secteur": offre["secteur"],
            "ville": offre["ville"],
            "duree": offre["duree"],
            "niveau_requis": offre["niveau_requis"],
            "remuneration": offre["remuneration"],
            "est_active": True,
            "est_en_vedette": False,
            "source": offre.get("source", ""),
            "source_url": offre.get("source_url", ""),
        }

        if insert_offre(offre_data):
            added += 1
            print(f"  ✅ {offre['titre'][:60]}")

    print(f"\n🎉 تم إضافة {added} عرض جديد!")
    return added


# =============================================
# Main
# =============================================
async def main():
    print("=" * 50)
    print("🚀 StageMaroc Playwright Scraper")
    print("=" * 50)

    all_offres = []

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
        )
        page = await context.new_page()

        rekrute = await scrape_rekrute(page, max_pages=5)
        all_offres.extend(rekrute)
        print(f"  Rekrute: {len(rekrute)} عرض")

        emploi = await scrape_emploima(page, max_pages=5)
        all_offres.extend(emploi)
        print(f"  Emploi.ma: {len(emploi)} عرض")

        await browser.close()

    if all_offres:
        save_offres(all_offres)
    else:
        print("\n⚠️ لا عروض جديدة اليوم")

    print("\n✅ انتهى!")


if __name__ == "__main__":
    asyncio.run(main())
