"""Manda a IndexNow las páginas del sitemap que han cambiado. Ver avisar-buscadores.yml."""
import json, os, re, subprocess, sys, urllib.error, urllib.request

WEB, CLAVE = "https://signalreplicator.com/", "4d82f8cd233d01f463448dd503699540"
mapa = re.findall(r"<loc>(.*?)</loc>", open("sitemap.xml", encoding="utf8").read())
urls, antes = mapa, os.environ.get("ANTES", "")
if antes.strip("0"):
    r = subprocess.run(["git", "diff", "--name-only", antes, "HEAD", "--", "*.html"],
                       capture_output=True, text=True)
    if r.returncode == 0:      # si no se puede comparar, va el sitemap entero
        cambiadas = {WEB + f for f in r.stdout.split()}
        if WEB + "index.html" in cambiadas:
            cambiadas.add(WEB)
        urls = [u for u in mapa if u in cambiadas]
print(f"{len(urls)} de {len(mapa)} páginas:", *urls, sep="\n  ")
if not urls or "--seco" in sys.argv:
    sys.exit(0)
pet = urllib.request.Request("https://api.indexnow.org/indexnow", method="POST",
    headers={"Content-Type": "application/json; charset=utf-8"},
    data=json.dumps({"host": "signalreplicator.com", "key": CLAVE,
                     "keyLocation": f"{WEB}{CLAVE}.txt", "urlList": urls}).encode())
try:
    print("IndexNow contesta", urllib.request.urlopen(pet, timeout=30).status)
except urllib.error.HTTPError as e:
    sys.exit(f"::error::IndexNow contesta {e.code}: {e.read()[:300]!r}")
