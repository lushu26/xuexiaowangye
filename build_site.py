# -*- coding: utf-8 -*-
"""
Build fast-loading static pages for the site.
- Inlines CSS / core data / app JS into each HTML page (single-request first paint).
- Splits list data into tiny per-chunk files (40 items each).
- Splits article data into tiny per-article files.
- Builds a compact search index (titles + short summaries) instead of the 10MB full data.
Run: python build_site.py
"""
import os, re, json, html, copy, math, base64, shutil, gzip, sys
import rcssmin, rjsmin

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

def write(path, content):
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(content)

def js_json(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))

# ---------- load source data ----------
src = open('data/content.js', encoding='utf-8').read()
d = json.loads(src[src.index('{'):src.rindex('}') + 1])
arts = d['articles']
lists = d['lists']

def plain(content):
    t = html.unescape(re.sub(r'<[^>]+>', '', content or ''))
    return re.sub(r'\s+', ' ', t).strip()

# ---------- core.js (inline site/nav/home data) ----------
home = copy.deepcopy(d['home'])
for k, v in home.items():
    for it in v:
        a = arts.get(str(it.get('id')))
        it['summary'] = plain(a.get('content', ''))[:200] if a else ''
site = copy.deepcopy(d['site'])
if os.path.exists('assets/img/logo.webp'):
    site['logo'] = 'assets/img/logo.webp'
if os.path.exists('assets/img/qr.webp'):
    site['qr'] = 'assets/img/qr.webp'
core = {
    'site': site,
    'nav': d['nav'],
    'colName': d['colName'],
    'colParent': d['colParent'],
    'home': home,
    'hero': d['hero'],
    'lists': {},
    'articles': {},
}
for _h in core['hero']:
    _img = _h.get('image') or ''
    if _img:
        _m = re.sub(r'\.webp$', '_m.webp', _img)
        if os.path.exists(_m):
            _h['image_m'] = _m
for _h in core['hero']:
    _img = _h.get('image') or ''
    if _img:
        _m = re.sub(r'\.webp$', '_m.webp', _img)
        if os.path.exists(_m):
            _h['image_m'] = _m
core_js = 'window.__GXSS__ = ' + js_json(core) + ';'
write('data/core.js', core_js + '\n')

# ---------- shuangyou topic items ----------
sy_cats = [
    ('news', '建设动态', [3381, 2823, 3372]),
    ('major', '专业建设', [3485, 3484, 2928, 3044]),
    ('teacher', '师资队伍', [3377, 3467, 3279, 3501]),
    ('teaching', '教学教研', [3420, 3419, 2891]),
    ('honor', '成果荣誉', [2853, 3471, 3511, 3513, 3486]),
]
sy = {
    'stats': [
        {'k': '“优”等', 'v': '“双优计划”中期评估结果'},
        {'k': 'B 类', 'v': '自治区“双优计划”立项建设单位'},
        {'k': '2 个', 'v': '自治区优质专业立项（运动训练、休闲体育服务与管理）'},
        {'k': '2021—2024', 'v': '国家高水平体育后备人才基地'},
    ],
    'cats': [],
}
for key, name, ids in sy_cats:
    items = []
    for i in ids:
        a = arts.get(str(i))
        if not a:
            continue
        items.append({
            'id': a['id'], 'title': a['title'], 'date': str(a.get('date', ''))[:10],
            'image': a.get('image') or '', 'col': (a.get('cols') or [a.get('col')])[0],
            'summary': plain(a.get('content', ''))[:200],
        })
    items.sort(key=lambda x: x['date'], reverse=True)
    sy['cats'].append({'key': key, 'name': name, 'items': items})
write('data/shuangyou-items.js', 'window.__GXSS_SY__ = ' + js_json(sy) + ';\n')

# ---------- per-article data ----------
def thin(it):
    return {
        'id': it.get('id'), 'title': it.get('title'), 'date': it.get('date', ''),
        'image': it.get('image', ''), 'col': it.get('col', (it.get('cols') or [0])[0]),
    }

adir = 'data/articles'
if os.path.isdir(adir):
    shutil.rmtree(adir)
os.makedirs(adir)
missing_ctx = 0
for k, a in arts.items():
    aid = str(a['id'])
    cols = a.get('cols') or []
    col = str(cols[0] if cols else (a.get('col') or ''))
    items = lists.get(col) or []
    idx = -1
    for i, x in enumerate(items):
        if str(x.get('id')) == aid:
            idx = i
            break
    newer = thin(items[idx - 1]) if idx > 0 else None
    older = thin(items[idx + 1]) if (0 <= idx < len(items) - 1) else None
    related = [thin(x) for x in items if str(x.get('id')) != aid][:4]
    if idx < 0:
        missing_ctx += 1
    pack = {'art': a, 'col': col, 'newer': newer, 'older': older, 'related': related}
    js = '(window.__GXSS_ARTICLES__=window.__GXSS_ARTICLES__||{})[' + json.dumps(aid) + ']=' + js_json(pack) + ';'
    write('data/articles/' + aid + '.js', js)
print('articles:', len(arts), 'missing context:', missing_ctx)

# ---------- per-chunk list data ----------
PAGE = 8          # items per list page (keep in sync with app.js)
CHUNK_PAGES = 5   # pages per chunk file (40 items)
CHUNK = PAGE * CHUNK_PAGES
ldir = 'data/lists'
if os.path.isdir(ldir):
    shutil.rmtree(ldir)
