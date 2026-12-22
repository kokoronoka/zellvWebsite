"""Build the Singapore (/sg/) and Malaysia (/my/) sites from the English pages.

The pages at the root are the international site and the source for every page. This script copies
them into /sg/ and /my/ and changes only what is local:
  - contact details, WhatsApp, currency and shop settings (regions/regions.json)
  - the home page, which has its own layout per region (regions/sg-home.html, regions/my-home.html)
  - Malaysia takes enquiries only: prices, Add to Cart and checkout wording become "Enquire"
  - pages listed under "exclude" are left out, and cards or links to them are removed
  - "replace" swaps local text on one page, e.g. the Wellness Retreat price in Singapore dollars
Menus are in assets/js/site.js (NAV_SG, NAV_MY). Singapore prices are in assets/js/products.js ("sgd").

Usage (run from the project folder):
  python tools/build_regions.py build      (or python tools/build.py to rebuild /zh/ as well)

Home page files are the <main> of the page, with paths written as in /index.html, plus:
  {{section:NAME}}   the section of /index.html that starts with <!-- ===== NAME ===== -->
  {{icon:NAME}}      an icon from assets/images/icons.svg
  {{articles:N}}     the N newest article cards
  {{regno:ID}}       the product's registration number label ("regNo" in products.js)
"""
import json
import posixpath
import re
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_zh as zh  # noqa: E402  (shared helpers: page list, link fixing, hreflang)

ROOT, SITE, REGIONS = zh.ROOT, zh.SITE, zh.REGIONS
INTL_WHATSAPP = '6593822879'
INTL_PHONE = '+65 9382 2879'
INTL_EMAIL = 'enquiry@zell-v.com'
# These pages belong to the group, so their contact details stay the same on every site
GROUP_CONTACT_PAGES = {'global-presence.html', 'privacy-policy.html'}

SVG = ('<svg fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" '
       'aria-hidden="true"><use href="assets/images/icons.svg#i-%s"/></svg>')


def all_pages():
    pages = [p.name for p in ROOT.glob('*.html')]
    for folder in ('about', 'products', 'articles'):
        pages += [f'{folder}/{p.name}' for p in (ROOT / folder).glob('*.html')]
    return sorted(pages)


def catalogue():
    """{product id: {'sgd': has a Singapore price, 'enquiry': enquiry only, 'regno': {region: number}}} from products.js"""
    src = (ROOT / 'assets/js/products.js').read_text(encoding='utf-8')
    out = {}
    for block in re.split(r'\n  \{\n(?=    id: )', src)[1:]:
        out[re.search(r"id: '([^']+)'", block).group(1)] = {
            'sgd': bool(re.search(r'\bsgd: \d', block)), 'enquiry': 'enquiryOnly: true' in block,
            'regno': dict(re.findall(r"(\w+): '([^']+)'", (re.search(r'\bregNo: \{(.*?)\}', block) or [''] * 2)[1]))}
    return out


def swap(html, pairs):
    for old, new in pairs:
        html = html.replace(old, new)
    return html


def reg_label(item, code):
    return f'<p class="reg-no">{item["regno"][code]}</p>' if code in item['regno'] else ''


# ---------- Home pages ----------
def home_main(code, pages, shop_items):
    index = (ROOT / 'index.html').read_text(encoding='utf-8')
    text = (ROOT / 'regions' / f'{code}-home.html').read_text(encoding='utf-8')

    def section(m):
        found = re.search(r'    <!-- ===== %s ===== -->.*?(?=\n    <!-- ===== |\n  </main>)' % re.escape(m.group(1)), index, re.S)
        if not found:
            sys.exit(f'regions/{code}-home.html: no section "{m.group(1)}" in index.html')
        return found.group(0).strip()

    def articles(m):
        listing = (ROOT / 'articles/index.html').read_text(encoding='utf-8')
        cards = re.findall(r'<article class="article-card.*?</article>', listing, re.S)
        cards = [c for c in cards if link_targets(c, 'articles') <= pages]
        return '\n          '.join(cards[:int(m.group(1))]).replace('../', '').replace(' article-card-feature', '')

    text = re.sub(r'\{\{section:([^}]+)\}\}', section, text)
    text = re.sub(r'\{\{regno:([^}]+)\}\}', lambda m: reg_label(shop_items[m.group(1)], code), text)
    text = re.sub(r'\{\{articles:(\d+)\}\}', articles, text)
    return re.sub(r'\{\{icon:([^}]+)\}\}', lambda m: SVG % m.group(1), text)


