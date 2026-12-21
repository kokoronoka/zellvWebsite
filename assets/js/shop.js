/* ZÉLL-V shop: product listings, add to cart, mini cart, cart page and PayPal checkout.
   Products and prices live in assets/js/products.js. The cart is saved in the visitor's
   browser (localStorage "zv-cart"), so it survives page changes and return visits. */
(function () {
  'use strict';
  const SHOP = window.ZV_SHOP;
  if (!SHOP) return;

  const SITE_ROOT = new URL('../../', document.currentScript.src).pathname;
  // Language helpers from site.js: t('English', '中文'); u() keeps Chinese pages linking inside /zh/
  const I18N = (window.ZV && window.ZV.i18n) || { lang: 'en', t: (en) => en };
  const t = I18N.t;
  const ZH = I18N.lang === 'zh';
  const REGION = I18N.region || '';
  const WHATSAPP = (I18N.contact && I18N.contact.whatsapp) || '6593822879';

  // Regional shops (settings: ZV_SHOP.regions in products.js). A region either sells in its own
  // currency, using the price stored under its priceKey, or takes enquiries only.
  // Products without a price for the region are shown as "Enquire".
  const REGIONAL = (SHOP.regions || {})[REGION];
  if (REGIONAL) Object.assign(SHOP, REGIONAL);
  const forRegion = (item) => {
    if (!REGIONAL) return item;
    const p = { ...item, ...item.regional };
    if (p.enquiryOnly) return p;
    const options = REGIONAL.enquiryOnly ? [] : p.options.filter((o) => o[REGIONAL.priceKey]).map((o) => ({ ...o, price: o[REGIONAL.priceKey] }));
    return options.length ? { ...p, options } : { ...p, options, enquiryOnly: true, enquiryNote: 'Enquire for price' };
  };
  const PRODUCTS = (window.ZV_PRODUCTS || []).filter((p) => !(p.hiddenIn || []).includes(REGION)).map(forRegion);
  const u = I18N.url || ((path) => SITE_ROOT + String(path).replace(/^\//, ''));
  // Product text in the page's language: products.js keeps Chinese under p.zh
  const tx = (p, field) => (ZH && p.zh && p.zh[field]) || p[field];
  const optLabel = (p, o) => (ZH && p.zh && p.zh.options && p.zh.options[o.id]) || o.label;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => `${SHOP.currencySymbol}${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const moneyShort = (n) => `${SHOP.currencySymbol}${Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const round2 = (n) => Math.round(n * 100) / 100;
  const ICON = (name) => `<svg fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  const product = (id) => PRODUCTS.find((p) => p.id === id);
  const option = (p, optId) => p && p.options.find((o) => o.id === optId);
  const fromPrice = (p) => Math.min(...p.options.map((o) => o.price));
  const catLabel = (c) => (ZH && c.zh) || c.label;
  const categoryLabel = (id) => catLabel(SHOP.categories.find((c) => c.id === id) || { label: '' });

  /* ---------- Cart storage ---------- */
  const KEY = REGION ? `zv-cart-${REGION}` : 'zv-cart'; // same key as CART_KEY in site.js
  function readCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      // drop anything that no longer exists in the catalogue (e.g. a removed product)
      return raw.filter((l) => option(product(l.id), l.option) && l.qty > 0);
    } catch (e) { return []; }
  }
  function writeCart(lines) {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) { /* storage blocked */ }
    window.ZV?.updateCartCount?.();
    document.dispatchEvent(new CustomEvent('zv:cart-change'));
  }
  function addToCart(id, optId, qty) {
    const lines = readCart();
    const line = lines.find((l) => l.id === id && l.option === optId);
    if (line) line.qty = Math.min(99, line.qty + qty);
    else lines.push({ id, option: optId, qty });
    writeCart(lines);
  }
  function setQty(id, optId, qty) {
    let lines = readCart();
    if (qty <= 0) lines = lines.filter((l) => !(l.id === id && l.option === optId));
    else lines.forEach((l) => { if (l.id === id && l.option === optId) l.qty = Math.min(99, qty); });
    writeCart(lines);
  }
  function detailed(lines) {
    return lines.map((l) => {
      const p = product(l.id), o = option(p, l.option);
      return { ...l, product: p, opt: o, unit: o.price, total: round2(o.price * l.qty) };
    });
  }
  function totals(lines) {
    const subtotal = round2(detailed(lines).reduce((s, l) => s + l.total, 0));
    const free = SHOP.shipping.freeDelivery || (SHOP.shipping.freeOver != null && subtotal >= SHOP.shipping.freeOver);
    const shipping = subtotal === 0 || free ? 0 : round2(SHOP.shipping.flatFee || 0);
    return { subtotal, shipping, free, total: round2(subtotal + shipping), count: lines.reduce((s, l) => s + l.qty, 0) };
  }

  // Small registration number label, on the region's own site only (products.js: regNo)
  const regNo = (p) => (p.regNo && p.regNo[REGION] ? `<p class="reg-no">${esc(p.regNo[REGION])}</p>` : '');

  /* ---------- Product cards / listings ---------- */
  function card(p) {
    const multi = p.options.length > 1;
    const action = p.enquiryOnly
      ? `<a class="btn btn-outline btn-sm" href="${u(p.url)}">${t('Enquire', '咨询')}</a>`
      : multi
        ? `<a class="btn btn-outline btn-sm" href="${u(p.url)}">${t('Choose Option', '选择规格')}</a>`
        : `<button class="btn btn-primary btn-sm" type="button" data-quick-add="${esc(p.id)}">${t('Add to Cart', '加入购物车')}</button>`;
    const price = p.enquiryOnly
      ? `<span class="price price-note">${esc(tx(p, 'enquiryNote') || t('By consultation', '需预约咨询'))}</span>`
      : `<span class="price">${multi ? `<small class="from">${t('From', '起')}</small>` : ''}${moneyShort(fromPrice(p))} <small>${SHOP.currency}</small></span>`;
    return `<article class="product-card shop-card" data-category="${esc(p.category)}">
      <a class="product-card-media${p.photo ? ' is-photo' : ''}" href="${u(p.url)}" tabindex="-1" aria-hidden="true">
        ${p.badge ? `<span class="card-badge">${esc(tx(p, 'badge'))}</span>` : ''}
        <img src="${u(p.image)}" alt="" loading="lazy" width="600" height="600">
      </a>
      <div class="product-card-body">
        <p class="eyebrow">${esc(categoryLabel(p.category))}</p>
        <h3><a href="${u(p.url)}">${esc(p.shortName)}</a></h3>
        <p class="tagline">${esc(tx(p, 'tagline'))}</p>
        <p>${esc(tx(p, 'summary'))}</p>
        ${regNo(p)}
        <div class="product-card-foot">${price}${action}</div>
      </div>
    </article>`;
  }

  function initGrids() {
    document.querySelectorAll('[data-product-grid]').forEach((grid) => {
      const cat = grid.dataset.productGrid;
      const exclude = (grid.dataset.exclude || '').split(' ');
      // data-only="id id id" shows just those products, in that order
      const only = (grid.dataset.only || '').split(' ').filter(Boolean);
      const list = only.length
        ? only.map(product).filter(Boolean)
        : PRODUCTS.filter((p) => (cat === 'all' || p.category === cat) && !exclude.includes(p.id));
      grid.innerHTML = list.map(card).join('') || `<p>${t('No products in this category yet.', '此类别暂无产品。')}</p>`;
    });

    // Category filter chips (All Products page)
    document.querySelectorAll('[data-shop-filter]').forEach((bar) => {
      const grid = document.getElementById(bar.dataset.shopFilter);
      const cats = [{ id: 'all', label: 'All Products', zh: '全部产品' }, ...SHOP.categories];
      bar.innerHTML = cats.map((c) => {
        const n = c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length;
        return `<button class="filter-btn" type="button" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${esc(catLabel(c))}<span class="count">${n}</span></button>`;
      }).join('');
      bar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        bar.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        grid.querySelectorAll('.shop-card').forEach((c) => {
          const show = btn.dataset.cat === 'all' || c.dataset.category === btn.dataset.cat;
          c.hidden = !show;
          c.classList.toggle('is-entering', show);
        });
      });
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-add]');
      if (!btn) return;
      const p = product(btn.dataset.quickAdd);
      addToCart(p.id, p.options[0].id, 1);
      openDrawer();
    });
  }

  /* ---------- Category pages: each product shown in full ---------- */
  // <div data-product-showcase="rejuvenation"> lists every product in that category as a full-width
  // section: large photo, full description, highlights, options, quantity and Add to Cart.
  function showcase(p, i) {
    const multi = p.options.length > 1;
    const highlights = (tx(p, 'highlights') || []).map((h) => `<li>${esc(h)}</li>`).join('');
    const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t(`Hi ZÉLL-V, I would like to enquire about ${p.shortName}`, `您好 ZÉLL-V，我想咨询 ${p.shortName}`))}`;
    const buy = p.enquiryOnly
      ? `<p class="price-note showcase-note">${esc(tx(p, 'enquiryNote') || t('Available by consultation', '需预约咨询'))}</p>
         <div class="buy-row">
           <a class="btn btn-primary" href="${wa}" target="_blank" rel="noopener">${t('Enquire on WhatsApp', '通过 WhatsApp 咨询')} ${ICON('message')}</a>
         </div>`
      : `<p class="price-lg"><span data-price>${money(p.options[0].price)}</span> <small>${SHOP.currency}${SHOP.shipping.freeDelivery ? t(' · Free delivery', ' · 免运费') : ''}</small></p>
         ${multi ? '<fieldset class="options" data-options></fieldset>' : ''}
         <div>
           <span class="field-label" id="qty-label-${esc(p.id)}">${t('Quantity', '数量')}</span>
           <div class="buy-row">
             <div class="qty" role="group" aria-labelledby="qty-label-${esc(p.id)}">
               <button type="button" data-qty-step="-1" aria-label="${t('Decrease quantity', '减少数量')}">−</button>
               <input type="number" value="1" min="1" max="99" inputmode="numeric" data-qty aria-label="${t('Quantity', '数量')}">
               <button type="button" data-qty-step="1" aria-label="${t('Increase quantity', '增加数量')}">+</button>
             </div>
             <button class="btn btn-primary" type="button" data-add-to-cart>${t('Add to Cart', '加入购物车')} ${ICON('bag')}</button>
           </div>
         </div>`;
    return `<article class="showcase-item reveal" id="${esc(p.id)}" data-showcase="${esc(p.id)}" aria-labelledby="sc-${esc(p.id)}">
      <div class="showcase-media${p.photo ? ' is-photo' : ''}">
        ${p.badge ? `<span class="card-badge">${esc(tx(p, 'badge'))}</span>` : ''}
        <a href="${u(p.url)}" tabindex="-1" aria-hidden="true"><img src="${u(p.image)}" alt="${esc(p.name)}" loading="${i === 0 ? 'eager' : 'lazy'}" width="900" height="900" data-product-image></a>
      </div>
      <div class="showcase-body product-buy">
        <p class="eyebrow">${esc(categoryLabel(p.category))}</p>
        <h3 id="sc-${esc(p.id)}"><a href="${u(p.url)}">${esc(p.shortName)}</a></h3>
        <p class="tagline">${esc(tx(p, 'tagline'))}</p>
        <p class="showcase-desc">${esc(tx(p, 'description') || tx(p, 'summary'))}</p>
        ${highlights ? `<ul class="check-list">${highlights}</ul>` : ''}
        <div class="buy-box">
          ${buy}
          <a class="link-arrow" href="${u(p.url)}">${t('Full product details', '查看产品详情')} ${ICON('arrow')}</a>
          ${regNo(p)}
        </div>
      </div>
    </article>`;
  }

  function initShowcases() {
    document.querySelectorAll('[data-product-showcase]').forEach((wrap) => {
      const list = PRODUCTS.filter((p) => p.category === wrap.dataset.productShowcase);
      wrap.innerHTML = list.map(showcase).join('') || `<p>${t('No products in this category yet.', '此类别暂无产品。')}</p>`;
      wrap.querySelectorAll('[data-showcase]').forEach((item) => {
        const p = product(item.dataset.showcase);
        if (!p.enquiryOnly) bindBuy(item, p, item.querySelector('[data-product-image]'));
      });
      window.ZV?.observeReveal?.(wrap);
    });
  }

  /* ---------- Buy box: options, price, quantity, Add to Cart ---------- */
  // Used by product pages and category pages. `root` contains [data-price], [data-options],
  // [data-qty], [data-qty-step] and [data-add-to-cart]; imgEl swaps to the chosen option's photo.
  function bindBuy(root, p, imgEl) {
    const priceEl = root.querySelector('[data-price]');
    const optWrap = root.querySelector('[data-options]');
    const qtyInput = root.querySelector('[data-qty]');
    let current = p.options[0];

    if (optWrap) {
      if (p.options.length > 1) {
        optWrap.innerHTML = `<legend class="field-label">${t('Choose option', '选择规格')}</legend>` + p.options.map((o, i) => `
          <label class="option-card">
            <input type="radio" name="option-${esc(p.id)}" value="${esc(o.id)}" ${i === 0 ? 'checked' : ''}>
            <span class="option-body"><span class="option-label">${esc(optLabel(p, o))}</span><span class="option-price">${money(o.price)}</span></span>
          </label>`).join('');
        optWrap.addEventListener('change', (e) => {
          current = option(p, e.target.value);
          render();
          if (imgEl) { imgEl.src = u(current.image || p.image); imgEl.alt = `${p.name} – ${optLabel(p, current)}`; }
        });
      } else optWrap.remove();
    }
    const render = () => { if (priceEl) priceEl.textContent = money(current.price); };
    render();

    root.querySelectorAll('[data-qty-step]').forEach((btn) => btn.addEventListener('click', () => {
      const v = Math.max(1, Math.min(99, (parseInt(qtyInput.value, 10) || 1) + Number(btn.dataset.qtyStep)));
      qtyInput.value = v;
    }));
    qtyInput?.addEventListener('change', () => { qtyInput.value = Math.max(1, Math.min(99, parseInt(qtyInput.value, 10) || 1)); });

    root.querySelector('[data-add-to-cart]')?.addEventListener('click', () => {
      addToCart(p.id, current.id, parseInt(qtyInput?.value, 10) || 1);
      openDrawer();
    });
  }

  /* ---------- Product page ---------- */
  function initProductPage() {
    const root = document.querySelector('[data-product-page]');
    if (!root) return;
    const p = product(root.dataset.productPage);
    if (!p || p.enquiryOnly) return;
    bindBuy(root, p, document.querySelector('[data-product-image]'));
  }

  /* ---------- Mini cart drawer ---------- */
  let drawer;
  function buildDrawer() {
    drawer = document.createElement('dialog');
    drawer.className = 'cart-drawer';
    drawer.setAttribute('aria-labelledby', 'drawer-title');
    drawer.innerHTML = `
      <div class="drawer-head"><h2 id="drawer-title">${t('Your Cart', '购物车')}</h2>
        <button class="icon-btn" type="button" data-close-drawer aria-label="${t('Close cart', '关闭购物车')}">${ICON('x')}</button></div>
      <div class="drawer-body" data-drawer-lines></div>
      <div class="drawer-foot" data-drawer-foot></div>`;
    document.body.appendChild(drawer);
    drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('[data-close-drawer]')) closeDrawer(); });
    drawer.addEventListener('close', () => window.ZV?.lenis?.start());
    bindLineControls(drawer);
    document.addEventListener('zv:cart-change', renderDrawer);
  }
  function lineHTML(l, compact) {
    return `<li class="cart-line" data-line="${esc(l.id)}" data-option="${esc(l.option)}">
      <a class="cart-thumb" href="${u(l.product.url)}"><img src="${u(l.opt.image || l.product.image)}" alt="" width="96" height="96"></a>
      <div class="cart-info">
        <a class="cart-name" href="${u(l.product.url)}">${esc(l.product.shortName)}</a>
        ${l.product.options.length > 1 ? `<span class="cart-option">${esc(optLabel(l.product, l.opt))}</span>` : ''}
        <span class="cart-unit">${money(l.unit)}${compact ? '' : t(' each', ' / 件')}</span>
        <div class="qty qty-sm" role="group" aria-label="${t(`Quantity for ${esc(l.product.shortName)}`, `${esc(l.product.shortName)} 的数量`)}">
          <button type="button" data-line-step="-1" aria-label="${t('Decrease quantity', '减少数量')}">−</button>
          <span aria-live="polite">${l.qty}</span>
          <button type="button" data-line-step="1" aria-label="${t('Increase quantity', '增加数量')}">+</button>
        </div>
      </div>
      <div class="cart-line-end">
        <span class="cart-line-total">${money(l.total)}</span>
        <button class="cart-remove" type="button" data-line-remove aria-label="${t(`Remove ${esc(l.product.shortName)}`, `移除 ${esc(l.product.shortName)}`)}">${t('Remove', '移除')}</button>
      </div>
    </li>`;
  }
  function bindLineControls(scope) {
    scope.addEventListener('click', (e) => {
      const line = e.target.closest('[data-line]');
      if (!line) return;
      const { line: id, option: opt } = line.dataset;
      const cur = readCart().find((l) => l.id === id && l.option === opt);
      if (!cur) return;
      if (e.target.closest('[data-line-step]')) setQty(id, opt, cur.qty + Number(e.target.closest('[data-line-step]').dataset.lineStep));
      if (e.target.closest('[data-line-remove]')) setQty(id, opt, 0);
    });
  }
  function renderDrawer() {
    if (!drawer) return;
    const lines = readCart(), tot = totals(lines);
    drawer.querySelector('[data-drawer-lines]').innerHTML = lines.length
      ? `<ul class="cart-lines">${detailed(lines).map((l) => lineHTML(l, true)).join('')}</ul>`
      : `<div class="cart-empty"><p>${t('Your cart is empty.', '您的购物车是空的。')}</p><a class="link-arrow" href="${u('/products/')}">${t('Browse Products', '浏览产品')}</a></div>`;
    drawer.querySelector('[data-drawer-foot]').innerHTML = lines.length ? `
      <div class="summary-row"><span>${t(`Subtotal (${tot.count} ${tot.count === 1 ? 'item' : 'items'})`, `小计（${tot.count} 件）`)}</span><strong>${money(tot.subtotal)}</strong></div>
      <p class="drawer-note">${t(`Prices in ${SHOP.currency}. ${tot.free ? 'Free delivery. Payment' : 'Shipping and payment'} on the next step.`, `价格以${SHOP.currency === 'USD' ? '美元' : SHOP.currency}计。${tot.free ? '免运费，下一步付款。' : '下一步确认运费并付款。'}`)}</p>
      <a class="btn btn-primary" href="${u('/cart.html')}">${t('View Cart &amp; Checkout', '查看购物车并结账')}</a>
      <button class="btn btn-outline" type="button" data-close-drawer>${t('Continue Shopping', '继续购物')}</button>` : '';
  }
  function openDrawer() {
    if (!drawer) buildDrawer();
    renderDrawer();
    window.ZV?.lenis?.stop();
    if (!drawer.open) drawer.showModal();
  }
  function closeDrawer() { drawer?.close(); }

  /* ---------- Cart page + PayPal ---------- */
  function initCartPage() {
    const page = document.querySelector('[data-cart-page]');
    if (!page) return;
    const linesEl = page.querySelector('[data-cart-lines]');
    const summaryEl = page.querySelector('[data-cart-summary]');
    const checkoutEl = page.querySelector('[data-checkout]');
    bindLineControls(linesEl);

    const render = () => {
      const lines = readCart(), tot = totals(lines);
      page.classList.toggle('is-empty', !lines.length);
      linesEl.innerHTML = lines.length
        ? `<ul class="cart-lines">${detailed(lines).map((l) => lineHTML(l, false)).join('')}</ul>`
        : `<div class="cart-empty cart-empty-lg">${ICON('bag')}<h2>${t('Your cart is empty', '您的购物车是空的')}</h2><p>${t('Discover ZÉLL-V cellular therapy products.', '探索 ZÉLL-V 细胞疗法产品。')}</p><a class="btn btn-primary" href="${u('/products/')}">${t('Shop Products', '选购产品')}</a></div>`;
      const shippingText = tot.shipping ? money(tot.shipping) : (tot.free || SHOP.shipping.flatFee ? t('Free', '免运费') : t('To be confirmed', '待确认'));
      summaryEl.innerHTML = `
        <div class="summary-row"><span>${t('Subtotal', '小计')}</span><span>${money(tot.subtotal)}</span></div>
        <div class="summary-row"><span>${t('Shipping', '运费')}</span><span>${shippingText}</span></div>
        <div class="summary-row summary-total"><span>${t('Total', '总计')}</span><strong>${money(tot.total)} <small>${SHOP.currency}</small></strong></div>
        ${SHOP.shipping.note && !tot.free ? `<p class="drawer-note">${esc(t(SHOP.shipping.note, SHOP.shipping.noteZh))}</p>` : ''}`;
      checkoutEl.hidden = !lines.length;
    };
    render();
    document.addEventListener('zv:cart-change', render);
    if (readCart().length) loadPayPal(checkoutEl);
    document.addEventListener('zv:cart-change', () => { if (readCart().length) loadPayPal(checkoutEl); });
  }

  let paypalLoading = false;
  function loadPayPal(container) {
    if (paypalLoading) return;
    paypalLoading = true;
    const target = container.querySelector('#paypal-buttons');
    const status = container.querySelector('[data-checkout-status]');
    const s = document.createElement('script');
    s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(SHOP.paypalClientId)}&currency=${SHOP.currency}&intent=capture&components=buttons`;
    s.onload = () => renderPayPal(target, status);
    s.onerror = () => { status.textContent = t('PayPal could not be loaded. Please check your connection or contact us to order.', '无法加载 PayPal。请检查网络连接，或联系我们下单。'); };
    document.head.appendChild(s);
  }
  function renderPayPal(target, status) {
    if (!window.paypal) return;
    window.paypal.Buttons({
      style: { layout: 'vertical', color: 'black', shape: 'rect', label: 'checkout', height: 48 },
      createOrder: (data, actions) => {
        const lines = detailed(readCart()), tot = totals(readCart());
        if (!lines.length) throw new Error('Cart is empty');
        const amt = (v) => ({ currency_code: SHOP.currency, value: v.toFixed(2) });
        return actions.order.create({
          intent: 'CAPTURE',
          purchase_units: [{
            description: 'ZÉLL-V online order',
            amount: { ...amt(tot.total), breakdown: { item_total: amt(tot.subtotal), shipping: amt(tot.shipping) } },
            items: lines.map((l) => ({
              name: `${l.product.shortName}${l.product.options.length > 1 ? ` – ${l.opt.label}` : ''}`.slice(0, 127),
              sku: `${l.id}:${l.option}`,
              unit_amount: amt(l.unit),
              quantity: String(l.qty),
              category: 'PHYSICAL_GOODS',
            })),
          }],
          application_context: { brand_name: 'ZÉLL-V', shipping_preference: 'GET_FROM_FILE', user_action: 'PAY_NOW' },
        });
      },
      onApprove: (data, actions) => actions.order.capture().then((order) => {
        const tot = totals(readCart());
        try {
          sessionStorage.setItem('zv-last-order', JSON.stringify({
            id: order.id, total: tot.total, currency: SHOP.currency,
            name: order.payer?.name?.given_name || '', email: order.payer?.email_address || '',
          }));
        } catch (e) { /* ignore */ }
        writeCart([]);
        location.href = u('/order-success.html');
      }),
      onError: () => { status.textContent = t('Something went wrong with PayPal. Your cart is saved, so please try again or contact us.', 'PayPal 出现问题。您的购物车已保存，请重试或联系我们。'); },
      onCancel: () => { status.textContent = t('Payment cancelled. Your cart is still saved.', '付款已取消。您的购物车仍已保存。'); },
    }).render(target).catch(() => { status.textContent = t('PayPal could not be displayed. Please contact us to complete your order.', '无法显示 PayPal。请联系我们完成订单。'); });
  }

  /* ---------- Order success page ---------- */
  function initSuccess() {
    const el = document.querySelector('[data-order-success]');
    if (!el) return;
    let order = null;
    try { order = JSON.parse(sessionStorage.getItem('zv-last-order') || 'null'); } catch (e) { /* ignore */ }
    if (order) {
      el.querySelector('[data-order-name]').textContent = order.name ? `, ${order.name}` : '';
      el.querySelector('[data-order-id]').textContent = order.id;
      el.querySelector('[data-order-total]').textContent = `${money(order.total)} ${order.currency}`;
      el.querySelector('[data-order-details]').hidden = false;
    }
  }

  window.ZV = Object.assign(window.ZV || {}, { cart: { read: readCart, add: addToCart, open: openDrawer } });

  function init() {
    initGrids();
    initShowcases();
    initProductPage();
    initCartPage();
    initSuccess();
    document.querySelectorAll('[data-open-cart]').forEach((b) => b.addEventListener('click', openDrawer));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
