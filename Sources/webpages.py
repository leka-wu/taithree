# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
from pathlib import Path
import json,base64
D=Path(__file__).resolve().parent
P=D/'pack'
def b64(file):
    return base64.b64encode(file.read_bytes()).decode('ascii')
s=(D/'town.html').read_text().replace('__META__',(D/'town.json').read_text()).replace('__DATA__',b64(D/'town.gz')).replace('__FALLBACK__',b64(D/'fallback.jpg'))
(P/'海線小鎮.html').write_text(s)
items=json.loads((D.parent/'catalog.json').read_text())
for o in items:
    o.pop('sha256',None)
    o.update(data=b64(P/'GLB'/o['file']),img='data:image/jpeg;base64,'+b64(D/'thumb'/o['file'].replace('.glb','.jpg')))
s=(D/'gallery_template.html').read_text().replace('/*RECORDS*/',json.dumps(items,ensure_ascii=False,separators=(',',':')))
(P/'百件3D圖鑑.html').write_text(s)
