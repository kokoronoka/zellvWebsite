/* ZÉLL-V — Global Presence page: world map regions and the partner enquiry form (sends to Google Sheets). */
(function () {
  'use strict';

  /* ==========================================================
     EDIT HERE: WhatsApp number and the regions shown on the map
     An outlet can be plain text, or { name: '...', past: true } for a
     former outlet (shown in grey with a "Previous outlet" note).
     ========================================================== */
  const WHATSAPP = '6593822879';
  // Google Sheets web app that stores enquiries (same one as the Wellness Retreat form; must match the form's action)
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxvl7_KS66_wnYSkgeuCZp6zXyOxX6RkbTYaM2c7HltjgjyiC6AaXMgQvfSQGAjTt3W/exec';
  const REGIONS = {
    'north-america': { name: 'North America', countries: ['United States'], outlets: [] },
    europe: { name: 'Europe', countries: ['Germany', 'Switzerland'], outlets: [] },
    'middle-east': { name: 'Middle East', countries: ['Lebanon'], outlets: [] },
    'east-asia': { name: 'East Asia', countries: ['Hong Kong', 'China', 'Macau', 'Taiwan'], outlets: ['Hong Kong', 'Macau'] },
    asean: { name: 'ASEAN', countries: ['Singapore', 'Malaysia', 'Brunei', 'Vietnam', 'Indonesia'], outlets: [
      'ZÉLL-V Wellness Hub, Kuala Lumpur',
      'Singapore Shopping Centre, Singapore',
      'Ngee Ann City, Singapore',
      'ZÉLL-V Penang Wellness Centre',
      'ZÉLL-V Johor Bahru Wellness Centre',
      'Brunei',
      'Vietnam',
      { name: 'Marina Bay Sands, Singapore', past: true },
      { name: 'Pavilion Kuala Lumpur, Malaysia', past: true },
    ] },
    'southern-africa': { name: 'Southern Africa', countries: ['South Africa'], outlets: [] },
    oceania: { name: 'Oceania', countries: ['New Zealand'], outlets: [] },
  };
  // Chinese names for the regions, countries and outlets above (used on the /zh/ page)
  const ZH_NAMES = {
    'North America': '北美洲', Europe: '欧洲', 'Middle East': '中东', 'East Asia': '东亚', ASEAN: '东盟',
    'Southern Africa': '南部非洲', Oceania: '大洋洲',
    'United States': '美国', Germany: '德国', Switzerland: '瑞士', Lebanon: '黎巴嫩', 'Hong Kong': '香港',
    China: '中国', Macau: '澳门', Taiwan: '台湾', Singapore: '新加坡', Malaysia: '马来西亚', Brunei: '文莱',
    Vietnam: '越南', Indonesia: '印度尼西亚', 'South Africa': '南非', 'New Zealand': '新西兰',
    'ZÉLL-V Wellness Hub, Kuala Lumpur': 'ZÉLL-V Wellness Hub，吉隆坡',
    'Singapore Shopping Centre, Singapore': '新加坡购物中心（Singapore Shopping Centre），新加坡',
    'Ngee Ann City, Singapore': '义安城，新加坡',
    'ZÉLL-V Penang Wellness Centre': 'ZÉLL-V 槟城健康中心',
    'ZÉLL-V Johor Bahru Wellness Centre': 'ZÉLL-V 新山健康中心',
    'Marina Bay Sands, Singapore': '滨海湾金沙，新加坡',
    'Pavilion Kuala Lumpur, Malaysia': '吉隆坡柏威年（Pavilion），马来西亚',
  };
  /* ========================================================== */

  const I18N = (window.ZV && window.ZV.i18n) || { lang: 'en', t: (en) => en };
  const t = I18N.t;
  const L = (name) => (I18N.lang === 'zh' && ZH_NAMES[name]) || name;
  const ROOT = new URL('../../', document.currentScript.src).pathname;
  const svg = (name) => `<svg fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const flag = (country) => `${ROOT}assets/images/global/flags/${country.toLowerCase().replace(/\s+/g, '-')}.webp`;

  /* ---------- World map: pins and region chips open a region card ---------- */
  function initMap() {
    const shell = document.querySelector('[data-geo]');
    if (!shell) return;
    const card = shell.querySelector('[data-geo-card]');
    const pins = [...shell.querySelectorAll('.geo-pin')];
    const chips = [...shell.querySelectorAll('.geo-chips [data-region]')];
    let active = null;
    const close = () => {
      active = null;
      card.hidden = true;
      pins.forEach((p) => p.classList.remove('is-active'));
      chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
    };
    const open = (id) => {
      const r = REGIONS[id];
      if (!r) return;
      active = id;
      pins.forEach((p) => p.classList.toggle('is-active', p.dataset.region === id));
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.region === id)));
      const n = r.countries.length;
      card.innerHTML = `
        <button class="geo-close" type="button" aria-label="${t('Close', '关闭')}">${svg('x')}</button>
        <p class="geo-status"><span class="dot-live"></span>${t('Active outlets', '营业中的门市')}</p>
        <h3>${esc(L(r.name))}</h3>
        <p class="geo-sub">${t(`${n} market${n > 1 ? 's' : ''}`, `${n} 个市场`)}</p>
        <ul class="geo-countries">${r.countries.map((c) => `<li><img src="${flag(c)}" width="30" height="20" alt="">${esc(L(c))}</li>`).join('')}</ul>
        ${r.outlets.length ? `<p class="field-label">${t('Flagship outlets', '旗舰门市')}</p><ul class="geo-outlets">${r.outlets.map((o) => (typeof o === 'string'
          ? `<li>${svg('building')}${esc(L(o))}</li>`
          : `<li class="${o.past ? 'is-past' : ''}">${svg('building')}<span>${esc(L(o.name))}${o.past ? ` <small>${t('Previous outlet', '曾设门市')}</small>` : ''}</span></li>`)).join('')}</ul>` : ''}
        <a class="btn btn-primary" href="${waLink(t(`Hi ZÉLL-V, I'm interested in partnering with ZÉLL-V in ${r.name}.`, `您好 ZÉLL-V，我有兴趣在${L(r.name)}与 ZÉLL-V 合作。`))}" target="_blank" rel="noopener">${t('Enquire about this region', '咨询此地区')} ${svg('arrow')}</a>`;
      card.hidden = false;
      card.querySelector('.geo-close').addEventListener('click', close);
    };
    [...pins, ...chips].forEach((el) => el.addEventListener('click', () => (active === el.dataset.region ? close() : open(el.dataset.region))));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && active) close(); });
    open('asean');
  }

  /* ---------- Partner form → Google Sheets (WhatsApp as a fallback) ---------- */
  function initPartnerForm() {
    const form = document.getElementById('partner-form');
    if (!form) return;
    const status = form.querySelector('.form-status');
    const submit = form.querySelector('.form-submit');
    const RULES = {
      firstName: (v) => (v ? '' : t('Please enter your name.', '请输入您的姓名。')),
      email: (v) => (!v ? t('Please enter your email address.', '请输入您的电邮地址。') : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : t('Please enter a valid email address, e.g. name@example.com.', '请输入有效的电邮地址，例如 name@example.com。')),
      phone: (v) => (!v ? t('Please enter your telephone number.', '请输入您的电话号码。') : v.replace(/\D/g, '').length >= 7 ? '' : t('Please enter a valid number, including the country code.', '请输入有效的号码，包括国家代码。')),
    };
    const setError = (el, msg) => {
      const field = el.closest('.field');
      let err = field.querySelector('.field-error');
      if (!msg) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); err?.remove(); return true; }
      if (!err) { err = document.createElement('p'); err.className = 'field-error'; err.id = `${el.id}-error`; field.appendChild(err); }
      err.textContent = msg;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', err.id);
      return false;
    };
    const validate = (el) => setError(el, RULES[el.name](el.value.trim()));
    Object.keys(RULES).forEach((n) => {
      const el = form.elements[n];
      el.addEventListener('blur', () => { if (el.value.trim()) validate(el); });
      el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid')) validate(el); });
    });
    const showStatus = (html, ok) => {
      status.innerHTML = html;
      status.classList.toggle('form-status-ok', ok);
      status.hidden = false;
    };
    const setBusy = (busy) => {
      submit.disabled = busy;
      submit.setAttribute('aria-busy', String(busy));
      submit.querySelector('.btn-text').textContent = busy ? t('Sending…', '发送中…') : t('Send Enquiry', '发送咨询');
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.hidden = true;
      const bad = Object.keys(RULES).map((n) => form.elements[n]).filter((el) => !validate(el));
      if (bad.length) { bad[0].focus(); return; }
      const v = (n) => form.elements[n].value.trim();
      const name = v('firstName');
      if (v('website')) { form.reset(); showStatus(t(`Thanks, ${esc(name)}. We’ve received your enquiry.`, `谢谢您，${esc(name)}。我们已收到您的咨询。`), true); return; } // spam bot

      const lines = ['New partnership enquiry from the ZÉLL-V website:', `Name: ${name}`, `Email: ${v('email')}`, `Telephone: ${v('phone')}`];
      if (v('company')) lines.push(`Company: ${v('company')}`);
      if (v('message')) lines.push(`Message: ${v('message')}`);
      const fallback = `<a href="${waLink(lines.join('\n'))}" target="_blank" rel="noopener">${t('send your details on WhatsApp', '通过 WhatsApp 发送您的资料')}</a>`;

      setBusy(true);
      try {
        const body = new URLSearchParams({
          form: 'Business Associate',
          firstName: name,
          lastName: '',
          email: v('email'),
          phone: v('phone'),
          company: v('company'),
          interests: `Business Associate enquiry${v('company') ? ` · Company: ${v('company')}` : ''}`,
          message: v('message'),
          page: location.href,
          ajax: '1',
        });
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', body });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.result !== 'success') throw new Error(json.error || `HTTP ${res.status}`);
        form.reset();
        showStatus(t(`Thanks, ${esc(name)}. We’ve received your enquiry and our partnership team will be in touch within 1–2 working days.`, `谢谢您，${esc(name)}。我们已收到您的咨询，合作团队将在 1–2 个工作日内与您联系。`), true);
        window.gtag?.('event', 'generate_lead', { form_name: 'partner_enquiry' });
      } catch (err) {
        console.error('Partner form:', err);
        showStatus(t(`Sorry, your enquiry could not be sent. Please try again, or ${fallback}.`, `抱歉，您的咨询未能发送。请重试，或${fallback}。`), false);
      } finally {
        setBusy(false);
      }
    });
  }

  function init() {
    initMap();
    initPartnerForm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
