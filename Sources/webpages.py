# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
"""Build the two portable HTML viewers using Python's standard library.

Run python3 Sources/webpages.py from a source checkout. No web server,
Node, external libraries, or separate model folders are needed at playback.
Keep the two resulting HTML files together for navigation between them.
"""
import base64
from html import escape
import json
import mimetypes
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

SOURCE = Path(__file__).resolve().parent
GALLERY = '台灣有影.html'
TOWN = '海線小鎮.html'
PUBLIC = 'https://taiuan.lekawu.com'

# Binary payloads live in inert HTML nodes. The JS parser only ever sees the
# viewer code. Decode one requested model at a time, retaining at most two GLBs
# for the active download link and rapid next/previous navigation.
LOADER = r"""
(() => {
  'use strict';
  const payload = new Map();
  for (const node of document.querySelectorAll('script[data-asset]')) {
    payload.set(node.dataset.asset, node);
  }
  const slots = new Map();
  function asset(key) {
    const path = decodeURIComponent(String(key).split(/[?#]/,1)[0]);
    const node = payload.get(path);
    if (!node) throw new Error('Missing embedded file '+path);
    return node;
  }
  function bytes(node) {
    const data = node.textContent;
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
    const pad = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0;
    const out = new Uint8Array(data.length / 4 * 3 - pad);
    let off = 0;
    for (let i = 0; i < data.length; i += 65536) {
      const part = atob(data.slice(i, i + 65536));
      for (let j = 0; j < part.length; j++) out[off++] = part.charCodeAt(j);
    }
    return out;
  }
  function embeddedURL(key) {
    if (/^(?:data|blob):/.test(key)) return key;
    const node = asset(key);
    const mime = node.dataset.mime;
    if (mime.startsWith('image/')) return 'data:'+mime+';base64,'+node.textContent;
    const path = node.dataset.asset;
    let slot = slots.get(path);
    if (!slot) {
      const blob = new Blob([bytes(node)],{type:mime});
      slot = {blob, url:URL.createObjectURL(blob)};
    }
    slots.delete(path);
    slots.set(path,slot);
    if (slots.size > 2) {
      const first = slots.keys().next().value;
      URL.revokeObjectURL(slots.get(first).url);
      slots.delete(first);
    }
    return slot.url;
  }
  async function get(key, options={}) {
    if (options.signal?.aborted) throw new DOMException('Aborted','AbortError');
    for (const slot of slots.values()) {
      if (key === slot.url) return new Response(slot.blob);
    }
    if (/^(?:data|blob):/.test(key)) return window.fetch(key,options);
    const node = asset(key);
    return new Response(bytes(node),{headers:{'Content-Type':node.dataset.mime}});
  }

  // For file: URLs update only the fragment, including when closing a model.
  // Do not re-encode a parent directory containing spaces or Chinese text.
  const stack = window.history;
  function move(method, state, title, target) {
    const hash = new URL(target || '#', location.href).hash || '#';
    try {
      stack[method](state,title,hash);
    } catch (e) {
      if (e.name !== 'SecurityError') throw e;
      if (method === 'replaceState') location.replace(hash);
      else location.hash = hash;
    }
  }
  const navigation = {
    get state() { return stack.state; },
    back: () => stack.back(),
    pushState: (...args) => move('pushState',...args),
    replaceState: (...args) => move('replaceState',...args)
  };
  ((fetch, history, assetURL) => {
"""
END_LOADER = """
  })(get, navigation, embeddedURL);
})();
"""


def first(*paths):
    for p in paths:
        if p.is_file():
            return p
    raise FileNotFoundError(' or '.join(map(str, paths)))


def mime_type(path):
    return {'.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
            '.svg': 'image/svg+xml'}.get(
                path.suffix.lower(), mimetypes.guess_type(str(path))[0]
                or 'application/octet-stream')


def data_url(path):
    return 'data:' + mime_type(path) + ';base64,' + base64.b64encode(
        path.read_bytes()).decode('ascii')


def embed(out, url, path):
    # Three input bytes form one Base64 quartet. Only the final chunk has padding.
    out.write('<script type="application/octet-stream" data-asset="'
              + escape(url, quote=True) + '" data-mime="' + mime_type(path) + '">')
    with path.open('rb') as src:
        for part in iter(lambda: src.read(3 * 65536), b''):
            out.write(base64.b64encode(part).decode('ascii'))
    out.write('</script>\n')


def gallery_files(source):
    catalog = source.parent / 'catalog.json'
    yield '/catalog.json', catalog
    for item in json.loads(catalog.read_text(encoding='utf8')):
        name = item['file']
        if Path(name).name != name or not name.endswith('.glb'):
            raise ValueError('Expected GLB basename: ' + name)
        jpg = Path(name).with_suffix('.jpg').name
        yield '/GLB/' + name, first(source / 'pack/GLB' / name, source.parent / 'GLB' / name)
        yield '/thumb/' + jpg, first(source / 'thumb' / jpg, source.parent / 'site/thumb' / jpg)


