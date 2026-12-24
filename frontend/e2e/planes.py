"""Comprueba que las cifras de la web (planes-data.ts) coinciden con el catálogo en PDF.

Uso: python3 e2e/planes.py  (desde frontend/; necesita `pdftotext`). Falla (código 1) si algún
valor o plazo de la web no aparece igual en el PDF, o si el HTML compilado no lo muestra.
"""
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
datos = (RAIZ / 'src/app/pages/landing/planes-data.ts').read_text(encoding='utf-8')
pdf = subprocess.run(['pdftotext', '-layout', str(RAIZ / 'public/kundev-catalogo-comercial.pdf'), '-'],
                     capture_output=True, text=True, check=True).stdout
pdf_plano = re.sub(r'\s+', ' ', pdf)
html_path = RAIZ / 'dist/frontend-app/browser/index.html'
html = re.sub(r'\s+', ' ', html_path.read_text(encoding='utf-8')) if html_path.exists() else ''

def pesos(n):
    return '$' + f'{int(n):,}'.replace(',', '.')

fallos = 0
def revisa(ok, texto):
    global fallos
    print(('  ok    ' if ok else '  FALLA ') + texto)
    fallos += 0 if ok else 1

for m in re.finditer(r"desde: (\d+)", datos):
    p = pesos(m.group(1))
    revisa(f'{p} + IVA' in pdf_plano, f'{p} + IVA está en el PDF')
    revisa(p in html, f'{p} está en el HTML compilado')
for m in re.finditer(r"plazo: '(\d+) a (\d+) días hábiles'", datos):
    en_pdf = f'{m.group(1)}–{m.group(2)} días hábiles'
    revisa(en_pdf in pdf_plano, f'plazo {en_pdf} está en el PDF')
for m in re.finditer(r"nombre: '([^']+)'", datos):
    revisa(m.group(1) in pdf_plano, f'plan {m.group(1)} está en el PDF')
sys.exit(1 if fallos else 0)
