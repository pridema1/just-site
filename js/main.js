(() => {
  /* Número de WhatsApp que recebe os leads (somente dígitos, com DDI+DDD). */
  const LEAD_WHATSAPP = '5544991594021';
  /* Formulário → e-mail de contato (via FormSubmit) */
  const LEAD_EMAIL = 'contato@construtorajust.com.br';
  const SLIDE_MS = 6000;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* Menu mobile */
  const nav = document.getElementById('nav'), burger = nav.querySelector('.burger');
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });
  nav.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => nav.classList.contains('open') && burger.click()));

  /* Aviso de cookies (LGPD) */
  const ck = document.getElementById('cookie');
  if (!localStorage.getItem('just_cookies')) ck.hidden = false;
  ck.querySelectorAll('[data-cookie]').forEach(b => b.addEventListener('click', () => { localStorage.setItem('just_cookies', b.dataset.cookie); ck.hidden = true; }));

  /* WhatsApp */
  const wa = txt => `https://wa.me/${LEAD_WHATSAPP}?text=` + encodeURIComponent(txt);
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  /* Hero: vitrine com troca automática */
  const slides = [...document.querySelectorAll('.slide')], dots = document.querySelector('.dots');
  const bar = document.querySelector('.hero-progress i');
  let cur = 0, timer;
  slides.forEach((s, i) => dots.insertAdjacentHTML('beforeend', `<button role="tab" aria-selected="${i === 0}">${s.dataset.name}</button>`));
  const btns = [...dots.children];
  const go = i => {
    slides[cur].classList.remove('is-on'); btns[cur].setAttribute('aria-selected', false);
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('is-on'); btns[cur].setAttribute('aria-selected', true);
    play();
  };
  const play = () => {
    clearTimeout(timer);
    if (reduce) return;
    bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)';
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `transform ${SLIDE_MS}ms linear`; bar.style.transform = 'scaleX(1)'; }));
    timer = setTimeout(() => go(cur + 1), SLIDE_MS);
  };
  btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
  play();

  /* Filtro de empreendimentos */
  const fbtns = document.querySelectorAll('.filters button'), cards = document.querySelectorAll('.card');
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.setAttribute('aria-selected', x === b));
    cards.forEach(c => c.classList.toggle('is-out', b.dataset.f !== 'all' && c.dataset.type !== b.dataset.f));
    window.ScrollTrigger && ScrollTrigger.refresh();
  }));

  /* Formulário */
  document.querySelectorAll('.js-lead').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const note = f.querySelector('.form-note'), btn = f.querySelector('[type=submit]');
    if (!f.nome.value.trim() || !f.tel.value.trim() || !f.email.value.trim()) { note.textContent = 'Preencha nome, WhatsApp e e-mail para continuar.'; return; }
    if (!f.email.checkValidity()) { note.textContent = 'Confira o e-mail informado.'; return; }
    if (!f.lgpd.checked) { note.textContent = 'Para continuar, aceite a Política de Privacidade.'; return; }
    const data = { _subject: 'Novo contato — site Just', _template: 'table', _captcha: 'false', Origem: 'Site institucional', Nome: f.nome.value.trim(), WhatsApp: f.tel.value.trim(), 'E-mail': f.email.value.trim(), Interesse: f.int.value };
    btn.disabled = true; note.textContent = 'Enviando…';
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + LEAD_EMAIL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      f.reset(); note.textContent = 'Recebemos seu contato! Um consultor fala com você em breve.';
    } catch {
      note.textContent = 'Não foi possível enviar agora. Fale com a gente pelo WhatsApp.';
    } finally { btn.disabled = false; }
  }));

  /* Botão flutuante aparece depois do hero */
  const fab = document.querySelector('.wa-float');
  const onScroll = () => fab.classList.toggle('show', scrollY > innerHeight * .8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (!window.gsap || reduce) { nav.classList.add('is-solid'); return; }

  gsap.registerPlugin(ScrollTrigger);

  /* Scroll suave */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]:not([data-wa])').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: id === '#topo' ? 0 : -60, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* Estado do menu */
  let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const y = s.scroll();
    nav.classList.toggle('is-solid', y > innerHeight * .6);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight && !nav.classList.contains('open'));
    lastY = y;
  }});
  ['empreendimentos', 'just', 'servicos', 'contato'].forEach(id => {
    const link = nav.querySelector(`a[href="#${id}"]`);
    ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: s => link.classList.toggle('active', s.isActive) });
  });

  /* Entrada do hero */
  gsap.from('.hero-brand > *', { y: 40, opacity: 0, duration: 1.4, stagger: .12, ease: 'expo.out', delay: .2 });

  /* Revelações */
  gsap.utils.toArray('[data-reveal]').forEach(el => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.utils.toArray('[data-reveal-list]').forEach(list => {
    gsap.from(list.children, { y: 24, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 88%' } });
  });
  gsap.from('.card', { y: 50, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.cards', start: 'top 85%' } });
  gsap.from('.numbers-in > div', { y: 24, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.numbers', start: 'top 90%' } });

  /* Contador */
  document.querySelectorAll('[data-count]').forEach(el => {
    const o = { v: 0 }, end = +el.dataset.count;
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 95%' }, onUpdate: () => el.textContent = Math.round(o.v) });
  });

  /* Parallax */
  gsap.utils.toArray('[data-parallax]').forEach(img => {
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: -img.dataset.parallax, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
