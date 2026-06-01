"""
StageMaroc Scraper
==================
يجمع عروض التربص من ريكروت وإيمبلوا ويضيفها لـ Supabase
تشغيل: python scraper.py
"""

import requests
from bs4 import BeautifulSoup
import json
import time
import random
from datetime import datetime, date, timedelta

# =============================================
# إعداد Supabase
# =============================================
SUPABASE_URL = "https://lesctkynaqmaciclpkve.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxlc2N0a3luYXFtYWNpY2xwa3ZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMjQ5ODUsImV4cCI6MjA5NTgwMDk4NX0.6FE6NNPpdFnr0mjA1YTh_EdBJBxklpDF2AEAaYEXflU"

# ID شركة وهمية للعروض المجمعة (أنشئها في Supabase أولاً)
SCRAPER_COMPANY_ID = "00000000-0000-0000-0000-000000000001"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
}

# =============================================
# Supabase Helper
# =============================================
def insert_offre(offre: dict):
    """إضافة عرض واحد لـ Supabase"""
    url = f"{SUPABASE_URL}/rest/v1/offres"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
    }
    resp = requests.post(url, headers=headers, json=offre)
    return resp.status_code in [200, 201]


def offre_exists(titre: str, source: str) -> bool:
    """التحقق إذا كان العرض موجود مسبقاً"""
    url = f"{SUPABASE_URL}/rest/v1/offres"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
    }
    params = {
        "titre": f"eq.{titre}",
        "select": "id",
        "limit": "1"
    }
    resp = requests.get(url, headers=headers, params=params)
    return len(resp.json()) > 0


# =============================================
# Scraper — Rekrute.com
# =============================================
def scrape_rekrute(max_pages=3):
    print("\n🔍 Rekrute.com — بدء الجمع...")
    offres = []

    for page in range(1, max_pages + 1):
        url = f"https://www.rekrute.com/offres-de-stage.html?s=1&p={page}"
        try:
            resp = requests.get(url, headers=HEADERS, timeout=15)
            soup = BeautifulSoup(resp.text, "html.parser")

            # كروت العروض
            cards = soup.select(".post-id")
            if not cards:
                # محاولة selector ثاني
                cards = soup.select("li.post-id, .offre-item, article")

            print(f"  📄 صفحة {page} — {len(cards)} عرض")

            for card in cards:
                try:
                    titre_el = card.select_one("h2 a, h3 a, .title a, a.titreJob")
                    ville_el = card.select_one(".ville, .location, span[class*='ville']")
                    societe_el = card.select_one(".societe, .company, span[class*='societe']")
                    desc_el = card.select_one(".description, p.texte, .detail")

                    titre = titre_el.get_text(strip=True) if titre_el else None
                    if not titre:
                        continue

                    offre = {
                        "entreprise_id": SCRAPER_COMPANY_ID,
                        "titre": titre[:200],
                        "description": desc_el.get_text(strip=True)[:1000] if desc_el else f"عرض تربص — {titre}",
                        "secteur": detect_secteur(titre),
                        "ville": clean_ville(ville_el.get_text(strip=True) if ville_el else "الدار البيضاء"),
                        "duree": "3 أشهر",
                        "niveau_requis": detect_niveau(titre + (desc_el.get_text() if desc_el else "")),
                        "remuneration": "غير محدد",
                        "est_active": True,
                        "source": "rekrute.com",
                        "source_url": titre_el["href"] if titre_el and titre_el.has_attr("href") else url,
                    }
                    offres.append(offre)
                except Exception as e:
                    continue

            time.sleep(random.uniform(1, 2))

        except Exception as e:
            print(f"  ❌ خطأ في صفحة {page}: {e}")

    return offres