def home_page(html, code, pages, shop_items):
    r = REGIONS[code]
    c, h = r['contact'], r['home']
    html = re.sub(r'<main id="main">.*?</main>', lambda m: '<main id="main">\n' + home_main(code, pages, shop_items) + '\n  </main>', html, flags=re.S)
    html = re.sub(r'<title>.*?</title>', f'<title>{h["title"]}</title>', html)
    for key, value in (('description', h['description']), ('og:title', h['title']), ('og:description', h['description']),
                       ('twitter:title', h['title']), ('twitter:description', h['description'])):
        html = re.sub(r'(<meta (?:name|property)="%s" content=")[^"]*"' % re.escape(key), lambda m: m.group(1) + value + '"', html)
    # Business details for Google
    data = {'@context': 'https://schema.org', '@type': 'Store' if r['shop'] else 'Organization',
            'name': f'ZÉLL-V {r["name"]}', 'url': f'{SITE}{code}/', 'logo': SITE + 'assets/images/brand/logo.png',
            'image': SITE + 'assets/images/home/og-alps.jpg', 'email': c['email'], 'telephone': c['phone'],
            'address': {'@type': 'PostalAddress', **r['postalAddress']},
            'sameAs': ['https://www.facebook.com/zellv', r['instagram'], 'https://www.youtube.com/user/zellvsheepplacenta']}
    if r.get('openingHours'):
        data['openingHours'] = r['openingHours']
    ld = json.dumps(data, ensure_ascii=False, indent=2).replace('\n', '\n  ')
    html = re.sub(r'(<script type="application/ld\+json">\n).*?(\n  </script>)', lambda m: m.group(1) + '  ' + ld + m.group(2), html, flags=re.S)
    if 'data-product-grid' in html:
        site_js = '  <script src="assets/js/site.js" defer></script>\n'
        html = html.replace(site_js, site_js + '  <script src="assets/js/products.js" defer></script>\n  <script src="assets/js/shop.js" defer></script>\n', 1)
    return html


# ---------- Local wording ----------
def local_contacts(html, r):
    c = r['contact']
    html = re.sub(r'(<a\b[^>]*href="https://wa\.me/)%s([^>]*>)(.*?</a>)' % INTL_WHATSAPP,
                  lambda m: m.group(1) + c['whatsapp'] + m.group(2) + m.group(3).replace(INTL_PHONE, c['whatsappText']), html, flags=re.S)
    return swap(html, [
        ('tel:+' + INTL_WHATSAPP, 'tel:' + re.sub(r'[^+\d]', '', c['phone'])),
        (INTL_PHONE, c['phone']),
        (INTL_EMAIL, c['email']),
        ('placeholder="+65 9123 4567"', f'placeholder="{r["exampleNumber"]}"'),
    ])


def enquire_box(html, r):
    """Product page without a local price: swap the price, options and Add to Cart for an Enquire button."""
    name = re.search(r'<h1 id="page-title">(.*?)</h1>', html).group(1)
    text = 'Hi%20Z%C3%89LL-V%2C%20I%20would%20like%20to%20enquire%20about%20' + name.replace('É', '%C3%89').replace(' ', '%20')
    button = (f'<div class="buy-row"><a class="btn btn-primary" href="https://wa.me/{r["contact"]["whatsapp"]}?text={text}" '
              f'target="_blank" rel="noopener">Enquire on WhatsApp {SVG.replace("assets/", "../assets/") % "message"}</a></div>\n            ')
    html = re.sub(r'\s*<p class="price-lg">.*?</p>', '\n          <p class="price-note">Enquire for price and availability</p>', html, count=1, flags=re.S)
    html, n = re.subn(r'(<div class="buy-box">\s*)<fieldset.*?(?=<ul class="trust-list">)', lambda m: m.group(1) + button, html, count=1, flags=re.S)
    if not n:
        html, n = re.subn(r'(<div class="buy-box">\s*).*?(?=<ul class="trust-list">)', lambda m: m.group(1) + button, html, count=1, flags=re.S)
    if not n:
        sys.exit(f'No buy box found for {name}')
    return re.sub(r'\s*<li>(?:(?!</li>).)*Secure checkout.*?</li>', '', html, flags=re.S)


