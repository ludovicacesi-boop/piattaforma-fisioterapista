"""Prova automatica del percorso mostrato in aula.
Uso: pip install playwright && playwright install chromium && python test/prova_demo.py
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / "index.html").as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    errori = []
    page.on("pageerror", lambda e: errori.append(str(e)))
    page.goto(URL)
    assert page.inner_text("#tit") == "3 pazienti da controllare"

    # Sessione a casa: la segnalazione di Paolo Ferri sparisce
    page.click("#b-sim")
    page.click("#s-b")
    page.click("#s-b")
    assert page.inner_text("#tit") == "2 pazienti da controllare"

    # Nuovo obiettivo inviato al paziente
    page.click("[id='t+']")
    page.click("#b-inv")
    assert "da 95° a 100°" in page.inner_text("#log")

    # Fine percorso: il kit passa in sanificazione
    page.click("#b-fine")
    page.click("[data-a=fineok]")
    page.wait_for_selector("#k-K-03")
    assert page.inner_text("#k-K-03") == "Segna sanificato"

    assert not errori, errori
    browser.close()
    print("Tutto a posto")
