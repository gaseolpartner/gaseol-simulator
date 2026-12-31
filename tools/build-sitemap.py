# -*- coding: utf-8 -*-
"""검색엔진용 사이트맵 만들기
sitemap.xml        : 아래 두 개를 묶은 목록 (구글 서치 콘솔에는 이 주소 하나만 제출)
sitemap-pages.xml  : 이 폴더의 화면(시뮬레이터·건축 체험·매뉴얼) — 이 파일이 만든다
story/sitemap.xml  : 이야기 글 — story/build.py 가 따로 만든다
새 화면을 추가하면 저장소 맨 위에서  python3 tools/build-sitemap.py  를 한 번 실행한다.
"""
import os, re, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://gaseolpartner.github.io/gaseol-simulator/'
CANON = re.compile(r'<link rel="canonical" href="([^"]+)"')

urls = []
for f in sorted(os.listdir(ROOT)):
    if not f.endswith('.html') or f.startswith('google'):
        continue
    s = open(os.path.join(ROOT, f), encoding='utf-8').read()
    if 'noindex' in s:
        continue
    url = BASE + ('' if f == 'index.html' else urllib.parse.quote(f))
    m = CANON.search(s)
    if m and m.group(1) != url:  # 다른 화면이 대표 주소인 복사본은 뺀다
        continue
    urls.append(url)
urls.sort(key=lambda u: (u != BASE, u))

HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n'
NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
with open(os.path.join(ROOT, 'sitemap-pages.xml'), 'w', encoding='utf-8', newline='\n') as w:
    w.write(HEAD + '<urlset %s>\n' % NS + ''.join('<url><loc>%s</loc></url>\n' % u for u in urls) + '</urlset>\n')
with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n') as w:
    w.write(HEAD + '<sitemapindex %s>\n' % NS + ''.join('<sitemap><loc>%s</loc></sitemap>\n' % (BASE + p) for p in ('sitemap-pages.xml', 'story/sitemap.xml')) + '</sitemapindex>\n')
print('화면 %d개' % len(urls))
