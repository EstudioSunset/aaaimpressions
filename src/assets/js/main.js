// ============================================================
// HEADER - scroll glass effect
// ============================================================
const header = document.querySelector('header[data-header]');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }, { passive: true });
}

// ============================================================
// MOBILE MENU
// ============================================================
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const iconOpen = document.getElementById('iconOpen');
const iconClose = document.getElementById('iconClose');

if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('hidden') === false;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? menuBtn.dataset.labelClose : menuBtn.dataset.labelOpen);
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  });

  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (iconOpen) iconOpen.classList.remove('hidden');
    if (iconClose) iconClose.classList.add('hidden');
  }));
}

// ============================================================
// NAV DROPDOWNS (native <details>): one open at a time, close on Escape or outside click
// ============================================================
const navMenus = [...document.querySelectorAll('[data-nav-menu]')];
navMenus.forEach(m => m.addEventListener('toggle', () => {
  if (m.open) navMenus.forEach(o => { if (o !== m) o.open = false; });
}));
document.addEventListener('click', e => navMenus.forEach(m => { if (!m.contains(e.target)) m.open = false; }));
document.addEventListener('focusin', e => navMenus.forEach(m => { if (!m.contains(e.target)) m.open = false; }));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  navMenus.forEach(m => { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
  if (mobileMenu && !mobileMenu.classList.contains('hidden')) { menuBtn.click(); menuBtn.focus(); }
});

// ============================================================
// SCROLL REVEAL
// ============================================================
const ro = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

// ============================================================
// MARKETING EVENT TRACKING
// ============================================================
function trackMarketingEvent(eventName, payload = {}) {
  const data = {
    ...payload,
    source_page: window.location.pathname,
    page_language: document.documentElement.lang || 'es'
  };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...data });

  if (typeof gtag === 'function') {
    gtag('event', eventName, data);
  }
}

// ============================================================
// GA4/GTM -> WhatsApp, phone, and email click events
// ============================================================
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  const linkText = (link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 120);

  if (href.includes('wa.me') || href.includes('api.whatsapp.com')) {
    trackMarketingEvent('whatsapp_click', {
      contact_method: 'whatsapp',
      link_url: href,
      link_text: linkText
    });
  } else if (href.startsWith('tel:')) {
    trackMarketingEvent('click_to_call', {
      contact_method: 'phone',
      link_url: href,
      link_text: linkText
    });
  } else if (href.startsWith('mailto:')) {
    trackMarketingEvent('email_click', {
      contact_method: 'email',
      link_url: href,
      link_text: linkText
    });
  }
});

// ============================================================
// DECLARATIVE EVENTS
// Click: data-track="event_name" + data-track-location / -service / -plan / -item
// Seen:  data-view-event="event_name" (fires once per page, when half of it or 200px is visible)
// Event reference: docs/medicion-conversiones.md
// ============================================================
document.addEventListener('click', e => {
  const el = e.target.closest('[data-track]');
  if (!el) return;
  const d = el.dataset, params = {};
  if (d.trackLocation) params.cta_location = d.trackLocation;
  if (d.trackService) params.service = d.trackService;
  if (d.trackPlan) params.plan = d.trackPlan;
  if (d.trackItem) params.item = d.trackItem;
  trackMarketingEvent(d.track, params);
});

if ('IntersectionObserver' in window) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    const d = e.target.dataset;
    trackMarketingEvent(d.viewEvent, d.viewItem ? { item: d.viewItem } : {});
  }), { rootMargin: '0px 0px -200px 0px' });
  document.querySelectorAll('[data-view-event]').forEach(el => seen.observe(el));
}

// ============================================================
// LEAD FORMS (contact and marketing review)
// - Preselects options from the URL (?goal= &plan= &service=)
// - Validates before sending and keeps what was typed if the server sends the visitor back
// - The lead is counted on the thank-you page, never on the button click
// ============================================================
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { sessionStorage.removeItem(k); } catch {} }
};
const PENDING = 'aaa-lead-pending', DRAFT = 'aaa-lead-draft';
const params = new URLSearchParams(location.search);
const pageEs = document.documentElement.lang === 'es';
const MSG = pageEs ? {
  required: 'Completa este campo.', choose: 'Elige una opción.', email: 'Revisa el correo. Debe verse como nombre@empresa.com.',
  captcha: 'La verificación contra spam no ha terminado. Espera unos segundos y vuelve a enviar.', sending: 'Enviando…'
} : {
  required: 'Please fill in this field.', choose: 'Please choose an option.', email: 'Check the email address. It should look like name@company.com.',
  captcha: 'The spam check has not finished. Wait a few seconds and send again.', sending: 'Sending…'
};

// The server returns errors to the contact page; send review visitors back to their own form.
const pending = store.get(PENDING);
if (params.has('error') && pending && pending.form_type === 'marketing_review' && !document.querySelector('form[data-lead-form="marketing_review"]')) {
  location.replace((pageEs ? '/es/revision-de-marketing-gratis/' : '/en/free-marketing-review/') + '?error=' + encodeURIComponent(params.get('error')));
}

