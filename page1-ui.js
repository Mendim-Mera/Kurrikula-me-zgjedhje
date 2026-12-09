// Pjesa e parë e formularit: mesazh mirëseardhjeje me avatar që del sapo numri personal njihet.
(function () {
  const np = document.getElementById('NrPersonalNxenesi'), w = document.getElementById('welcome');
  const av = document.getElementById('wAv'), t = document.getElementById('wTitle'), sub = document.getElementById('wSub');
  const g = id => document.getElementById(id);
  const cols = ['#2a66bd', '#c62f36', '#16a34a', '#d97706', '#7c3aed', '#0891b2'];
  function update() {
    const em = g('emrin').value.trim(), mb = g('mbiemrin').value.trim(), kl = g('klasa').value;
    if (np.value.length === 10 && g('emrin').classList.contains('autofilled') && em) {
      const nm = em.charAt(0).toUpperCase() + em.slice(1).toLowerCase();
      av.textContent = (em[0] + (mb[0] || '')).toUpperCase();
      av.style.background = cols[(em.length + mb.length) % cols.length];
      t.textContent = 'Mirë se vjen, ' + nm + '! 👋';
      sub.textContent = 'Klasa ' + kl + ' · tani zgjidh lëndët që të ngjallin kureshtje.';
      if (!w.classList.contains('ok')) { w.classList.add('ok'); w.style.animation = 'none'; void w.offsetWidth; w.style.animation = ''; }
    } else {
      w.classList.remove('ok'); av.textContent = '🎓'; av.style.background = '';
      t.textContent = 'Mirë se erdhe!';
      sub.textContent = np.value.length === 10 ? 'Po kërkojmë numrin tënd…' : 'Shkruaj numrin personal për të filluar.';
    }
    np.classList.toggle('valid', w.classList.contains('ok'));
  }
  np.addEventListener('input', () => setTimeout(update, 0));
  update();
})();
