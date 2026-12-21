"""Build the Chinese (Simplified) pages in /zh/ from the English pages.

The English pages are the source. Every piece of visible text (and alt text, aria-labels,
page titles and descriptions) is looked up in i18n/zh.json, which pairs each English string
with its Chinese version. Layout, images and scripts are copied as they are.

Usage (run from the project folder):
  python tools/build_zh.py extract OUT.txt [page ...]   list strings that have no Chinese yet
  python tools/build_zh.py merge TODO.txt ZH.txt        add translations: ZH.txt has lines "N<TAB>中文"
                                                        ("=" keeps the English as it is)
  python tools/build_zh.py build                        write /zh/ pages and the hreflang links
  python tools/build.py                                 build /zh/, /sg/ and /my/ together

After changing an English page: run extract, translate the new lines, merge, then build.
To give another page a Chinese version: translate its strings, then add it to PAGES below.
"""
import json
import posixpath
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DICT = ROOT / 'i18n' / 'zh.json'
SITE = 'https://zell-v.com/'
REGIONS = json.loads((ROOT / 'regions' / 'regions.json').read_text(encoding='utf-8'))

# Pages planned for Chinese. A page is built (and linked from the language switch) once it is
# listed in PAGES; the build also writes PAGES into ZH_PAGES in assets/js/site.js.
ALL_PAGES = [
    'index.html',
    'about/approach.html', 'about/brand-story.html', 'about/medical-panel.html',
    'about/testimonials.html', 'about/history.html',
    'about/approach.html', 'about/brand-story.html', 'about/medical-panel.html',
    'about/testimonials.html', 'about/history.html',
    'products/index.html', 'products/detoxification.html', 'products/rejuvenation.html',
    'products/anti-ageing.html', 'products/beauty.html',
    'products/platinum-plus-3.html', 'products/platinum-plus.html', 'products/nmn.html',
    'products/nmn-plus.html', 'products/therapy.html', 'products/phytogreen.html',
    'products/phytocell-serum.html', 'products/wonder-cream.html',
    'wellness-retreat.html', 'global-presence.html', 'cart.html', 'order-success.html',
]
PAGES = [
    'index.html',
    'about/approach.html', 'about/brand-story.html', 'about/medical-panel.html',
    'about/testimonials.html', 'about/history.html',
    'products/index.html', 'products/detoxification.html', 'products/rejuvenation.html',
    'products/anti-ageing.html', 'products/beauty.html',
    'products/platinum-plus-3.html', 'products/platinum-plus.html', 'products/nmn.html',
    'products/nmn-plus.html', 'products/therapy.html', 'products/phytogreen.html',
    'products/phytocell-serum.html', 'products/wonder-cream.html',
    'wellness-retreat.html', 'global-presence.html', 'cart.html', 'order-success.html',
]

TEXT_ATTRS = ('alt', 'aria-label', 'title', 'placeholder', 'data-video-title', 'data-gallery')
META_KEYS = ('description', 'og:title', 'og:description', 'og:image:alt',
             'twitter:title', 'twitter:description', 'twitter:image:alt')
URL_ATTRS = ('href', 'src', 'poster', 'data-src', 'data-src-mobile', 'data-src-medium', 'action')
CHUNK = re.compile(r'(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<svg\b.*?</svg>|<[^>]+>)', re.S)
LETTERS = re.compile(r'[A-Za-z]')
CJK_PUNCT = re.compile(r'[，。：；！？、（）《》「」“”‘’]')
CJK = re.compile(r'[⺀-鿿＀-￯　-〿“”‘’]')

ZH_FONTS = ('  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600'
            '&family=Noto+Serif+SC:wght@500;600&display=swap">\n')


def norm(s):
    return ' '.join(s.split())


def load_dict():
    return json.loads(DICT.read_text(encoding='utf-8')) if DICT.exists() else {}


def save_dict(d):
    DICT.parent.mkdir(exist_ok=True)
    DICT.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')


def strings_in(html):
    """Yield every translatable string of a page, in order."""
    for part in CHUNK.split(html):
        if not part:
            continue
        if part.startswith('<'):
            if part.startswith(('<!--', '<script', '<style', '<svg')):
                continue
            for _, val in attr_texts(part):
                yield val
        elif LETTERS.search(part):
            yield norm(part)


def attr_texts(tag):
    out = []
    for m in re.finditer(r'\s(%s)="([^"]*)"' % '|'.join(TEXT_ATTRS), tag):
        if LETTERS.search(m.group(2)):
            out.append((m.group(1), norm(m.group(2))))
    if tag.startswith('<meta'):
        key = re.search(r'\s(?:name|property)="([^"]+)"', tag)
        m = re.search(r'\scontent="([^"]*)"', tag)
        if key and key.group(1) in META_KEYS and m and LETTERS.search(m.group(1)):
            out.append(('content', norm(m.group(1))))
    return out


