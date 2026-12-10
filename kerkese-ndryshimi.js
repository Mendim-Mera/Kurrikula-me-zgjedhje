// Kërkesë për ndryshim zgjedhjesh nga nxënësit që e kanë plotësuar tashmë formularin.
// SETUP: te Coda krijo një tabelë "Kërkesat" me kolonat (emrat saktësisht):
//   Numri personal, Emri, Mbiemri, Klasa, Arsyeja, Statusi
// pastaj ngjit ID-në e tabelës këtu (duket si grid-xxxxxxxx):
const KERKESAT_TABLE_ID = 'grid-6HwdITIJme';

(function () {
  const g = id => document.getElementById(id);
  const m = document.createElement('div');
  m.className = 'kr-bg'; m.hidden = true;
  m.innerHTML = '<div class="kr-box" role="dialog" aria-modal="true"><button type="button" class="kr-x" aria-label="Mbyll">✕</button>' +
    '<div id="krForm"><h3>✏️ Kërkesë për ndryshim zgjedhjesh</h3><p class="kr-who" id="krWho"></p>' +
    '<label for="krArsye">Pse dëshiron ta ndryshosh? Shkruaj shkurt ç\'duhet ndryshuar.</label>' +
    '<textarea id="krArsye" rows="4" maxlength="500" placeholder="P.sh. Dua të vendos Fizikën para Kimisë…"></textarea>' +
    '<label class="kr-ck"><input type="checkbox" id="krPrind"> Prindi ose kujdestari është në dijeni të kësaj kërkese</label>' +
    '<div class="kr-err" id="krErr"></div>' +
    '<button type="button" class="btn" id="krSend">Dërgo kërkesën</button></div>' +
    '<div id="krOk" hidden><div class="kr-big">✅</div><h3>Kërkesa u dërgua!</h3><p>Administratori do ta shqyrtojë dhe do të njoftohesh nëse ndryshimi pranohet.</p><button type="button" class="btn ghost" id="krClose">Mbyll</button></div></div>';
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
      if (j.addedRowIds && j.addedRowIds.length) { g('krForm').hidden = true; g('krOk').hidden = false; }
      else err.textContent = 'Kërkesa nuk u dërgua. Provo përsëri ose kontakto administratorin.';
    } catch (e) { err.textContent = 'Gabim lidhjeje. Provo përsëri.'; }
    btn.disabled = false; btn.textContent = 'Dërgo kërkesën';
  });
})();
