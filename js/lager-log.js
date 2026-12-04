// ═══ KATALOG → AKTIVNOST: dnevnik sinhronizacije lagera + upozorenje u CRM-u ═══
// Tabela lager_sync_log: svaki poziv edge funkcije lager-sync (ok / greska).
// Skripta u salonu šalje stanje radnim danima (pon–pet) u 14:00. Ako posle 14:45 poslednjeg radnog dana
// nema uspešne sinhronizacije, ili je poslednji pokušaj završen greškom — crveno upozorenje na vrhu CRM-a
// i «!» na kartici Katalog.

let lagerLogRows = [];

function lagerFmt(ts) {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// Od kada mora da postoji uspešna sinhronizacija: poslednji radni dan u 14:00 (posle 14:45 se računa i današnji)
function lagerExpectedSince(now = new Date()) {
  const d = new Date(now);
  d.setHours(14, 0, 0, 0);
  if (now.getHours() * 60 + now.getMinutes() < 14 * 60 + 45) d.setDate(d.getDate() - 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1);
  return new Date(d.getTime() - 30 * 60 * 1000);
}

function lagerHealth(rows) {
  const lastOk = rows.find(r => r.status === 'ok');
  const last = rows[0];
  if (!last) return { ok: false, text: 'Sinhronizacija lagera još nijednom nije prošla.' };
  if (last.status !== 'ok' && (!lastOk || new Date(last.created_at) > new Date(lastOk.created_at))) {
    return { ok: false, text: `Poslednja sinhronizacija lagera (${lagerFmt(last.created_at)}) završena je greškom: ${last.error || 'nepoznata greška'}` };
  }
  if (!lastOk) return { ok: false, text: 'Sinhronizacija lagera još nijednom nije prošla uspešno.' };
  if (new Date(lastOk.created_at) < lagerExpectedSince()) {
    return { ok: false, text: `Sinhronizacija lagera nije prošla od ${lagerFmt(lastOk.created_at)}. Proverite da li je računar sa programom u salonu bio uključen u 14:00.` };
  }
  return { ok: true, text: `Sinhronizacija radi. Poslednja: ${lagerFmt(lastOk.created_at)} — ${lastOk.items} artikala, na stanju ${lastOk.in_stock ?? '—'}, razlika za proveru ${lastOk.differences ?? 0}.` };
}

async function loadLagerLog() {
  const { data, error } = await sb.from('lager_sync_log')
    .select('created_at, status, items, in_stock, differences, error')
    .order('created_at', { ascending: false }).limit(90);
  if (error) { console.error(error); return null; }
  lagerLogRows = data || [];
  return lagerLogRows;
}

function renderLagerAlert() {
  const h = lagerHealth(lagerLogRows);
  const bar = document.getElementById('lager-alert');
  if (bar) {
    bar.style.display = h.ok ? 'none' : '';
    bar.innerHTML = h.ok ? '' : `⚠ ${escapeHtml(h.text)} <a href="#" onclick="switchSection('katalog'); showCatalogSub('aktivnost'); return false;">Aktivnost →</a>`;
  }
  const badge = document.getElementById('katalog-alert-badge');
  if (badge) badge.style.display = h.ok ? 'none' : '';
  const sub = document.getElementById('cat-sub-btn-aktivnost');
  if (sub) sub.classList.toggle('cat-subtab-alert', !h.ok);
}

function renderLagerLog() {
  const box = document.getElementById('cat-sub-aktivnost');
  if (!box) return;
  const h = lagerHealth(lagerLogRows);
  const rows = lagerLogRows.map(r => `<tr class="${r.status === 'ok' ? '' : 'lager-log-err'}">
      <td>${lagerFmt(r.created_at)}</td>
      <td>${r.status === 'ok' ? '<span class="lager-ok-mark">✓ OK</span>' : '<span class="lager-err-mark">✕ Greška</span>'}</td>
      <td>${r.items ?? '—'}</td><td>${r.in_stock ?? '—'}</td><td>${r.differences ?? '—'}</td>
      <td>${escapeHtml(r.error || '')}</td></tr>`).join('');
  box.innerHTML = `
    <div class="lager-box ${h.ok ? 'lager-ok' : 'lager-bad'}">${h.ok ? '✓' : '⚠'} ${escapeHtml(h.text)}</div>
    <div class="lager-log-head">
      <span>Skripta na računaru sa programom šalje stanje lagera radnim danima u 14:00 (samo čita bazu programa). Subotom i nedeljom se ne očekuje.</span>
      <button class="btn-secondary" onclick="refreshLagerActivity()">Osveži</button>
    </div>
    <table class="lager-log">
      <thead><tr><th>Vreme</th><th>Status</th><th>Artikala</th><th>Na stanju</th><th>Razlike</th><th>Napomena</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6">Još nema zapisa.</td></tr>'}</tbody>
    </table>`;
}

async function refreshLagerActivity() {
  await loadLagerLog();
  renderLagerLog();
  renderLagerAlert();
}

function showCatalogSub(name) {
  ['okviri', 'aktivnost'].forEach(n => {
    const el = document.getElementById('cat-sub-' + n);
    if (el) el.style.display = n === name ? '' : 'none';
    const b = document.getElementById('cat-sub-btn-' + n);
    if (b) b.classList.toggle('active', n === name);
  });
  if (name === 'aktivnost') refreshLagerActivity();
}

// Provera pri otvaranju CRM-a i svakih 30 minuta
async function initLagerHealth() {
  await loadLagerLog();
  renderLagerAlert();
  setInterval(async () => { await loadLagerLog(); renderLagerAlert(); }, 30 * 60 * 1000);
}