def local_wording(html, page, code, shop_items):
    r = REGIONS[code]
    if page not in GROUP_CONTACT_PAGES:
        html = local_contacts(html, r)
    m = re.search(r'data-product-page="([^"]+)"', html)
    if m and not shop_items[m.group(1)]['enquiry'] and (not r['shop'] or not shop_items[m.group(1)]['sgd']):
        html = enquire_box(html, r)
    if m and reg_label(shop_items[m.group(1)], code):
        html, n = re.subn(r'(<ul class="trust-list">.*?</ul>\n)', lambda t: t.group(1) + '            ' + reg_label(shop_items[m.group(1)], code) + '\n', html, count=1, flags=re.S)
        if not n:
            sys.exit(f'{page}: no place for the registration number')
    if r['shop']:
        return swap(html, [
            ('USD · Free delivery', f'{r["currency"]} · Free delivery'),
            ('Prices in USD', f'Prices in {r["currency"]}'),
            ('US dollars (USD)', f'Singapore dollars ({r["currency"]})'),
            # Pack sizes sold in Singapore: single boxes only
            ('A 30-softgel Single Box for home, or the 10-softgel Travel Pack when you are away. Free delivery on every order.',
             'A 30-softgel Single Box, one month of daily use. Free delivery on every order in Singapore.'),
            (' Choose the single box for home, or the Travel Pack when you are on the move.', ''),
            ('<strong>Choose your pack</strong>', '<strong>Your pack</strong>'),
        ])
    html = re.sub(r' and shop (ZÉLL-V [a-z-]+ products) online', r' and discover \1', html)
    return swap(html, [
        ('Shop All Products', 'All Products'),
        ('Shop ZÉLL-V health supplements', 'Discover ZÉLL-V health supplements'),
        (' Prices in USD with secure PayPal checkout.', ' Contact our Kuala Lumpur team for prices and advice.'),
        ('<span class="stat-value" style="font-size:2rem">Secure</span><span class="stat-label">Checkout with PayPal or card. Prices in USD.</span>',
         '<span class="stat-value" style="font-size:2rem">Personal</span><span class="stat-label">Ask our Kuala Lumpur team for prices and advice</span>'),
        ('<p class="eyebrow">Shop by Category</p>', '<p class="eyebrow">Browse by Category</p>'),
        ('<p class="eyebrow">Shop</p>', '<p class="eyebrow">Products</p>'),
        ('Shop the Set', 'See the Set'),
        ('Shop Now', 'Discover More'),
        ('>Shop ', '>Explore '),
        (' Free delivery on every order.', ' Ask our team which pack suits you.'),
    ])


# ---------- Pages left out of a region ----------
def link_targets(html, page_dir):
    out = set()
    for url in re.findall(r'\shref="([^"]+)"', html):
        if not re.match(r'(#|[a-z]+:|//)', url) and re.search(r'(\.html|/)(#.*)?$', url):
            target = posixpath.normpath(posixpath.join(page_dir, url.split('#')[0]))
            out.add(zh.page_key(target + '/' if url.split('#')[0].endswith('/') else target))
    return out


