// Faqja 1: fushat e plotësuara dalin jeshile, ato të paplotësuara të kuqe.
(function () {
  const ids = ['NrPersonalNxenesi', 'emrin', 'mbiemrin', 'klasa', 'emri', 'mbiemri'];
  const els = ids.map(id => document.getElementById(id)).filter(Boolean);
  const np = document.getElementById('NrPersonalNxenesi');

  function plotesuar(el) {
    const v = (el.value || '').trim();
    if (el === np) return v.length === 10 && !np.classList.contains('invalid');
    return v !== '';
  }
  function refresh() {
    els.forEach(el => {
      const ok = plotesuar(el);
      el.classList.toggle('st-ok', ok);
      el.classList.toggle('st-bad', !ok);
    });
  }
  // setTimeout(0) që të lexohet vlera pasi skripti kryesor ta ketë plotësuar automatikisht
  const later = () => setTimeout(refresh, 0);
  els.forEach(el => ['input', 'change', 'keyup'].forEach(ev => el.addEventListener(ev, later)));
  // kur ndryshon klasa (p.sh. invalid / autofilled) rifresko
  els.forEach(el => new MutationObserver(refresh).observe(el, { attributes: true, attributeFilter: ['class', 'disabled'] }));
  document.getElementById('myForm').addEventListener('reset', later);
  refresh();
})();
