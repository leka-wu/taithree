# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
"""Validate the catalog and build Cloudflare static assets without secrets or server code."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, hashlib, shutil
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
    for file in staging.rglob('*'):
        if file.is_file() and file.stat().st_size>25*1024*1024:
            raise ValueError('Asset exceeds 25 MiB',file)
    target=worker/'assets'
    if target.exists():
        target.rename(Path(tmp)/'previous')
    staging.rename(target)
print('Validated 150 GLBs and thumbnails. Static site:',target)
