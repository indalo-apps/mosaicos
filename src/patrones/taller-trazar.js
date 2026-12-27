// 5.5 · Modo taller de Trazar: el dibujo del paso a pantalla completa, para dibujar con el móvil apoyado en la mesa.
// Se abre solo al girar el móvil (horizontal y pantalla baja) en Trazar, o con «Dibujo a pantalla completa». Toca el dibujo para
// pasar al paso siguiente; «‹» y «›» grandes a los lados. No dibuja nada propio: copia el dibujo y el título del paso de Trazar
// (Estrellas, Rosetas y los alicatados) y pulsa sus botones «Anterior» y «Siguiente», así que va siempre igual que Trazar.
const TALLER_TZ = (() => {
  const tr = (es, en) => (typeof EN !== 'undefined' && EN) || /^en/i.test(document.documentElement.lang) ? en : es;
  const GIRADO = matchMedia('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
  let o = null, capa = null, mirar = null, cerradoAMano = false;
  function copiar() {
    if (!capa || !o) return;
    const raiz = o.dibujo(), dst = capa.querySelector('.tt-dib');
    // el dibujo puede ser el propio <svg> (Estrellas, Rosetas) o una caja con él dentro; con fundido hay dos capas y la nueva va al final
    const todos = raiz.tagName.toLowerCase() === 'svg' ? [raiz] : [...raiz.querySelectorAll(':scope>svg, :scope>div>svg, .nuevo svg')], ultimo = todos[todos.length - 1];
    dst.innerHTML = ultimo ? ultimo.outerHTML : '';
    const s = dst.querySelector('svg'); if (s) { s.removeAttribute('width'); s.removeAttribute('height'); s.style.cssText = 'width:100%;height:100%;pointer-events:none'; s.setAttribute('preserveAspectRatio', 'xMidYMid meet'); s.setAttribute('aria-hidden', 'true'); }
    const t = (o.titulo() || {}).textContent || '', c = (o.cuenta() || {}).textContent || '';
    // Estrellas y Rosetas: el título es «Paso 3» y la cuenta «3 de 7» → «Paso 3 de 7»
    capa.querySelector('.tt-tit').textContent = /^(Paso|Step) \d+$/.test(t.trim()) && /\d/.test(c) ? t.trim().split(' ')[0] + ' ' + c.trim() : (c ? c + ' · ' : '') + t;
    capa.querySelector('.tt-dib').setAttribute('aria-label', tr('Dibujo: ', 'Drawing: ') + t + '. ' + tr('Toca para pasar al paso siguiente.', 'Tap to go to the next step.'));
    const a = o.ant(), sg = o.sig(), porLinea = /l[íi]nea \d+ de|line \d+ of/i.test(c);
    // 8.2 · Lo que hay que hacer y la medida, también aquí; y, línea a línea, se dice «línea», no «paso»
    { const ll = document.getElementById('ll-txt'), tt = porLinea && ll ? ll.textContent : ((o.texto && o.texto()) || {}).textContent || '', mp = document.getElementById('med-paso');
      const med = mp && !mp.hidden && /\d/.test(c) ? [...mp.querySelectorAll('ul li')].slice(0, 3).map(li => li.textContent.replace(/\s+/g, ' ').trim()) : [];
      capa.querySelector('.tt-inst').textContent = tt; const m = capa.querySelector('.tt-med'); m.textContent = med.join(' · '); m.hidden = !med.length;
      capa.querySelector('.tt-ayuda').textContent = porLinea ? tr('Toca el dibujo para pasar a la línea siguiente', 'Tap the drawing for the next line') : tr('Toca el dibujo para pasar al paso siguiente', 'Tap the drawing for the next step'); }
    capa.querySelector('.tt-ant').disabled = !a || a.disabled;
    setTimeout(() => leer(false), 250);
    capa.querySelector('.tt-sig').textContent = '›'; capa.querySelector('.tt-sig').setAttribute('aria-label', (sg && sg.textContent.replace('›', '').trim()) || tr('Siguiente', 'Next'));
  }
  // 6.2 · Leer el paso en voz alta (con las manos ocupadas): se recuerda en este dispositivo
  const VOZ = 'mosaicos-voz-v1';
  const vozOn = () => { try { return localStorage.getItem(VOZ) === '1'; } catch (e) { return false; } };
  let dicho = '';
  function leer(forzar) {
    if (!capa || !('speechSynthesis' in window) || !vozOn() || !o) return;
    const t = o.titulo(), tit = (t && t.textContent || '').trim();
    let txt = ''; for (let n = t && t.nextElementSibling; n; n = n.nextElementSibling) if (n.tagName === 'P' && n.textContent.trim()) { txt = n.textContent.trim(); break; }
    const todo = [capa.querySelector('.tt-tit').textContent || tit, txt].filter(Boolean).join('. ');
    if (!forzar && todo === dicho) return; dicho = todo;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(todo); u.lang = tr('es-ES', 'en-GB'); speechSynthesis.speak(u); } catch (e) { }
  }
  function abrir(aMano) {
    if (capa || !o || !document.body.contains(o.dibujo())) return;
    capa = document.createElement('div'); capa.className = 'taller-tz'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', tr('Dibujo a pantalla completa', 'Full-screen drawing'));
    capa.innerHTML = `<div class="tt-cab"><p class="tt-tit" aria-live="polite"></p><button type="button" class="tt-x" aria-label="${tr('Cerrar la pantalla completa', 'Close full screen')}">✕</button></div>
      <button type="button" class="tt-ant tt-flecha" aria-label="${tr('Anterior', 'Previous')}">‹</button><div class="tt-dib" role="button" tabindex="0"></div><button type="button" class="tt-sig tt-flecha">›</button>
      <div class="tt-txt"><p class="tt-inst"></p><p class="tt-med" hidden></p></div>
      <p class="tt-ayuda">${tr('Toca el dibujo para pasar al paso siguiente', 'Tap the drawing for the next step')}</p>
      ${'speechSynthesis' in window ? `<button type="button" class="tt-voz" aria-pressed="${vozOn()}">🔊 ${tr('Leer en voz alta', 'Read aloud')}</button>` : ''}`;
    document.body.appendChild(capa); document.documentElement.classList.add('con-taller');
    const ir = d => { const b = d > 0 ? o.sig() : o.ant(); if (b && !b.disabled) b.click(); };
    capa.querySelector('.tt-x').onclick = () => { cerradoAMano = true; cerrar(); };
    capa.querySelector('.tt-ant').onclick = () => ir(-1); capa.querySelector('.tt-sig').onclick = () => ir(1);
    const dib = capa.querySelector('.tt-dib'); let x0 = null;
    dib.addEventListener('pointerdown', e => { x0 = e.clientX; });
    dib.addEventListener('pointerup', e => { const dx = x0 == null ? 0 : e.clientX - x0; x0 = null; ir(Math.abs(dx) > 50 && dx > 0 ? -1 : 1); });
    dib.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(1); } });
    capa.addEventListener('keydown', e => { if (e.key === 'Escape') { cerradoAMano = true; cerrar(); } });
    mirar = new MutationObserver(() => requestAnimationFrame(copiar)); mirar.observe(o.dibujo(), { childList: true, subtree: true, attributes: true });
    [o.titulo(), o.sig(), o.ant()].forEach(e => e && mirar.observe(e, { childList: true, characterData: true, subtree: true, attributes: true }));
    { const bv = capa.querySelector('.tt-voz'); if (bv) bv.onclick = e => { e.stopPropagation(); const v = !vozOn(); try { localStorage.setItem(VOZ, v ? '1' : '0'); } catch (x) { } bv.setAttribute('aria-pressed', String(v)); if (v) leer(true); else try { speechSynthesis.cancel(); } catch (x) { } }; }
    capa.tabIndex = -1; copiar(); (aMano ? capa.querySelector('.tt-x') : capa).focus({ preventScroll: true });
  }
  function cerrar() { if (mirar) mirar.disconnect(); mirar = null; dicho = ''; try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { } if (capa) { capa.remove(); capa = null; document.documentElement.classList.remove('con-taller'); const b = document.getElementById('tz-taller'); if (b && document.body.contains(b)) b.focus({ preventScroll: true }); } }
  // o: { dibujo, titulo, cuenta, ant, sig } (funciones que devuelven el elemento de Trazar en ese momento)
  function enlazar(op) {
    cerrar(); o = op; cerradoAMano = false;
    const b = document.getElementById('tz-taller'); if (b) b.onclick = () => abrir(true);
    if (GIRADO.matches) abrir(false);
  }
  GIRADO.addEventListener && GIRADO.addEventListener('change', () => { if (GIRADO.matches) { if (!cerradoAMano) abrir(false); } else { cerradoAMano = false; cerrar(); } });
  addEventListener('hashchange', () => { cerrar(); o = null; });
  return { enlazar, abrir, cerrar, abierto: () => !!capa };
})();
