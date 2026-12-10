// Ndërfaqe e re për renditjen e lëndëve: prek për të shtuar, zvarrit për të renditur.
// Inputet e tabelës mbeten burimi i së vërtetës, ndaj logjika e dërgimit nuk ndryshon.
(function () {
  const DESC = {
    notaMatematike: 'Logjikë, funksione dhe probleme sfiduese për mendjet analitike.',
    notaFizike: 'Si funksionon universi, nga atomet te yjet.',
    notaKimi: 'Reaksione, substanca dhe eksperimente.',
    notaBiologji: 'Jeta, nga qeliza te ekosistemi.',
    notaTik: 'Kodim, të dhëna dhe aftësi digjitale.',
    notaLetersi: 'Histori, poezi dhe fuqia e fjalës.',
    notaSociologji: 'Si funksionon shoqëria dhe pse sillemi ashtu.',
    notaPsikologji: 'Mendja, emocionet dhe sjellja njerëzore.',
    notaHistori: 'Kuptoje të shkuarën për të ndërtuar të ardhmen.',
    notaGjeografi: 'Hartat, klima dhe bota ku jetojmë.',
    notaTeknologji: 'Projekto, ndërto dhe shpik.',
    notaArte: 'Krijimtari, ngjyra dhe shprehje personale.',
    notaEdukim_fizik: 'Lëvizje, sport dhe punë ekipi.',
    notaGjuheGjermane: 'Dera drejt studimeve dhe punës në Evropë.'
  };
  const STUDIME = {
    notaMatematike: 'Inxhinieri, Informatikë, Ekonomi, Financë dhe Statistikë',
    notaFizike: 'Inxhinieri, Elektronikë, Arkitekturë dhe Energji',
    notaKimi: 'Farmaci, Mjekësi, Kimi dhe Inxhinieri Kimike',
    notaBiologji: 'Mjekësi, Stomatologji, Infermieri, Biologji dhe Veterinari',
    notaTik: 'Informatikë, Inteligjencë Artificiale dhe Siguri Kibernetike',
    notaLetersi: 'Gjuhë, Gazetari, Edukim dhe Komunikim',
    notaSociologji: 'Punë Sociale, Shkenca Politike dhe Burime Njerëzore',
    notaPsikologji: 'Psikologji, Punë Sociale dhe Mjekësi',
    notaHistori: 'Drejtësi, Shkenca Politike, Diplomaci dhe Arkeologji',
    notaGjeografi: 'Turizëm, Planifikim Urban, Mjedis dhe Gjeologji',
    notaTeknologji: 'Inxhinieri, Dizajn Industrial dhe Arkitekturë',
    notaArte: 'Arkitekturë, Dizajn, Media dhe Arte të Bukura',
    notaEdukim_fizik: 'Shkenca e Sportit, Fizioterapi dhe Mësimdhënie',
    notaGjuheGjermane: 'studime ose punë në Gjermani, Austri e Zvicër, Përkthim dhe Turizëm'
  };
  const MEDAL = ['🥇', '🥈', '🥉'];
  const rows = Array.from(document.querySelectorAll('#tabela tbody tr')).map(tr => ({
    tr, input: tr.querySelector('input'), key: tr.querySelector('input').name,
    ico: tr.querySelector('.ico').textContent, nm: tr.querySelector('.nm').textContent
  }));
  const tc = document.querySelector('.table-container');
  const ui = document.createElement('div');
  ui.className = 'rk';
  // Lëndët e pazgjedhura janë sipër, që fokusi të mbetet aty ku zgjedh; renditja e ruajtur del poshtë tyre.
  ui.innerHTML = '<div class="rk-h"><b id="rkNext"></b><button type="button" class="btn ghost mini" id="rkAll">Shto të gjitha</button></div>' +
    '<div id="rkPool" class="rk-pool"></div>' +
    '<div class="rk-h">🎯 Renditja ime <span id="rkCount"></span></div>' +
    '<ol id="rkList" class="rk-list"></ol><div id="rkEmpty" class="rk-empty">Lëndët që zgjedh shfaqen këtu, sipas radhës.</div>';
  tc.parentNode.insertBefore(ui, tc);
  tc.classList.add('rk-hidden');
  const list = ui.querySelector('#rkList'), pool = ui.querySelector('#rkPool');
  let ranked = [];

  function card(r, inList) {
    const el = document.createElement(inList ? 'li' : 'button');
    el.className = inList ? 'rk-item' : 'rk-card'; el.dataset.k = r.key;
    if (!inList) el.type = 'button';
    el.innerHTML = (inList ? '<span class="rk-grip" title="Zvarrite">⠿</span><span class="rk-num"></span>' : '') +
      '<span class="rk-ico">' + r.ico + '</span><span class="rk-tx"><b>' + r.nm + '</b><small>' + (DESC[r.key] || '') + '</small></span>' +
      (inList ? '<span class="rk-btns"><button type="button" data-a="up" aria-label="Lart">▲</button><button type="button" data-a="dn" aria-label="Poshtë">▼</button><button type="button" data-a="rm" aria-label="Hiqe">✕</button></span>' : '<span class="rk-plus">+</span>');
    return el;
  }
  function sync(celebrate) {
    rows.forEach(r => { const i = ranked.indexOf(r); r.input.value = i < 0 ? '' : i + 1; });
    rows.forEach(r => r.input.dispatchEvent(new Event('input', { bubbles: true })));
    list.innerHTML = ''; pool.innerHTML = '';
    ranked.forEach((r, i) => {
      const el = card(r, true); el.querySelector('.rk-num').textContent = MEDAL[i] || (i + 1);
      if (i < 3) el.classList.add('top' + (i + 1));
      list.appendChild(el);
    });
    rows.filter(r => !ranked.includes(r)).forEach(r => pool.appendChild(card(r, false)));
    ui.querySelector('#rkCount').textContent = ranked.length + '/14';
    ui.querySelector('#rkNext').textContent = ranked.length < 14 ? '👉 Zgjidh lëndën #' + (ranked.length + 1) : '✅ I rendite të gjitha lëndët!';
    ui.querySelector('#rkEmpty').style.display = ranked.length ? 'none' : 'block';
    ui.querySelector('#rkAll').style.display = ranked.length === 14 ? 'none' : '';
    if (celebrate && ranked.length === 14) boom();
  }
  pool.addEventListener('click', e => {
    const c = e.target.closest('.rk-card'); if (!c) return;
    ranked.push(rows.find(r => r.key === c.dataset.k)); sync(true);
  });
  ui.querySelector('#rkAll').addEventListener('click', () => {
    rows.forEach(r => { if (!ranked.includes(r)) ranked.push(r); }); sync(true);
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const li = b.closest('.rk-item'), i = ranked.findIndex(r => r.key === li.dataset.k);
    if (b.dataset.a === 'rm') ranked.splice(i, 1);
    else { const j = b.dataset.a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= ranked.length) return;[ranked[i], ranked[j]] = [ranked[j], ranked[i]]; }
    sync();
  });
  // Zvarritje (mouse + prekje) nga doreza ⠿
  let drag = null;
  list.addEventListener('pointerdown', e => {
    const g = e.target.closest('.rk-grip'); if (!g) return;
    drag = g.closest('.rk-item'); drag.classList.add('drag'); g.setPointerCapture(e.pointerId); e.preventDefault();
  });
  list.addEventListener('pointermove', e => {
    if (!drag) return;
    const t = document.elementsFromPoint(list.getBoundingClientRect().left + 20, e.clientY).find(x => x.classList && x.classList.contains('rk-item'));
    if (t && t !== drag) {
      const r = t.getBoundingClientRect();
      list.insertBefore(drag, e.clientY < r.top + r.height / 2 ? t : t.nextSibling);
    }
  });
  const endDrag = () => {
    if (!drag) return;
    ranked = Array.from(list.children).map(li => rows.find(r => r.key === li.dataset.k));
    drag = null; sync();
  };
  list.addEventListener('pointerup', endDrag); list.addEventListener('pointercancel', endDrag);

  function boom() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti'; document.body.appendChild(box);
    const cs = ['#c62f36', '#2a66bd', '#ffbf47', '#22b45a', '#fff'];
    for (let i = 0; i < 50; i++) {
      const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cs[i % 5];
      p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's'; box.appendChild(p);
    }
    setTimeout(() => box.remove(), 4000);
  }
  // Informacion i shkurtër: si të shërbejnë zgjedhjet për studimet e larta
  const p3 = document.getElementById('page3');
  new MutationObserver(() => {
    if (!p3.classList.contains('active')) return;
    const old = document.getElementById('rkType'); if (old) old.remove();
    const top = ranked.slice(0, 3); if (!top.length) return;
    const d = document.createElement('div'); d.id = 'rkType'; d.className = 'rk-type';
    d.innerHTML = '<h3>🎓 Si të shërbejnë zgjedhjet e tua</h3><ul>' +
      top.map((r, i) => '<li>' + MEDAL[i] + ' <b>' + r.nm + '</b> të hap rrugën drejt: ' + STUDIME[r.key] + '.</li>').join('') +
      '</ul><p>Është vetëm orientim: lëndët me zgjedhje të forcojnë bazën për fushat që të interesojnë, por programet e studimit kanë kushte të tyre pranimi.</p>';
    p3.querySelector('.recap').before(d);
  }).observe(p3, { attributes: true, attributeFilter: ['class'] });
  document.getElementById('myForm').addEventListener('reset', () => { ranked = []; sync(); });
  sync();
})();
