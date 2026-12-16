'use strict';
const config = window.RAQUEL_SITE || {email: ''};
const menu=document.querySelector('.menu-toggle'),navLinks=document.querySelector('.nav-links');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');navLinks.classList.toggle('open',open);menu.textContent=open?'×':'☰';});
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');menu.textContent='☰';}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.click();
    menu.focus();
  }
});
document.querySelector('#year').textContent=new Date().getFullYear();
const emailReady=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email);
const enquiry = document.querySelector('#enquiry-form');
const submitEnquiry = enquiry.querySelector('[type="submit"]');
const enquiryStatus = document.querySelector('#form-status');
const endpoint = /^https:\/\//i.test(config.enquiryEndpoint || '') ? config.enquiryEndpoint : '';
const submitLabel = endpoint ? 'Submit project enquiry' : 'Prepare enquiry email';
const briefNote = enquiry.querySelector('.brief-note');

if (endpoint) briefNote.textContent = 'I’ll review your brief and reply by email.';

function showEnquiryFeedback(state, title, detail = '') {
  const heading = document.createElement('strong');
  heading.textContent = title;
  enquiryStatus.dataset.state = state;
  enquiryStatus.replaceChildren(heading, detail);
  briefNote.hidden = true;

  if (state === 'error' && emailReady) {
    const emailLink = document.createElement('a');
    emailLink.href = `mailto:${config.email}`;
    emailLink.textContent = 'Email me directly';
    enquiryStatus.append(' ', emailLink, '.');
  }
}

document.querySelectorAll('[data-enquiry]').forEach(link => link.addEventListener('click', () => {
  enquiry.elements.service.value = link.dataset.enquiry;
}));
enquiry.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitEnquiry.disabled) return;
  const data = new FormData(enquiry);
  if (endpoint) {
    submitEnquiry.disabled = true;
    submitEnquiry.textContent = 'Sending…';
    showEnquiryFeedback('sending', 'Sending your enquiry…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {Accept: 'application/json'},
        body: data,
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error('Enquiry failed');
      enquiry.reset();
      showEnquiryFeedback('success', 'Enquiry received', 'I’ll review your brief and reply by email.');
    } catch {
      showEnquiryFeedback('error', 'Delivery unconfirmed', 'Your details are still here. You can try again.');
    } finally {
      submitEnquiry.disabled = false;
      submitEnquiry.textContent = submitLabel;
    }
    return;
  }

  const fields = [['Name', 'name'], ['Email', 'email'], ['Website or profile', 'website'], ['Project', 'service'], ['Details', 'message'], ['Investment', 'budget'], ['Target date', 'timing']];
  const brief = fields.filter(([, key]) => data.get(key)?.trim()).map(([label, key]) => `${label}: ${data.get(key).trim()}`).join('\n');
  if (emailReady) {
    location.href = `mailto:${config.email}?subject=${encodeURIComponent('Project enquiry: ' + data.get('service'))}&body=${encodeURIComponent(brief)}`;
    enquiryStatus.textContent = 'Send the draft from your email app to complete your enquiry.';
    return;
  }
  try {
    await navigator.clipboard.writeText(brief);
    enquiryStatus.textContent = 'Brief copied. Paste it into an email to send your enquiry.';
  } catch {
    enquiryStatus.textContent = 'Copy your details into an email to send your enquiry.';
  }
});
submitEnquiry.textContent = submitLabel;
submitEnquiry.disabled = false;

// Restore the trigger when a design preview closes.
(()=>{
 let previousFocus;
 const dialog=document.querySelector('#design-dialog');const titles={'leo-lyn':'Leo & Lyn','little-yoga-house':'Little Yoga House','career-responders':'Career Responders'};
 document.querySelectorAll('[data-design]').forEach(button=>button.addEventListener('click',()=>{
  const slug=button.dataset.design;document.querySelector('#design-dialog-title').textContent=titles[slug];const img=document.querySelector('#design-dialog-image');img.src='assets/design/'+slug+'.jpg';img.alt='Graphic design portfolio overview for '+titles[slug];previousFocus=document.activeElement;dialog.showModal();document.body.classList.add('modal-open');
 }));
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');previousFocus?.focus();});
})();

// Play the decorative loop only while the contact card is visible.
{
  const water = document.querySelector('.contact-water');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;

  function syncWater() {
    if (!visible || reducedMotion.matches) {
      water.pause();
      return;
    }
    if (!water.hasAttribute('src')) water.src = water.dataset.src;
    water.play().catch(error => {
      if (error.name !== 'AbortError') water.removeAttribute('src');
    });
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncWater();
  }, {threshold: .05});
  observer.observe(water.parentElement);
  reducedMotion.addEventListener('change', syncWater);
}

// Reserve the full heading while its visual copy follows scroll position.
{
  const heading = document.querySelector('#about-title');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const text = heading.textContent.trim();
  const characters = Array.from(text);
  const original = document.createElement('span');
  const typed = document.createElement('span');
  original.textContent = text;
  original.className = 'about-title-original';
  typed.className = 'about-title-typed';
  typed.setAttribute('aria-hidden', 'true');
  heading.replaceChildren(original, typed);
  let frame = 0;
  let nearby = false;
  let length = -1;

  function update() {
    frame = 0;
    const bounds = heading.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (.92 * viewport - bounds.top) / (.58 * viewport)));
    const nextLength = Math.floor(progress * characters.length);
    if (nextLength !== length) {
      typed.textContent = characters.slice(0, nextLength).join('');
      length = nextLength;
    }
    heading.classList.toggle('typing-complete', length === characters.length);
    heading.classList.toggle('typing-in-view', bounds.bottom > 0 && bounds.top < viewport);
  }

  function schedule() {
    if (nearby && !frame && !preference.matches) frame = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    if (nearby) schedule();
    else heading.classList.remove('typing-in-view');
  }, {rootMargin:'100px 0px'});
  observer.observe(heading);

  function syncPreference() {
    heading.classList.toggle('is-typing', !preference.matches);
    if (preference.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      heading.classList.remove('typing-in-view');
    } else {
      update();
    }
  }

  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  preference.addEventListener('change', syncPreference);
  syncPreference();
}
