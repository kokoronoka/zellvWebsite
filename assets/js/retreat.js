/* ZÉLL-V — Wellness Retreat page: programme pop-ups and enquiry form. (The facilities photo viewer is in site.js.) */
(function () {
  'use strict';

  /* ==========================================================
     EDIT HERE: Google Sheets connection
     Paste the Web app URL from Google Apps Script between the quotes
     (setup steps: integrations/google-sheets-retreat-form.gs).
     While it is empty, the form asks visitors to send their details on WhatsApp instead.
     ========================================================== */
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxvl7_KS66_wnYSkgeuCZp6zXyOxX6RkbTYaM2c7HltjgjyiC6AaXMgQvfSQGAjTt3W/exec';
  // The /sg/ and /my/ pages use their local contact details from regions/regions.json instead
  const CONTACT = (window.ZV && window.ZV.i18n && window.ZV.i18n.contact) || {};
  const WHATSAPP = CONTACT.whatsapp || '6593822879';
  const EMAIL = CONTACT.email || 'enquiry@zell-v.com';
  /* ========================================================== */

  const svg = (name) => `<svg fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const t = (window.ZV && window.ZV.i18n && window.ZV.i18n.t) || ((en) => en); // t('English', '中文')
  const lockScroll = (on) => document.body.classList.toggle('no-scroll', on);

  /* ---------- Programme pop-ups ---------- */
  function initPlans() {
    document.querySelectorAll('[data-plan-open]').forEach((btn) => {
      const dialog = document.getElementById(btn.dataset.planOpen);
      if (dialog) btn.addEventListener('click', () => { dialog.showModal(); lockScroll(true); });
    });
    // "Ask about this plan" on the focused-plan cards
    document.querySelectorAll('.plan-card [data-plan-enquire]').forEach((btn) => {
      btn.addEventListener('click', () => goToForm(btn.dataset.planEnquire));
    });
    document.querySelectorAll('.plan-modal').forEach((dialog) => {
      dialog.addEventListener('close', () => lockScroll(false));
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
      dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
      dialog.querySelector('[data-plan-enquire]')?.addEventListener('click', (e) => {
        const interest = e.currentTarget.dataset.planEnquire;
        dialog.close();
        goToForm(interest);
      });
    });
  }

  // Scrolls to the form and ticks the matching "I would like to know more about" box
  function goToForm(interest) {
    const form = document.getElementById('retreat-form');
    document.getElementById('enquire').scrollIntoView();
    if (!form || form.hidden) return;
    const box = [...form.querySelectorAll('input[name="interests"]')].find((i) => i.value === interest);
    if (box) {
      box.checked = true;
      const option = box.closest('.check-option');
      option.classList.remove('is-flash');
      void option.offsetWidth; // restart the highlight animation
      option.classList.add('is-flash');
    }
    setTimeout(() => form.elements.firstName.focus({ preventScroll: true }), 700);
  }

  /* ---------- Enquiry form → Google Sheets ---------- */
  function initForm() {
    const form = document.getElementById('retreat-form');
    if (!form) return;
    const status = form.querySelector('.form-status');
    const submit = form.querySelector('.form-submit');
    const success = form.parentElement.querySelector('.form-success');

    const RULES = {
      firstName: (v) => (v ? '' : t('Please enter your first name.', '请输入您的名字。')),
      lastName: (v) => (v ? '' : t('Please enter your last name.', '请输入您的姓氏。')),
      email: (v) => (!v ? t('Please enter your email address.', '请输入您的电邮地址。')
        : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : t('Please enter a valid email address, e.g. name@example.com.', '请输入有效的电邮地址，例如 name@example.com。')),
      phone: (v) => (!v ? t('Please enter your phone number.', '请输入您的电话号码。')
        : v.replace(/\D/g, '').length >= 7 ? '' : t('Please enter a valid phone number, including the country code.', '请输入有效的电话号码，包括国家代码。')),
      consent: (v, el) => (el.checked ? '' : t('Please tick this box so we can reply to you.', '请勾选此项，以便我们回复您。')),
    };

    const setError = (el, message) => {
      const field = el.closest('.field');
      let error = field.querySelector('.field-error');
      if (!message) {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        error?.remove();
        return true;
      }
      if (!error) {
        error = document.createElement('p');
        error.className = 'field-error';
        error.id = `${el.id}-error`;
        field.appendChild(error);
      }
      error.textContent = message;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', error.id);
      return false;
    };
    const validate = (el) => setError(el, RULES[el.name](el.value.trim(), el));

    Object.keys(RULES).forEach((name) => {
      const el = form.elements[name];
      el.addEventListener('blur', () => { if (el.type !== 'checkbox' && el.value.trim()) validate(el); });
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => { if (el.hasAttribute('aria-invalid')) validate(el); });
    });

    const values = () => ({
      firstName: form.elements.firstName.value.trim(),
      lastName: form.elements.lastName.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      interests: [...form.querySelectorAll('input[name="interests"]:checked')].map((i) => i.value).join(', '),
      message: form.elements.message.value.trim(),
    });

    // Pre-filled WhatsApp message, used when the form cannot be sent
    const whatsappLink = (v) => {
      const text = [
        t('Hi ZÉLL-V, I would like to enquire about the Wellness Retreat.', '您好 ZÉLL-V，我想咨询健康疗养营。'),
        `${t('Name', '姓名')}: ${v.firstName} ${v.lastName}`, `${t('Email', '电邮')}: ${v.email}`, `${t('Phone', '电话')}: ${v.phone}`,
        v.interests && `${t('Interested in', '感兴趣的计划')}: ${v.interests}`, v.message && `${t('Message', '留言')}: ${v.message}`,
      ].filter(Boolean).join('\n');
      return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    };

    const showStatus = (html) => { status.innerHTML = html; status.hidden = false; };
    const setBusy = (busy) => {
      submit.disabled = busy;
      submit.setAttribute('aria-busy', String(busy));
      submit.querySelector('.btn-text').textContent = busy ? t('Sending…', '发送中…') : t('Send Enquiry', '发送咨询');
    };
    const showSuccess = () => {
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.focus();
      window.gtag?.('event', 'generate_lead', { form_name: 'wellness_retreat' });
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.hidden = true;
      const invalid = Object.keys(RULES).map((n) => form.elements[n]).filter((el) => !validate(el));
      if (invalid.length) { invalid[0].focus(); return; }
      if (form.elements.website.value) { showSuccess(); return; } // spam bot filled the hidden field

      const v = values();
      const fallback = t(
        `<a href="${whatsappLink(v)}" target="_blank" rel="noopener">send your details on WhatsApp</a> or email <a href="mailto:${EMAIL}">${EMAIL}</a>`,
        `<a href="${whatsappLink(v)}" target="_blank" rel="noopener">通过 WhatsApp 发送您的资料</a>，或发送电邮至 <a href="mailto:${EMAIL}">${EMAIL}</a>`);
      if (!FORM_ENDPOINT) {
        showStatus(t(`Online enquiries are not switched on yet. Please ${fallback}.`, `在线咨询尚未开放。请${fallback}。`));
        return;
      }

      setBusy(true);
      try {
        const body = new URLSearchParams({ form: 'Wellness Retreat', ...v, page: location.href, ajax: '1' });
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', body });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.result !== 'success') throw new Error(json.error || `HTTP ${res.status}`);
        showSuccess();
      } catch (err) {
        console.error('Retreat form:', err);
        showStatus(t(`Sorry, your enquiry could not be sent. Please try again, or ${fallback}.`, `抱歉，您的咨询未能发送。请重试，或${fallback}。`));
      } finally {
        setBusy(false);
      }
    });
  }

  function init() {
    initPlans();
    initForm();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