# =============================================
# Scraper — Emploi.ma
# =============================================
def scrape_emploima(max_pages=3):
    print("\n🔍 Emploi.ma — بدء الجمع...")
    offres = []

    for page in range(1, max_pages + 1):
        url = f"https://www.emploi.ma/recherche-jobs-maroc/stage.html?page={page}"
        try:
            resp = requests.get(url, headers=HEADERS, timeout=15)
            soup = BeautifulSoup(resp.text, "html.parser")

            cards = soup.select(".job-item, .offre, article.job, .result-item")
            print(f"  📄 صفحة {page} — {len(cards)} عرض")

            for card in cards:
                try:
                    titre_el = card.select_one("h2 a, h3 a, .job-title a, .title a")
                    ville_el = card.select_one(".location, .ville, .city")
                    societe_el = card.select_one(".company, .societe, .employer")
                    desc_el = card.select_one(".description, .excerpt, p")

                    titre = titre_el.get_text(strip=True) if titre_el else None
                    if not titre:
                        continue

                    offre = {
                        "entreprise_id": SCRAPER_COMPANY_ID,
                        "titre": titre[:200],
                        "description": desc_el.get_text(strip=True)[:1000] if desc_el else f"عرض تربص — {titre}",
                        "secteur": detect_secteur(titre),
                        "ville": clean_ville(ville_el.get_text(strip=True) if ville_el else "الرباط"),
                        "duree": "3 أشهر",
                        "niveau_requis": detect_niveau(titre),
                        "remuneration": "غير محدد",
                        "est_active": True,
                        "source": "emploi.ma",
                        "source_url": titre_el["href"] if titre_el and titre_el.has_attr("href") else url,
                    }
                    offres.append(offre)
                except Exception:
                    continue

            time.sleep(random.uniform(1, 2))

        except Exception as e:
            print(f"  ❌ خطأ في صفحة {page}: {e}")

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
}

def detect_secteur(text: str) -> str:
    text_lower = text.lower()
    for keyword, secteur in SECTEUR_MAP.items():
        if keyword in text_lower:
            return secteur
    return "تقنية المعلومات"


def detect_niveau(text: str) -> str:
    text_lower = text.lower()
    if "bac+5" in text_lower or "master" in text_lower or "ingénieur" in text_lower:
        return "Bac+5"
    elif "bac+4" in text_lower:
        return "Bac+4"
    elif "bac+3" in text_lower or "licence" in text_lower:
        return "Bac+3"
    elif "bac+2" in text_lower or "bts" in text_lower or "dut" in text_lower:
        return "Bac+2"
    return "Bac+3"


VILLE_MAP = {
    "casablanca": "الدار البيضاء",
    "rabat": "الرباط",
    "marrakech": "مراكش",
    "fes": "فاس", "fès": "فاس",
    "agadir": "أكادير",
    "tanger": "طنجة",
    "meknes": "مكناس", "meknès": "مكناس",
    "oujda": "وجدة",
}

def clean_ville(ville: str) -> str:
    v = ville.lower().strip()
    for fr, ar in VILLE_MAP.items():
        if fr in v:
            return ar
    return ville.strip() or "الدار البيضاء"


# =============================================
# الإدخال في Supabase
# =============================================
def save_to_supabase(offres: list):
    print(f"\n💾 جاري إدخال {len(offres)} عرض في Supabase...")
    added = 0
    skipped = 0

    for offre in offres:
        # إزالة source_url من الـ offre لأن الجدول ما عندوش هذا الحقل
        offre_clean = {k: v for k, v in offre.items() if k != "source" and k != "source_url"}

        if insert_offre(offre_clean):
            added += 1
            print(f"  ✅ {offre['titre'][:50]}...")
        else:
            skipped += 1

        time.sleep(0.2)

    print(f"\n✅ تم إضافة {added} عرض جديد | تخطي {skipped}")


# =============================================
# Main
# =============================================
if __name__ == "__main__":
    print("=" * 50)
    print("🚀 StageMaroc Scraper — بدء التشغيل")
    print("=" * 50)

    all_offres = []

    # Rekrute
    rekrute_offres = scrape_rekrute(max_pages=3)
    all_offres.extend(rekrute_offres)
    print(f"  → Rekrute: {len(rekrute_offres)} عرض")

    # Emploi.ma
    emploi_offres = scrape_emploima(max_pages=3)
    all_offres.extend(emploi_offres)
    print(f"  → Emploi.ma: {len(emploi_offres)} عرض")

    print(f"\n📊 المجموع: {len(all_offres)} عرض")

    if all_offres:
        save_to_supabase(all_offres)
    else:
        print("\n⚠️ لا توجد عروض — شغّل demo_data.py لإضافة بيانات تجريبية")

    print("\n✅ انتهى!")