def site_file(site, url):
    p = (site / unquote(urlsplit(url).path).lstrip('/')).resolve()
    if site.resolve() not in p.parents:
        raise ValueError('Expected local site asset: ' + url)
    return first(p)


def inline_css(css, site):
    return re.sub(r'''url\(\s*['"]?(/(?!/)[^'"\)]+)['"]?\s*\)''',
                  lambda m: 'url("' + data_url(site_file(site, m[1])) + '")', css)


def attribute(tag, key):
    m = re.search(r'\s' + key + r'''\s*=\s*(["'])(.*?)\1''', tag, re.I)
    return m[2] if m else ''


def render(site, template, home, output, resources):
    doc = template.read_text(encoding='utf8')
    scripts = []

    def navigation(url):
        path = url.split('#')[0].split('?')[0]
        rest = url[len(path):]
        if path in ('/', '/index.html'):
            return home + rest
        if path.rstrip('/') in ('/gallery', '/gallery/index.html'):
            return GALLERY + rest
        if path.rstrip('/') in ('/town', '/town/index.html'):
            return TOWN + rest
        if path.rstrip('/') in ('/author', '/about'):
            return PUBLIC + '/author/' + rest
        return PUBLIC + url

    def style(match):
        tag = match[0]
        rel = attribute(tag,'rel').lower()
        if rel in ('preload', 'prefetch', 'preconnect', 'dns-prefetch', 'modulepreload'):
            return ''
        if rel != 'stylesheet':
            return tag
        css = site_file(site,attribute(tag,'href')).read_text(encoding='utf8')
        return '<style>\n' + inline_css(css, site) + '\n</style>'

    def inline_attr(m):
        url = m[3]
        path = urlsplit(url).path
        if path.endswith(('.svg','.jpg','.png','.ico','.webp','.woff','.woff2')):
            url = data_url(site_file(site,url))
        elif m[1].lower().strip().startswith('href'):
            url = navigation(url)
        else:
            raise ValueError('Unsupported offline media: ' + url)
        return m[1] + m[2] + url + m[2]

    def script(m):
        src = attribute(m[0], 'src')
        if not src:
            return m[0]
        js = site_file(site,src).read_text(encoding='utf8')
        if src.split('?')[0].endswith('/gallery.js'):
            # Keep the live URL builders, including their filename escaping.
            # Turn only their LOCAL return values into transient blob/data URLs.
            for helper in ('fileURL', 'thumbnail'):
                pattern = r'(\b(?:const|let|var)\s+' + helper + r'\s*=\s*[^;\n]+?=>\s*)([^;\n]+)'
                js, n = re.subn(pattern, r'\1assetURL(\2)', js)
                if n != 1:
                    raise ValueError('Check gallery URL helper ' + helper)
        # Preserve share links as public URLs, never the reader's file: URL.
        js = re.sub(r'\b(?:window\.)?location\.origin\b', json.dumps(PUBLIC), js)
        js = re.sub(r'''(\.href\s*=\s*)(['"])(/(?!/)[^'"]*)\2''',
                    lambda hit: hit[1] + json.dumps(navigation(hit[3]), ensure_ascii=False), js)
        if '/poster.jpg' in js:
            # The fallback image is already embedded in the corresponding <img>.
            js = re.sub(r'''(['"])/poster\.jpg\1''', "document.getElementById('fallback').src", js)
        scripts.append(js)
        return ''

    doc = re.sub(r'<script\b[^>]*>\s*</script>', script, doc, flags=re.I)
    doc = re.sub(r'<link\b[^>]+>', style, doc, flags=re.I)
    doc = re.sub(r'''(\b(?:src|href)\s*=\s*)(["'])(/(?!/)[^"']*)\2''', inline_attr, doc, flags=re.I)
    if not scripts or '</body>' not in doc:
        raise ValueError('Missing application script or body in ' + str(template))
    head, tail = doc.rsplit('</body>',1)
    js = LOADER + '\n'.join(scripts) + END_LOADER
    if '</script' in js.lower():
        raise ValueError('Inline script contains an HTML closing tag')
    temp = output.with_suffix('.html.tmp')
    try:
        with temp.open('w',encoding='utf8',newline='\n') as out:
            out.write(head)
            for url, path in resources:
                embed(out, url, path)
            out.write('<script>\n' + js + '\n</script></body>' + tail)
        temp.replace(output)
    finally:
        temp.unlink(missing_ok=True)
    print(output.name, output.stat().st_size, 'bytes')


def build(source=SOURCE, output=None):
    site = source.parent / 'site'
    dest = output or source / 'pack'
    dest.mkdir(parents=True, exist_ok=True)
    root = site / 'index.html'
    # Support source checkouts from before the switch to the gallery homepage.
    if (site / 'town/index.html').is_file():
        gallery, town, home = root, site / 'town/index.html', GALLERY
    else:
        gallery, town, home = site / 'gallery/index.html', root, TOWN
    render(site, town, home, dest / TOWN, [('/coast.bin', site / 'coast.bin'),
                                           ('/catalog.json', source.parent / 'catalog.json')])
    render(site, gallery, home, dest / GALLERY, gallery_files(source))


if __name__ == '__main__':
    build()