document.querySelectorAll('form[data-lead-form]').forEach(form => {
  const type = form.dataset.leadForm;
  const alertBox = document.querySelector('[data-form-alert]');
  const slugOf = name => { const el = form.elements[name]; return el && el.selectedOptions && el.selectedOptions[0] ? el.selectedOptions[0].dataset.slug || '' : ''; };
  const pick = (name, slug) => {
    const el = form.elements[name];
    const opt = el && slug && [...el.options].find(o => o.dataset.slug === slug);
    if (opt) el.value = opt.value;
  };

  form.noValidate = true;
  pick('goal', params.get('goal'));
  pick('service', params.get('service'));
  const planBox = form.querySelector('[data-plan-box]');
  const planId = params.get('plan');
  const planName = planBox && planId ? planBox.dataset['plan' + planId.charAt(0).toUpperCase() + planId.slice(1)] : '';
  if (planName) {
    form.elements.plan.value = planName;
    planBox.querySelector('[data-plan-name]').textContent = planName;
    planBox.hidden = false;
  }

  if (params.has('error')) {
    const draft = store.get(DRAFT);
    if (draft) Object.entries(draft).forEach(([k, v]) => { if (form.elements[k] && form.elements[k].type !== 'hidden') form.elements[k].value = v; });
    if (alertBox) { alertBox.hidden = false; alertBox.focus(); }
    trackMarketingEvent('form_error', { form_type: type, error_type: params.get('error') === 'captcha' ? 'captcha' : 'server' });
    store.del(PENDING);
  }

  const showError = (el, text) => {
    let box = document.getElementById(el.id + '-err');
    if (!text) { if (box) box.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); if (el.dataset.hint) el.setAttribute('aria-describedby', el.dataset.hint); return; }
    if (!box) { box = document.createElement('p'); box.id = el.id + '-err'; box.className = 'err'; el.after(box); }
    box.textContent = text;
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', [el.dataset.hint, box.id].filter(Boolean).join(' '));
  };
  const problem = el => {
    if (el.required && !el.value.trim()) return el.tagName === 'SELECT' ? MSG.choose : MSG.required;
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())) return MSG.email;
    return '';
  };
  const fields = [...form.elements].filter(el => el.id && (el.required || el.type === 'email'));
  fields.forEach(el => el.addEventListener('blur', () => { if (el.value || el.getAttribute('aria-invalid')) showError(el, problem(el)); }));

  form.addEventListener('submit', e => {
    if (form.dataset.sent) { e.preventDefault(); return; }
    const bad = fields.filter(el => { const t = problem(el); showError(el, t); return t; });
    if (bad.length) {
      e.preventDefault();
      bad[0].focus();
      trackMarketingEvent('form_error', { form_type: type, error_type: 'validation', error_fields: bad.map(el => el.name).join(',') });
      return;
    }
    const token = form.querySelector('[name="cf-turnstile-response"]');
    const captchaErr = form.querySelector('[data-captcha-error]');
    if (token && !token.value) {
      e.preventDefault();
      if (captchaErr) { captchaErr.textContent = MSG.captcha; captchaErr.hidden = false; }
      trackMarketingEvent('form_error', { form_type: type, error_type: 'captcha_pending' });
      return;
    }
    if (captchaErr) captchaErr.hidden = true;

    // The email backend requires a "message": build it from the review answers.
    if (type === 'marketing_review') {
      const line = n => { const el = form.elements[n]; return el && el.value.trim() ? form.dataset['label' + n.charAt(0).toUpperCase() + n.slice(1)] + ': ' + el.value.trim() : ''; };
      form.elements.message.value = [form.dataset.labelTitle, ...['website', 'goal', 'budget', 'plan', 'notes'].map(line)].filter(Boolean).join('\n');
    }
    if (!form.elements.botcheck.checked) {
      const lead = { form_type: type, t: Date.now() };
      ['goal', 'budget', 'service'].forEach(n => { const s = slugOf(n); if (s) lead[n] = s; });
      if (planName) lead.plan = planId;
      store.set(PENDING, lead);
    }
    const draft = {};
    [...form.elements].forEach(el => { if (el.id && el.name && el.type !== 'hidden') draft[el.name] = el.value; });
    store.set(DRAFT, draft);
    form.dataset.sent = '1';
    const btn = form.querySelector('[type=submit]');
    btn.setAttribute('aria-disabled', 'true');
    btn.dataset.label = btn.textContent;
    btn.textContent = MSG.sending;
  });
  // Coming back with the browser's Back button: let the visitor send again.
  window.addEventListener('pageshow', () => {
    const btn = form.querySelector('[type=submit]');
    if (form.dataset.sent) { delete form.dataset.sent; btn.removeAttribute('aria-disabled'); btn.textContent = btn.dataset.label; }
  });
});

// Confirmed lead: the server only redirects here after accepting the form. Reloads and direct visits don't count.
if (document.querySelector('[data-lead-confirmed]')) {
  if (pending && Date.now() - pending.t < 30 * 60 * 1000) {
    const { t, ...lead } = pending;
    trackMarketingEvent('generate_lead', lead);
    if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: lead.form_type }, { eventID: 'lead-' + t });
  }
  store.del(PENDING);
  store.del(DRAFT);
}

// ============================================================
// MISC
// ============================================================
const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();
