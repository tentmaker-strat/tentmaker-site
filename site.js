// Tentmaker Strategies homepage script (moved out of the page so the security policy can block inline scripts).

// Vercel Web Analytics queue: events sent before the analytics script loads are kept and sent once it loads.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

// Invisible bot check (Cloudflare Turnstile) for the contact form.
// The site key is public. The matching secret key lives only in the Google Apps Script that receives the form.
let turnstileWidget = null;
window.onTurnstileReady = function () {
  const box = document.getElementById('formCheck');
  const key = box && box.dataset.sitekey;
  if (!box || !key || key === 'TURNSTILE_SITE_KEY' || !window.turnstile) return;
  turnstileWidget = window.turnstile.render(box, { sitekey: key, appearance: 'interaction-only', action: 'contact' });
};
function turnstileToken() {
  try { return turnstileWidget !== null ? (window.turnstile.getResponse(turnstileWidget) || '') : ''; } catch (err) { return ''; }
}
function turnstileReset() {
  try { if (turnstileWidget !== null) window.turnstile.reset(turnstileWidget); } catch (err) {}
}

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => { nav.classList.toggle('scrolled', window.scrollY > 50); });
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.querySelectorAll('a').forEach(a => { a.addEventListener('click', () => { navLinks.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); }); });
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const id = this.getAttribute('href');
      const target = id.length > 1 ? document.querySelector(id) : document.body;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Visitor tracking: a click on any AI Visibility Gap Analysis link, and which one.
  // The short pause lets the event send before the tool opens in this tab.
  document.querySelectorAll('a[data-gap]').forEach(link => {
    link.addEventListener('click', function(e) {
      try { window.va('event', { name: 'Gap Analysis click', data: { location: this.dataset.gap } }); } catch (err) {}
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const href = this.href;
      setTimeout(() => { window.location.href = href; }, 150);
    });
  });

  document.getElementById('contactForm').addEventListener('submit', handleSubmit);
});

function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button');
  const originalText = btn.textContent;
  
  btn.textContent = 'Sending...';
  btn.style.background = '#7A7568';
  btn.disabled = true;
  
  const data = new FormData(form);
  const payload = {
    name: data.get('name'),
    email: data.get('email'),
    phone: data.get('phone'),
    org: data.get('org'),
    interest: data.get('interest'),
    message: data.get('message'),
    cfToken: turnstileToken()
  };
  
  fetch('https://script.google.com/macros/s/AKfycbx4sRAPk8xdUiG--I7dff_3OkdIL25v9cU9K8kVoHjHKlSGd2BQz-nrE7XbPR3qmvC-Lw/exec', {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(() => {
    try { window.va('event', { name: 'Contact form sent', data: { type: payload.interest || 'none' } }); } catch (err) {}
    btn.textContent = 'Sent! I\'ll be in touch.';
    btn.style.background = '#2F5D8A';
    form.reset();
    turnstileReset();
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.disabled = false;
    }, 5000);
  })
  .catch(() => {
    btn.textContent = 'Something went wrong. Try emailing me directly.';
    btn.style.background = '#c0392b';
    turnstileReset();
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.disabled = false;
    }, 5000);
  });
}