PUNCT = {'.': '。', ',': '，', ':': '：', '!': '！', '?': '？', ').': '）。', ')': '）'}


def translate_text(part, d, missing):
    core = norm(part)
    if core in PUNCT:  # a lone full stop or comma after bold text or a link
        return PUNCT[core]
    if not LETTERS.search(core):
        return part
    zh = d.get(core)
    if zh is None:
        missing.add(core)
        return part
    if zh == '=':
        return part
    lead = part[:len(part) - len(part.lstrip())]
    trail = part[len(part.rstrip()):]
    return lead + zh + trail


def tidy_spaces(parts):
    """Chinese typesetting: no space between two Chinese characters, but keep the space between
    Chinese and Latin text (e.g. 成为 ZÉLL-V 业务伙伴), which also gives the browser a place to wrap."""
    texts = [i for i, p in enumerate(parts) if p and not p.startswith('<') and p.strip()]
    for n, i in enumerate(texts):
        p = parts[i]
        lead = p[:len(p) - len(p.lstrip())]
        trail = p[len(p.rstrip()):]
        core = p.strip()
        prev_ch = parts[texts[n - 1]].rstrip()[-1:] if n else ''
        next_ch = parts[texts[n + 1]].lstrip()[:1] if n + 1 < len(texts) else ''
        def drop(a, b):  # no space between a and b?
            return bool(CJK_PUNCT.match(a or ' ') or CJK_PUNCT.match(b or ' ') or (CJK.match(a or ' ') and CJK.match(b or ' ')))
        if lead and '\n' not in lead and drop(prev_ch, core[:1]):
            lead = ''
        if trail and '\n' not in trail and drop(core[-1:], next_ch):
            trail = ''
        parts[i] = lead + core + trail
    return parts


def translate_tag(tag, d, missing):
    def attr(m):
        val = norm(m.group(2))
        zh = d.get(val)
        if not LETTERS.search(val):
            return m.group(0)
        if zh is None:
            missing.add(val)
            return m.group(0)
        return m.group(0) if zh == '=' else f' {m.group(1)}="{zh}"'
    tag = re.sub(r'\s(%s)="([^"]*)"' % '|'.join(TEXT_ATTRS), attr, tag)
    if tag.startswith('<meta'):
        key = re.search(r'\s(?:name|property)="([^"]+)"', tag)
        if key and key.group(1) in META_KEYS:
            tag = re.sub(r'\s(content)="([^"]*)"', attr, tag)
    return tag


def page_key(resolved):
    path = resolved.split('#')[0].split('?')[0]
    if path in ('', '.') or path.endswith('/'):
        path = (path.rstrip('/') + '/index.html').lstrip('/')
    return posixpath.normpath(path)


def fix_url(url, page_dir, pages=None):
    """Paths are one folder deeper in /zh/. Links to translated pages stay inside /zh/.
    build_regions.py uses this too, passing the pages that exist in /sg/ or /my/."""
    if not url or url.startswith(('#', 'http:', 'https:', 'mailto:', 'tel:', '//', 'data:', 'javascript:', '${')):
        return url
    target = posixpath.normpath(posixpath.join(page_dir, url.split('#')[0].split('?')[0]) or '.')
    if url.split('#')[0].split('?')[0].endswith('/') or url.split('#')[0] == '':
        target += '/'
    if page_key(target) in (PAGES if pages is None else pages):
        return url
    return '../' + url


def fix_urls(tag, page_dir, pages=None):
    tag = re.sub(r'(\s(?:%s)=")([^"]*)(")' % '|'.join(URL_ATTRS),
                 lambda m: m.group(1) + fix_url(m.group(2), page_dir, pages) + m.group(3), tag)
    tag = re.sub(r'(\s(?:srcset|imagesrcset)=")([^"]*)(")',
                 lambda m: m.group(1) + ', '.join(
                     ' '.join([fix_url(p.split()[0], page_dir, pages)] + p.split()[1:]) for p in m.group(2).split(',') if p.strip()
                 ) + m.group(3), tag)
    tag = re.sub(r'url\(([\'"]?)([^)\'"]+)\1\)', lambda m: f'url({m.group(1)}{fix_url(m.group(2), page_dir, pages)}{m.group(1)})', tag)
    return tag


def urls_for(page):
    path = '' if page == 'index.html' else page.replace('index.html', '')
    return SITE + path, SITE + 'zh/' + path


def in_region(page, code):
    path = '/' + page.replace('index.html', '')
    return path not in REGIONS[code]['exclude']


