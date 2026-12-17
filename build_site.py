# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
"""Validate the catalog and build Cloudflare static assets without secrets or server code."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, hashlib, shutil
import struct
root=Path(__file__).resolve().parent
out=root/'.cloudflare'/'output'/'v0'
worker=out/'workers'/'default'
out.mkdir(parents=True,exist_ok=True)
worker.mkdir(parents=True,exist_ok=True)
out.joinpath('config.json').write_text(json.dumps({'buildContext':{'isPreview':False}}))
config={
    'name':'taithree', 'compatibilityDate':'2026-10-26',
    # Keep published links and external embeds working on the two earlier hosts.
    'domains':['taiuan.lekawu.com','daiwan.lekawu.com','taithree.lekawu.com'], 'workersDev':False, 'previewUrls':False,
    'assets':{'htmlHandling':'auto-trailing-slash','notFoundHandling':'404-page'}
}
worker.joinpath('worker.config.json').write_text(json.dumps(config,indent=2))
ignore=shutil.ignore_patterns('.*','__pycache__','*.pyc')
with TemporaryDirectory(dir=worker) as tmp:
    staging=Path(tmp)/'assets'
    shutil.copytree(root/'site', staging, ignore=ignore)
    shutil.copytree(root/'GLB', staging/'GLB', ignore=ignore)
    shutil.copytree(root/'Sources'/'thumb', staging/'thumb', ignore=ignore)
    shutil.copy2(root/'catalog.json', staging)
    items=json.loads((staging/'catalog.json').read_text())
    if len(items)!=150 or len(list((staging/'GLB').glob('*.glb')))!=150:
        raise ValueError('Expected 150 models')
    for num, item in enumerate(items,1):
        t=item.get('taigi',{})
        if (item.get('id')!=num or not t.get('han') or not t.get('lo') or
                t.get('kind') not in ('entry','example','reference','phrase') or
                not t.get('refs') or any(not isinstance(k,int) or not word for k,word in t['refs'])):
            raise ValueError('Missing Taiwanese name or reference',num)
        if (not isinstance(t.get('story'),str) or not t['story'].strip() or
                t['story'].strip()==item['story'].strip()):
            raise ValueError('Missing Taiwanese story',num)
        if t.get('audio') and (t['kind'] not in ('entry','example') or
                not t['audio'].startswith('/media/senn/mp3/imtong/') or not t['audio'].endswith('.mp3')):
            raise ValueError('Expected a full dictionary recording',num)
        if 'source' in t and not t['source'][1].startswith('https://'):
            raise ValueError('Expected an HTTPS reference',num)
        p=staging/'GLB'/item['file']
        if int(p.name.split('_')[0])!=num or hashlib.sha256(p.read_bytes()).hexdigest()!=item['sha256']:
            raise ValueError('Model ID or checksum mismatch',p)
        if not (staging/'thumb'/p.with_suffix('.jpg').name).is_file():
            raise ValueError('Missing thumbnail',p)
    games=staging/'games'
    required=['index.html','arcade.jpg','room.js','room.css','model.js','room-title.svg',
              'vendor/three.module.min.js','vendor/matter.min.js',
              'vendor/three-LICENSE.txt','vendor/matter-js-LICENSE.txt',
              'island.js','island.bin',
              'forge/forge.js','forge/forge.css','forge/mini.js','forge/relief.js','forge/icons.svg','forge/glb.js',
              'brawl/game.js','brawl/battle.js','brawl/menu.js','brawl/stage.js','brawl/style.css',
              'find/map.js','find/game.js','find/style.css','stack/coast.js','stack/physics.js','stack/stack.js','stack/stack.css']
    for name in ('brawl','stack','find','forge'):
        required.extend([name+'/index.html',name+'.webp',name+'-title.svg',name+'.jpg'])
    for name in required:
        if not (games/name).is_file() or not (games/name).stat().st_size:
            raise ValueError('Missing game asset',name)
    heights=struct.unpack('<87001H',(games/'island.bin').read_bytes())
    if not (24000 < sum(v>0 for v in heights) < 29000 and 3400 < max(heights) < 4000):
        raise ValueError('Invalid Taiwan elevation grid')
    # Keep the mesh validation in sync with site/games/model.js.
    for item in items:
        p=games/'figures'/f"{item['id']}.bin"
        data=p.read_bytes()
        vertices,indices=struct.unpack_from('<II',data)
        offset=8+12*vertices
        if not 0<vertices<65536 or not indices or indices%3 or len(data)!=offset+2*indices:
            raise ValueError('Invalid game mesh',p)
        if max(struct.unpack_from(f'<{indices}H',data,offset))>=vertices:
            raise ValueError('Game mesh index out of range',p)
    for file in staging.rglob('*'):
        if file.is_file() and file.stat().st_size>25*1024*1024:
            raise ValueError('Asset exceeds 25 MiB',file)
    target=worker/'assets'
    if target.exists():
        target.rename(Path(tmp)/'previous')
    staging.rename(target)
print('Validated 150 GLBs, thumbnails, game meshes and all four games. Static site:',target)
