/* Áxis Movimento — interações */
(() => {
  const WA = '5561996105506';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => innerWidth <= 900;

  /* ---------- topo + prumo lateral ---------- */
  const top = $('.top');
  const rail = $('.rail');
  const darkSections = $$('.ticker, .pelvic, .final, .foot');
  function onScrollChrome() {
    const y = scrollY;
    top.classList.toggle('is-solid', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    rail.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    // bob sobre fundo escuro?
    const bobY = (max > 0 ? y / max : 0) * innerHeight;
    const dark = darkSections.some(s => { const r = s.getBoundingClientRect(); return bobY >= r.top && bobY <= r.bottom; });
    rail.classList.toggle('is-dark', dark);
  }

  /* ---------- HERO: pêndulo de prumo ----------
     O prumo é atraído pelo cursor (ou pelo dedo) enquanto ele está na Hero,
     balança com física de mola e volta ao eixo quando a pessoa sai.
     A foto acompanha o balanço em sentido oposto (paralaxe). */
  const hero = $('.hero');
  const plumb = $('.plumb');
  const swing = $('.plumb__swing');
  const heroImg = $('.hero__photo img');
  const hint = $('.hero__hint');
  const touchOnly = matchMedia('(hover: none)').matches;
  if (hint && touchOnly) hint.textContent = 'Toque e arraste para mover o prumo';

  const MAX = 0.42;                 // inclinação máxima (~24°)
  const K = 0.012, DAMP = 0.075;    // mola e amortecimento
  const BOB = 680 / 800;
  let ang = 0, vel = 0, target = 0;
  let active = false, lastMove = 0, lastPX = null;

  function pivot() {
    const r = plumb.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top, h: r.height };
  }
  function aim(x, y) {
    const p = pivot();
    const len = Math.max(p.h * BOB, 1);
    // ângulo que aponta o prumo na direção do cursor
    const dx = x - p.x, dy = Math.max(y - p.y, len * 0.6);
    target = Math.max(-MAX, Math.min(MAX, -Math.atan2(dx, dy) * 0.85));
    // empurrão extra quando o cursor cruza o fio
    if (lastPX !== null) {
      const cordX = p.x + Math.sin(-ang) * (y - p.y);
      if (y > p.y && y < p.y + len + 40 && Math.abs(x - cordX) < 40) vel += -(x - lastPX) * 0.0016;
    }
    lastPX = x; active = true; lastMove = performance.now();
  }
  hero.addEventListener('pointermove', e => aim(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointerleave', () => { active = false; target = 0; lastPX = null; });
  hero.addEventListener('touchmove', e => { const t = e.touches[0]; aim(t.clientX, t.clientY); }, { passive: true });
  hero.addEventListener('touchend', () => { active = false; target = 0; lastPX = null; }, { passive: true });

  let lastScroll = scrollY, t0 = performance.now(), heroVisible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }).observe(hero);

  function tick(now) {
    if (heroVisible) {
      const ds = scrollY - lastScroll; lastScroll = scrollY;
      if (ds) vel -= Math.max(-0.012, Math.min(0.012, ds * 0.0004));                         // a rolagem dá um tranco no fio
      // parado há um tempo: balanço suave contínuo, como um prumo de verdade
      const idle = !active || now - lastMove > 2500;
      const goal = idle ? Math.sin((now - t0) / 1100) * 0.06 : target;
      vel += (goal - ang) * K - vel * DAMP;
      vel = Math.max(-0.08, Math.min(0.08, vel));
      ang = Math.max(-0.5, Math.min(0.5, ang + vel));
      swing.setAttribute('transform', `rotate(${(ang * 180 / Math.PI).toFixed(3)} 200 0)`);
      if (heroImg) heroImg.style.translate = `${Math.max(-44, Math.min(44, ang * 60)).toFixed(2)}px 0`;
    }
    requestAnimationFrame(tick);
  }
  if (plumb && !reduce) {
    setTimeout(() => { vel = 0.05; }, 1400);   // primeiro balanço logo após a entrada
    requestAnimationFrame(tick);
  }

  /* ---------- construtor de frase ---------- */
  const answers = {
    dtm1: { n: 'dtm', area: 'Fisioterapia em DTM', form: 'DTM / mandíbula',
      t: 'Estalos, dor ao mastigar e travamento costumam envolver a articulação temporomandibular e os músculos da face e do pescoço. A avaliação olha mandíbula, postura da cabeça e hábitos como apertar os dentes.' },
    dtm2: { n: 'dtm', area: 'Fisioterapia em DTM', form: 'DTM / mandíbula',
      t: 'Muitas dores de cabeça têm origem na tensão da mandíbula e do pescoço, principalmente em quem range ou aperta os dentes. O tratamento combina terapia manual, exercícios e mudança de hábitos.' },
    pel1: { n: 'pel', area: 'Fisioterapia pélvica', form: 'Saúde pélvica',
      t: 'Escape de urina é comum, mas não é normal conviver com ele. Na avaliação pélvica a Marina entende como o seu assoalho pélvico está trabalhando e monta um treino específico para você.' },
    pel2: { n: 'pel', area: 'Fisioterapia pélvica', form: 'Saúde pélvica',
      t: 'Dor na relação pode envolver músculos tensos, cicatrizes ou o ciclo de dor e ansiedade. Tudo é conversado antes, com acolhimento, e o tratamento acontece no seu ritmo.' },
    ort1: { n: 'ort', area: 'Fisioterapia ortopédica', form: 'Ortopedia / coluna',
      t: 'Dor na coluna raramente é só da coluna. A avaliação olha como você se move, trabalha e dorme, e o tratamento une terapia manual com exercícios para que a dor não volte.' },
    ort2: { n: 'ort', area: 'Fisioterapia ortopédica', form: 'Ortopedia / coluna',
      t: 'Joelho e ombro sofrem quando outras regiões não fazem a parte delas. A Marina avalia a articulação e a cadeia de movimento inteira, do pé ao quadril ou da escápula ao pescoço.' }
  };
  const ansBody = $('.answer__body');
  const ansArea = $('.answer__area');
  const ansText = $('.answer__text');
  const ansCta = $('.answer__cta');
  const nodes = $$('.answer__node');
  let whatKey = 'dtm1', whenTxt = 'mastigo ou falo';

  function renderAnswer() {
    const a = answers[whatKey];
    ansArea.textContent = a.area;
    ansText.textContent = a.t;
    ansCta.dataset.area = a.form;
    ansCta.dataset.note = `Sinto ${$('.pick[data-group="what"] .pick__val').textContent} quando ${whenTxt}.`;
    nodes.forEach(n => n.classList.toggle('is-on', n.dataset.n === a.n));
    ansBody.classList.remove('is-swap'); void ansBody.offsetWidth; ansBody.classList.add('is-swap');
  }

  $$('.pick').forEach(pick => {
    const btn = $('.pick__btn', pick);
    const list = $('.pick__list', pick);
    const items = $$('li', list);
    let focus = -1;
    const val = $('.pick__val', pick);
    items.forEach(li => { li.tabIndex = -1; li.setAttribute('aria-selected', li.textContent === val.textContent); });

    const open = () => { closeAll(); pick.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); focus = items.findIndex(i => i.getAttribute('aria-selected') === 'true'); mark(); };
    const close = () => { pick.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    const mark = () => items.forEach((li, i) => { li.classList.toggle('is-focus', i === focus); if (i === focus) li.focus({ preventScroll: true }); });
    const choose = li => {
      items.forEach(i => i.setAttribute('aria-selected', i === li));
      val.textContent = li.textContent;
      if (pick.dataset.group === 'what') whatKey = li.dataset.v; else whenTxt = li.textContent;
      close(); btn.focus(); renderAnswer();
    };
    pick._close = close;

    btn.addEventListener('click', e => { e.stopPropagation(); pick.classList.contains('is-open') ? close() : open(); });
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); } });
    items.forEach(li => li.addEventListener('click', e => { e.stopPropagation(); choose(li); }));
    list.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); focus = (focus + 1) % items.length; mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focus = (focus - 1 + items.length) % items.length; mark(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(items[focus]); }
      else if (e.key === 'Escape' || e.key === 'Tab') { close(); btn.focus(); }
    });
  });
  function closeAll() { $$('.pick').forEach(p => p._close && p._close()); }
  document.addEventListener('click', closeAll);
  renderAnswer();

  /* ---------- três frentes: rolagem horizontal ---------- */
  const fronts = $('.fronts');
  const track = $('.fronts__track');
  const fprog = $('.fronts__progress');
  function sizeFronts() {
    if (isMobile()) { fronts.style.height = ''; track.style.transform = ''; return; }
    const dist = track.scrollWidth - innerWidth;
    fronts.style.height = (innerHeight + Math.max(dist, 0)) + 'px';
    fronts._dist = dist;
  }
  function moveFronts() {
    if (isMobile()) return;
    const r = fronts.getBoundingClientRect();
    const total = fronts.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    track.style.transform = `translate3d(${-p * fronts._dist}px,0,0)`;
    fprog.style.setProperty('--fp', p.toFixed(4));
  }

  /* ---------- perguntas pélvicas ---------- */
  $$('.whisper').forEach(w => w.addEventListener('click', () => {
    w.setAttribute('aria-expanded', w.getAttribute('aria-expanded') !== 'true');
  }));

  /* ---------- régua da sessão ---------- */
  const stages = [
    { from: 0, title: 'Conversa', text: 'Você conta sua história: quando começou, o que piora, o que alivia, sua rotina, seu sono, seus treinos. Nada é detalhe demais.' },
    { from: 12, title: 'Avaliação', text: 'Testes de movimento, força e mobilidade, palpação e observação da postura. A ideia é encontrar a origem, não só o lugar da dor.' },
    { from: 24, title: 'Terapia manual', text: 'Técnicas manuais com olhar osteopático para liberar tensões, devolver mobilidade e diminuir a dor já na primeira sessão, quando possível.' },
    { from: 36, title: 'Exercício', text: 'Movimentos escolhidos para o seu caso, ensinados com calma. É o que sustenta o resultado depois que você sai da clínica.' },
    { from: 46, title: 'Plano', text: 'Você sai sabendo o que foi encontrado, o que fazer em casa e quantas sessões a Marina estima para o seu objetivo.' }
  ];
  const ruler = $('#ruler');
  const imgs = $$('.session__img img');
  const sTitle = $('.session__title');
  const sText = $('.session__text');
  const sMin = $('.session__min');
  const labels = $$('.ruler__labels li');
  const ticks = $('.ruler__ticks');
  let curStage = -1;
  function setRuler() {
    const m = +ruler.value;
    sMin.textContent = m;
    let idx = 0; stages.forEach((s, i) => { if (m >= s.from) idx = i; });
    ruler.setAttribute('aria-valuetext', `${m} minutos — ${stages[idx].title}`);
    if (idx === curStage) return;
    curStage = idx;
    imgs.forEach((im, i) => im.classList.toggle('is-on', i === idx));
    labels.forEach((l, i) => l.classList.toggle('is-on', i === idx));
    const copy = $('.session__copy');
    copy.classList.remove('is-swap'); void copy.offsetWidth;
    sTitle.textContent = stages[idx].title;
    sText.textContent = stages[idx].text;
    copy.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,.8,.24,1)' });
  }
  ruler.addEventListener('input', setRuler);
  labels.forEach((l, i) => { l.style.cursor = 'pointer'; l.addEventListener('click', () => { ruler.value = stages[i].from; setRuler(); }); });
  setRuler();
  // pequeno aceno da régua quando entra na tela, para mostrar que é arrastável
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.disconnect();
      let t0 = null;
      const anim = t => { t0 ??= t; const k = Math.min(1, (t - t0) / 1400); ruler.value = Math.round(Math.sin(k * Math.PI) * 8); setRuler(); if (k < 1) requestAnimationFrame(anim); else { ruler.value = 0; setRuler(); } };
      requestAnimationFrame(anim);
    }), { threshold: .6 });
    io.observe(ruler);
  }

  /* ---------- MODAL + formulário ---------- */
  const modal = $('#modal');
  const form = $('#qform');
  const steps = $$('.step', form);
  const nextBtn = $('#next');
  const backBtn = $('#back');
  const count = $('#count');
  const meter = $('.meter');
  const err = $('.form-error');
  const waAgain = $('#wa-again');
  let step = 1, lastFocus = null, extraNote = '';

  function showStep(n, back = false) {
    step = n;
    steps.forEach(s => { s.classList.remove('is-on', 'is-back'); });
    const s = steps.find(x => +x.dataset.step === n);
    s.classList.add('is-on'); if (back) s.classList.add('is-back');
    form.classList.toggle('is-done', n === 5);
    backBtn.hidden = n === 1 || n === 5;
    count.textContent = Math.min(n, 4);
    nextBtn.textContent = n === 4 ? 'Enviar pelo WhatsApp' : 'Continuar';
    meter.style.setProperty('--m', n === 5 ? 1 : (n - 1) / 4);
    err.hidden = true;
    const focusEl = n === 5 ? s : (s.querySelector('input:checked') || s.querySelector('input,textarea'));
    setTimeout(() => focusEl && focusEl.focus({ preventScroll: true }), 60);
  }

  function openModal(area, note) {
    lastFocus = document.activeElement;
    extraNote = note || '';
    if (step === 5) resetForm(false);
    if (area) {
      const r = $$('input[name="area"]', form).find(i => i.value === area);
      if (r) r.checked = true;
    }
    modal.hidden = false; modal.classList.remove('is-closing');
    document.body.style.overflow = 'hidden';
    showStep(step);
  }
  function closeModal() {
    modal.classList.add('is-closing');
    setTimeout(() => { modal.hidden = true; modal.classList.remove('is-closing'); document.body.style.overflow = ''; lastFocus && lastFocus.focus({ preventScroll: true }); }, reduce ? 0 : 280);
  }
  function resetForm(show = true) {
    form.reset(); extraNote = '';
    $$('.is-invalid', form).forEach(i => i.classList.remove('is-invalid'));
    if (show) showStep(1); else step = 1;
  }

  $$('.js-open').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    openModal(b.dataset.area, b.dataset.note);
  }));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {   // mantém o foco dentro do modal
      const f = $$('button:not([hidden]),a[href],input,textarea,[tabindex="0"]', modal).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  // avança sozinho ao escolher uma opção
  form.addEventListener('change', e => {
    if (e.target.type === 'radio' && step < 4) setTimeout(() => { if (validStep()) showStep(step + 1); }, 320);
  });

  function validStep() {
    const s = steps.find(x => +x.dataset.step === step);
    if (step <= 3) {
      const ok = !!s.querySelector('input:checked');
      if (!ok) s.querySelector('.opts').animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 });
      return ok;
    }
    const nome = form.nome, fone = form.fone;
    const nOk = nome.value.trim().length >= 2;
    const fOk = fone.value.replace(/\D/g, '').length >= 10;
    nome.classList.toggle('is-invalid', !nOk);
    fone.classList.toggle('is-invalid', !fOk);
    err.hidden = nOk && fOk;
    if (!nOk) nome.focus(); else if (!fOk) fone.focus();
    return nOk && fOk;
  }

  // máscara de telefone
  form.fone.addEventListener('input', e => {
    let d = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) e.target.value = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    else if (d.length > 2) e.target.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else e.target.value = d;
  });

  function buildLink() {
    const f = new FormData(form);
    const lines = [
      'Olá, Marina! Vim pelo site da Áxis Movimento e gostaria de agendar uma avaliação.',
      '',
      `*Nome:* ${f.get('nome').trim()}`,
      `*Motivo:* ${f.get('area')}`,
      `*Há quanto tempo:* ${f.get('tempo')}`,
      `*Melhor período:* ${f.get('periodo')}`,
      `*WhatsApp:* ${f.get('fone')}`
    ];
    if (extraNote) lines.push(`*Como descrevi no site:* ${extraNote}`);
    const obs = (f.get('obs') || '').trim();
    if (obs) lines.push(`*Observação:* ${obs}`);
    return `https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  nextBtn.addEventListener('click', () => {
    if (!validStep()) return;
    if (step < 4) return showStep(step + 1);
    const url = buildLink();
    waAgain.href = url;
    window.open(url, '_blank', 'noopener');
    showStep(5);
  });
  form.addEventListener('submit', e => { e.preventDefault(); nextBtn.click(); });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); nextBtn.click(); } });
  backBtn.addEventListener('click', () => showStep(step - 1, true));
  $('#redo').addEventListener('click', () => resetForm(true));

  /* ---------- laço de rolagem ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { onScrollChrome(); moveFronts(); ticking = false; });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeFronts(); onScroll(); });
  addEventListener('load', () => { sizeFronts(); onScroll(); });
  sizeFronts(); onScrollChrome(); moveFronts();
})();
