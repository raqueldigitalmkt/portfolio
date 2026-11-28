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
document.querySelectorAll('[data-enquiry]').forEach(link => link.addEventListener('click', () => {
  enquiry.elements.service.value = link.dataset.enquiry;
}));
enquiry.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(enquiry);
  const fields = [['Name', 'name'], ['Email', 'email'], ['Website or profile', 'website'], ['Project', 'service'], ['Details', 'message'], ['Investment', 'budget'], ['Target date', 'timing']];
  const brief = fields.filter(([, key]) => data.get(key)?.trim()).map(([label, key]) => `${label}: ${data.get(key).trim()}`).join('\n');
  const status = document.querySelector('#form-status');
  if (emailReady) {
    location.href = `mailto:${config.email}?subject=${encodeURIComponent('Project enquiry: ' + data.get('service'))}&body=${encodeURIComponent(brief)}`;
    status.textContent = 'Send the draft from your email app to complete your enquiry.';
    return;
  }
  try {
    await navigator.clipboard.writeText(brief);
    status.textContent = 'Brief copied. Paste it into an email to send your enquiry.';
  } catch {
    status.textContent = 'Copy your details into an email to send your enquiry.';
  }
});


// Restore the trigger when a design preview closes.
(()=>{
 let previousFocus;
 const dialog=document.querySelector('#design-dialog');const titles={'leo-lyn':'Leo & Lyn','little-yoga-house':'Little Yoga House','career-responders':'Career Responders'};
 document.querySelectorAll('[data-design]').forEach(button=>button.addEventListener('click',()=>{
  const slug=button.dataset.design;document.querySelector('#design-dialog-title').textContent=titles[slug];const img=document.querySelector('#design-dialog-image');img.src='assets/design/'+slug+'.jpg';img.alt='Graphic design portfolio overview for '+titles[slug];previousFocus=document.activeElement;dialog.showModal();document.body.classList.add('modal-open');
 }));
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');previousFocus?.focus();});
})();
