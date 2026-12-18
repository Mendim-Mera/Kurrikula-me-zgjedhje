// Kërkesë për ndryshim zgjedhjesh nga nxënësit që e kanë plotësuar tashmë formularin.
// SETUP: te Coda krijo një tabelë "Kërkesat" me kolonat (emrat saktësisht):
//   Numri personal, Emri, Mbiemri, Klasa, Arsyeja, Statusi, Përgjigjja
// Statusi: zgjedhje me 3 vlera: Në pritje / Pranuar / Refuzuar. Përgjigjja: tekst i lirë (opsional) që e sheh nxënësi.
// pastaj ngjit ID-në e tabelës këtu (duket si grid-xxxxxxxx):
const KERKESAT_TABLE_ID = 'grid-6HwdITIJme';

(function () {
  const g = id => document.getElementById(id);
  const lokale = {}; // kërkesat e dërguara tani, para se Coda t'i kthejë në listë
  const m = document.createElement('div');
  m.className = 'kr-bg'; m.hidden = true;
  m.innerHTML = '<div class="kr-box" role="dialog" aria-modal="true"><button type="button" class="kr-x" aria-label="Mbyll">✕</button>' +
    '<div id="krForm"><h3>✏️ Kërkesë për ndryshim zgjedhjesh</h3><p class="kr-who" id="krWho"></p>' +
    '<label for="krArsye">Pse dëshiron ta ndryshosh? Shkruaj shkurt ç\'duhet ndryshuar.</label>' +
    '<textarea id="krArsye" rows="4" maxlength="500" placeholder="P.sh. Dua të vendos Fizikën para Kimisë…"></textarea>' +
    '<label class="kr-ck"><input type="checkbox" id="krPrind"> Prindi ose kujdestari është në dijeni të kësaj kërkese</label>' +
    '<div class="kr-err" id="krErr"></div>' +
    '<button type="button" class="btn" id="krSend">Dërgo kërkesën</button></div>' +
    '<div id="krOk" hidden><div class="kr-big">✅</div><h3>Kërkesa u dërgua!</h3><p>Administratori do ta shqyrtojë. Për të parë përgjigjen, kthehu në formular dhe shkruaj përsëri numrin tënd personal: statusi shfaqet aty.</p><button type="button" class="btn ghost" id="krClose">Mbyll</button></div></div>';
  document.body.appendChild(m);
  const close = () => { m.hidden = true; };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.kr-x') || e.target.id === 'krClose') close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  g('btnKerkese').addEventListener('click', () => {
    g('krWho').textContent = (g('emrin').value + ' ' + g('mbiemrin').value).trim() + ' · ' + g('klasa').value + ' · ' + g('NrPersonalNxenesi').value;
    g('krForm').hidden = false; g('krOk').hidden = true; g('krErr').textContent = ''; g('krArsye').value = ''; g('krPrind').checked = false;
    m.hidden = false; g('krArsye').focus();
  });
  g('krSend').addEventListener('click', async () => {
    const err = g('krErr'), arsye = g('krArsye').value.trim(), btn = g('krSend');
    if (!KERKESAT_TABLE_ID) { err.textContent = 'Kjo veçori nuk është aktivizuar ende. Kontakto administratorin e shkollës.'; return; }
    if (arsye.length < 10) { err.textContent = 'Shkruaj të paktën pak fjalë për ndryshimin që do.'; return; }
    if (!g('krPrind').checked) { err.textContent = 'Konfirmo që prindi ose kujdestari është në dijeni.'; return; }
    btn.disabled = true; btn.textContent = 'Duke dërguar…'; err.textContent = '';
    try {
      // Një nxënës lejohet vetëm një kërkesë: kontrollo përsëri në Coda para dërgimit
      const nr0 = g('NrPersonalNxenesi').value;
      if (lokale[nr0] || await kerkesaEFundit(nr0)) {
        err.textContent = 'Ke dërguar tashmë një kërkesë. Lejohet vetëm një kërkesë për nxënës.';
        btn.disabled = false; btn.textContent = 'Dërgo kërkesën'; kontrolloStatusin(); return;
      }
      const r = await fetch('https://coda.io/apis/v1/docs/DJONJb548H/tables/' + KERKESAT_TABLE_ID + '/rows', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + CODA_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: [{ cells: [
          { column: 'Numri personal', value: g('NrPersonalNxenesi').value },
          { column: 'Emri', value: g('emrin').value }, { column: 'Mbiemri', value: g('mbiemrin').value },
          { column: 'Klasa', value: g('klasa').value }, { column: 'Arsyeja', value: arsye },
          { column: 'Statusi', value: 'Në pritje' }] }] })
      });
      const j = await r.json();
      if (j.addedRowIds && j.addedRowIds.length) { g('krForm').hidden = true; g('krOk').hidden = false; lokale[g('NrPersonalNxenesi').value] = Date.now(); kontrolloStatusin(); }
      else err.textContent = 'Kërkesa nuk u dërgua. Provo përsëri ose kontakto administratorin.';
    } catch (e) { err.textContent = 'Gabim lidhjeje. Provo përsëri.'; }
    btn.disabled = false; btn.textContent = 'Dërgo kërkesën';
  });

  // ===== Statusi i kërkesës: nxënësi e sheh vetë kur shkruan numrin personal =====
  const box = document.createElement('div'); box.className = 'kr-status'; box.id = 'krStatus'; box.hidden = true;
  g('page12Error').before(box);
  async function kerkesaEFundit(nr) {
    const base = 'https://coda.io/apis/v1/docs/DJONJb548H/tables/' + KERKESAT_TABLE_ID + '/rows?useColumnNames=true&limit=200';
    const h = { headers: { 'Authorization': 'Bearer ' + CODA_TOKEN } };
    let r = await fetch(base + '&query=' + encodeURIComponent('"Numri personal":' + JSON.stringify(nr)), h);
    if (!r.ok) r = await fetch(base, h);
    if (!r.ok) throw new Error('kerkesat');
    const items = ((await r.json()).items || []).filter(x => x.values && x.values['Numri personal'] === nr);
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return items[0] || null;
  }
  async function kontrolloStatusin() {
    const np = g('NrPersonalNxenesi'), nr = np.value, btn = g('btnKerkese');
    box.hidden = true; btn.hidden = false;
    if (!KERKESAT_TABLE_ID || nr.length !== 10 || !g('emrin').classList.contains('autofilled')) return;
    let k = null, ek = null;
    try { [k, ek] = await Promise.all([kerkesaEFundit(nr), nrPersonalEkziston(nr)]); } catch (e) { return; }
    if (np.value !== nr) return;
    const eRe = lokale[nr] && (!k || new Date(k.createdAt).getTime() < lokale[nr] - 5000);
    if (!k && !eRe) return;
    const st = eRe ? 'në pritje' : String(k.values['Statusi'] || '').toLowerCase(), pergj = !eRe && k.values['Përgjigjja'] ? ' ' + k.values['Përgjigjja'] : '';
    let html = '', cls = '';
    btn.hidden = true; // kërkesa e dytë nuk lejohet kurrë, çfarëdo statusi të ketë e para
    if (st.includes('pritje')) { cls = 'wait'; html = '⏳ <b>Kërkesa jote është në pritje.</b> Administratori ende nuk e ka shqyrtuar.'; }
    else if (st.includes('pranuar')) {
      cls = 'ok';
      html = ek === false ? '✅ <b>Kërkesa u pranua!</b> Tani mund ta plotësosh formularin përsëri me zgjedhjet e reja.' + pergj
                          : '✅ <b>Kërkesa jote u pranua dhe u përdor.</b> Nuk lejohet kërkesë tjetër për ndryshim.';
    } else if (st.includes('refuz')) { cls = 'no'; html = '❌ <b>Kërkesa u refuzua.</b> Nuk lejohet kërkesë tjetër për ndryshim.' + pergj; }
    else { cls = 'wait'; html = 'ℹ️ Ke dërguar tashmë një kërkesë për ndryshim.'; }
    if (html) { box.className = 'kr-status ' + cls; box.innerHTML = html; box.hidden = false; }
  }
  g('NrPersonalNxenesi').addEventListener('input', () => setTimeout(kontrolloStatusin, 0));
  kontrolloStatusin();
})();