def drop_excluded(html, page_dir, pages):
    def block(m):
        return '' if link_targets(m.group(0), page_dir) - pages else m.group(0)
    html = re.sub(r'[ \t]*<article class="article-card.*?</article>\n?', block, html, flags=re.S)
    html = re.sub(r'[ \t]*<a class="page-link .*?</a>\n?', block, html, flags=re.S)
    if html.count('class="page-link ') == 2:
        html = html.replace('page-links page-links-3', 'page-links')
    # a link inside a sentence keeps its words
    return re.sub(r'<a\b[^>]*>(.*?)</a>', lambda m: m.group(1) if link_targets(m.group(0), page_dir) - pages else m.group(0), html, flags=re.S)


# ---------- Build ----------
def build_page(page, code, pages, shop_items):
    r = REGIONS[code]
    page_dir = posixpath.dirname(page)
    html = (ROOT / page).read_text(encoding='utf-8')
    if page == 'index.html':
        html = home_page(html, code, pages, shop_items)
    else:
        html = re.sub(r'(<title>.*?\| ZÉLL-V)(</title>)', rf'\1 {r["name"]}\2', html)
    html = drop_excluded(html, page_dir, pages)
    if 'products/therapy.html' not in pages:  # questions about a product that isn't offered here
        html = re.sub(r'<details>(?:(?!</details>).)*ZÉLL-V Therapy(?:(?!</details>).)*</details>', '', html, flags=re.S)
    html = local_wording(html, page, code, shop_items)
    for item in r.get('replace', []):
        if item['page'] == page:
            if item['find'] not in html:
                sys.exit(f'regions.json: "{item["find"]}" not found in {page}. Update the "replace" entry.')
            html = html.replace(item['find'], item['with'])

    out = []
    for part in zh.CHUNK.split(html):
        if part.startswith('<') and not part.startswith('<!--') and 'ld+json' not in part[:40]:
            part = zh.fix_urls(part, page_dir, pages)
        out.append(part)
    html = ''.join(out)

    en = zh.urls_for(page)[0]
    local = f'{SITE}{code}/{en[len(SITE):]}'
    html = html.replace('<html lang="en">', f'<html lang="{r["lang"]}" data-region="{code}">', 1)
    html = html.replace(f'<link rel="canonical" href="{en}">', f'<link rel="canonical" href="{local}">', 1)
    html = html.replace(f'<meta property="og:url" content="{en}">', f'<meta property="og:url" content="{local}">', 1)
    html = html.replace('<meta property="og:type"', f'<meta property="og:locale" content="{r["locale"]}">\n  <meta property="og:type"', 1)
    html = html.replace('<head>\n', f'<head>\n  <!-- {r["name"]} page built by tools/build_regions.py from /{page}. Do not edit here: edit that page\n'
                        '       or the files in regions/, then run python tools/build.py. -->\n', 1)
    dest = ROOT / code / page
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding='utf-8', newline='')


def sync_site_js():
    js = ROOT / 'assets/js/site.js'
    src = js.read_text(encoding='utf-8')
    keep = ('name', 'nameZh', 'short', 'shop', 'contact', 'instagram', 'exclude')
    data = {code: {k: r[k] for k in keep} for code, r in REGIONS.items()}
    body = '  const REGIONS = ' + json.dumps(data, ensure_ascii=False, indent=2).replace('\n', '\n  ') + ';\n'
    src = re.sub(r'(// REGIONS:START\n).*?(  // REGIONS:END)', lambda m: m.group(1) + body + m.group(2), src, flags=re.S)
    js.write_text(src, encoding='utf-8', newline='')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1:] != ['build']:
        print(__doc__)
        return
    pages = all_pages()
    for page in pages:  # keep the hreflang links on the international pages current
        path = ROOT / page
        path.write_text(zh.set_hreflang(path.read_text(encoding='utf-8'), page), encoding='utf-8', newline='')
    shop_items = catalogue()
    for code, r in REGIONS.items():
        folder = ROOT / code
        if folder.exists():
            shutil.rmtree(folder)
        local = {p for p in pages if zh.in_region(p, code)}
        for page in sorted(local):
            build_page(page, code, local, shop_items)
        print(f'{len(local)} {r["name"]} pages written to {code}/')
    sync_site_js()


if __name__ == '__main__':
    main()