def hreflang_block(page, indent='  '):
    """Links to every version of a page: international English, Singapore, Malaysia and Chinese."""
    en, zh = urls_for(page)
    links = [('en', en)]
    links += [(r['lang'], f'{SITE}{code}/{en[len(SITE):]}') for code, r in REGIONS.items() if in_region(page, code)]
    if page in PAGES:
        links.append(('zh-Hans', zh))
    links.append(('x-default', en))
    return ''.join(f'{indent}<link rel="alternate" hreflang="{lang}" href="{url}">\n' for lang, url in links)


def set_hreflang(html, page):
    html = re.sub(r'[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n', '', html)
    m = re.search(r'[ \t]*<link rel="canonical"[^>]*>\n', html)
    if m:
        return html[:m.end()] + hreflang_block(page) + html[m.end():]
    m = re.search(r'</head>', html)
    return html[:m.start()] + hreflang_block(page) + html[m.start():]


def build_page(page, d, missing):
    src = (ROOT / page).read_text(encoding='utf-8')
    src = set_hreflang(src, page)
    (ROOT / page).write_text(src, encoding='utf-8', newline='')  # keeps the English hreflang links current
    page_dir = posixpath.dirname(page)
    out = []
    for part in CHUNK.split(src):
        if not part:
            continue
        if part.startswith('<!--'):
            out.append(part)
        elif part.startswith(('<script', '<style', '<svg')):
            out.append(fix_urls(part, page_dir))
        elif part.startswith('<'):
            out.append(fix_urls(translate_tag(part, d, missing), page_dir))
        else:
            out.append(translate_text(part, d, missing))
    html = ''.join(tidy_spaces(out))
    en, zh = urls_for(page)
    html = html.replace('<html lang="en">', '<html lang="zh-Hans">', 1)
    html = html.replace(f'<link rel="canonical" href="{en}">', f'<link rel="canonical" href="{zh}">', 1)
    html = html.replace(f'<meta property="og:url" content="{en}">', f'<meta property="og:url" content="{zh}">', 1)
    html = html.replace('<meta property="og:type"', '<meta property="og:locale" content="zh_CN">\n  <meta property="og:type"', 1)
    html = html.replace('<head>\n', f'<head>\n  <!-- Chinese page built by tools/build_zh.py from /{page}. Do not edit here: edit the English page\n'
                        '       or i18n/zh.json, then run the script again. -->\n', 1)
    m = re.search(r'[ \t]*<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>\n', html)
    if m:
        html = html[:m.end()] + ZH_FONTS + html[m.end():]
    dest = ROOT / 'zh' / page
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding='utf-8', newline='')


def sync_site_js():
    js = ROOT / 'assets' / 'js' / 'site.js'
    src = js.read_text(encoding='utf-8')
    paths = ['/' + p[:-len('index.html')] if p.endswith('index.html') else '/' + p for p in PAGES]
    body = '  const ZH_PAGES = [\n' + ''.join(f"    '{p}',\n" for p in paths) + '  ];\n'
    src = re.sub(r'(// ZH_PAGES:START\n).*?(\s*// ZH_PAGES:END)', lambda m: m.group(1) + body.rstrip('\n') + m.group(2), src, flags=re.S)
    js.write_text(src, encoding='utf-8', newline='')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    d = load_dict()
    if cmd == 'extract':
        out, pages = sys.argv[2], sys.argv[3:] or ALL_PAGES
        seen, todo = set(), []
        for page in pages:
            for s in strings_in((ROOT / page).read_text(encoding='utf-8')):
                if s not in d and s not in seen:
                    seen.add(s)
                    todo.append(s)
        Path(out).write_text(''.join(f'{i}\t{s}\n' for i, s in enumerate(todo, 1)), encoding='utf-8')
        print(f'{len(todo)} strings to translate -> {out}')
    elif cmd == 'merge':
        todo = dict(l.split('\t', 1) for l in Path(sys.argv[2]).read_text(encoding='utf-8').splitlines() if '\t' in l)
        added = 0
        for line in Path(sys.argv[3]).read_text(encoding='utf-8').splitlines():
            if '\t' not in line:
                continue
            n, zh = line.split('\t', 1)
            if n.strip() in todo and zh.strip():
                d[todo[n.strip()]] = zh.strip()
                added += 1
        save_dict(d)
        print(f'{added} translations added, {len(d)} in total')
    elif cmd == 'build':
        missing = set()
        for page in PAGES:
            build_page(page, d, missing)
        sync_site_js()
        print(f'{len(PAGES)} Chinese pages written to zh/')
        if missing:
            print(f'{len(missing)} strings still in English (run extract to list them)')
    else:
        print(__doc__)


if __name__ == '__main__':
    main()