os.makedirs(ldir)
chunk_count = 0
for col, items in lists.items():
    total = len(items)
    pages = max(1, math.ceil(total / PAGE))
    for ci, start in enumerate(range(0, total, CHUNK)):
        part = []
        for it in items[start:start + CHUNK]:
            r = dict(it)
            s = r.get('summary')
            if isinstance(s, str) and len(s) > 100:
                r['summary'] = s[:100] + '…'
            part.append(r)
        payload = {
            'col': str(col), 'chunk': ci, 'pages': pages, 'total': total,
            'pageSize': PAGE, 'items': part,
        }
        key = str(col) + '-' + str(ci)
        js = '(window.__GXSS_LIST_CHUNKS__=window.__GXSS_LIST_CHUNKS__||{})[' + json.dumps(key) + ']=' + js_json(payload) + ';'
        write('data/lists/col-%s-c%d.js' % (col, ci), js)
        chunk_count += 1
print('list chunks:', chunk_count, 'cols:', len(lists))

# ---------- compact search index ----------
std_covers = set()
for a in arts.values():
    if a.get('image') == 'assets/img/cover_%s.webp' % a['id']:
        std_covers.add(str(a['id']))
search_recs = []
for a in arts.values():
    aid = str(a['id'])
    col = (a.get('cols') or [0])[0]
    search_recs.append([
        a['id'], a.get('title', ''), str(a.get('date', ''))[:10], col,
        plain(a.get('content', ''))[:40], 1 if aid in std_covers else 0,
    ])
search_js = 'window.__GXSS_SEARCH__ = ' + js_json(search_recs) + ';'
write('data/search-index.js', search_js + '\n')
print('search-index raw %.1fKB gzip %.1fKB' % (len(search_js.encode()) / 1024, len(gzip.compress(search_js.encode(), 6)) / 1024))

# remove obsolete heavy data dirs
bdir = 'data/bodies'
if os.path.isdir(bdir):
    shutil.rmtree(bdir)

# ---------- build HTML pages (inline CSS + JS) ----------
fav_b64 = base64.b64encode(open('assets/img/favicon.png', 'rb').read()).decode('ascii')
fav_tag = '<link rel="icon" type="image/png" href="data:image/png;base64,' + fav_b64 + '">'

css_order = ['style.css', 'home.css', 'mobile.css', 'shuangyou.css']
css_bundle = ''
for cf in css_order:
    css_bundle += rcssmin.cssmin(open('assets/css/' + cf, encoding='utf-8').read()) + '\n'
app_min = rjsmin.jsmin(open('assets/js/app.js', encoding='utf-8').read())
video_js = open('data/video.js', encoding='utf-8').read()
sy_js = open('data/shuangyou-items.js', encoding='utf-8').read()

# preload first hero image on homepage
hero0 = ''
if d.get('hero'):
    img = d['hero'][0].get('image') or ''
    if img and os.path.exists(img):
        hero0 = img

pages = {
    'index.html': ['core', 'video', 'app'],
    'list.html': ['core', 'app'],
    'article.html': ['core', 'app'],
    'search.html': ['core', 'app'],
    'contact.html': ['core', 'app'],
    '404.html': ['core', 'app'],
    'shuangyou.html': ['core', 'sy', 'app'],
}

def inline_scripts(tpl, which):
    tpl = re.sub(r'[ \t]*<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*</script>\r?\n?', '', tpl)
    parts = []
    if 'core' in which:
        parts.append(core_js)
    if 'video' in which:
        parts.append(video_js)
    if 'sy' in which:
        parts.append(sy_js)
    if 'app' in which:
        parts.append(app_min)
    block = '  <script>\n' + '\n;\n'.join(p.replace('</script', '<\\/script') for p in parts) + '\n  </script>\n'
    tpl = tpl.replace('</body>', block + '</body>')
    return tpl

for name, which in pages.items():
    tpl = open('_templates/' + name, encoding='utf-8').read()
    tpl = re.sub(r'[ \t]*<link rel="stylesheet" href="assets/css/[^"]+">\r?\n?', '', tpl)
    tpl = re.sub(r'<link rel="icon"[^>]*>', fav_tag, tpl)
    head_inject = '  <style>\n' + css_bundle + '  </style>\n'
    if name == 'index.html' and hero0:
        head_inject += '  <link rel="preload" as="image" href="' + hero0 + '?v=2" media="(min-width: 769px)" fetchpriority="high">\n'
        hero0m = re.sub(r'\.webp$', '_m.webp', hero0)
        if os.path.exists(hero0m):
            head_inject += '  <link rel="preload" as="image" href="' + hero0m + '?v=2" media="(max-width: 768px)" fetchpriority="high">\n'
    tpl = tpl.replace('</head>', head_inject + '</head>')
    tpl = inline_scripts(tpl, which)
    write(name, tpl)
    raw = len(tpl.encode())
    gz = len(gzip.compress(tpl.encode(), 6))
    print('%-16s raw %6.1fKB  gzip %5.1fKB' % (name, raw / 1024, gz / 1024))

# sanity: app_min syntax
write('_build_app_check.js', app_min)
print('done')
