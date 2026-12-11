(() => {
  /* Páginas internas (Just+ e JustFix): menu, WhatsApp e aviso de cookies */
  const LEAD_WHATSAPP = '5544991594021';
  document.getElementById('yr').textContent = new Date().getFullYear();

  const nav = document.getElementById('nav'), burger = nav.querySelector('.burger');
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });

  const ck = document.getElementById('cookie');
  if (!localStorage.getItem('just_cookies')) ck.hidden = false;
  ck.querySelectorAll('[data-cookie]').forEach(b => b.addEventListener('click', () => { localStorage.setItem('just_cookies', b.dataset.cookie); ck.hidden = true; }));

  const wa = txt => `https://wa.me/${LEAD_WHATSAPP}?text=` + encodeURIComponent(txt);
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  const fab = document.querySelector('.wa-float');
  const onScroll = () => { fab.classList.toggle('show', scrollY > 200); nav.classList.toggle('is-solid', scrollY > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
