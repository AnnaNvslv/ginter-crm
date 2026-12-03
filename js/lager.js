// ═══ KATALOG ↔ LAGER (program za knjigovodstvo) ═══
// Tabelu `lager` puni edge funkcija `lager-sync` jednom dnevno (skripta u salonu u 14:00 samo čita roba.dbf).
// Ovde se prikazuju razlike između lagera i kataloga. Ništa se ne menja automatski:
// «Prodat» / «Vrati na sajt» menjaju frames.is_sold, «Ostavi» sakriva razliku dok se lager za tu šifru ne promeni.
// Pravila su ista kao u edge funkciji lager-sync.

let lagerRows = new Map();   // šifra -> { qty, price, name, synced_at }
let lagerAck = new Map();    // šifra -> qty_at_ack
let lagerOpen = false;

function lagerDifferences() {
  const byCode = new Map();
  (catalogRows || []).forEach(f => {
    const c = (f.code || '').trim();
    if (!c) return;
    if (!byCode.has(c)) byCode.set(c, []);
    byCode.get(c).push(f);
  });
  const out = [];
  byCode.forEach((fr, code) => {
    const on = fr.filter(f => !f.is_sold).length;
    const sold = fr.length - on;
    const l = lagerRows.get(code);
    const qty = l ? Number(l.qty) : null;
    let kind = '';
    if (qty === null) { if (on > 0) kind = 'nepoznata'; }
    else if (on > Math.max(qty, 0)) kind = 'prodat';
    else if (sold > 0 && qty > on) kind = 'vrati';
    if (!kind) return;
    if (lagerAck.has(code) && lagerAck.get(code) === qty) return;
    out.push({ code, kind, on, sold, qty, frames: fr, lagerName: l ? l.name : '' });
  });
  return out.sort((a, b) => a.code.localeCompare(b.code));
}

async function loadLagerPanel() {
  const [l, a] = await Promise.all([
    fetchAllRows(() => sb.from('lager').select('code, qty, price, name, synced_at').order('code')),
    sb.from('lager_ack').select('code, qty_at_ack'),
  ]);
  const lData = (l && l.data) || [];
  lagerRows = new Map(lData.map(r => [r.code, r]));
  lagerAck = new Map(((a && a.data) || []).map(r => [r.code, r.qty_at_ack === null ? null : Number(r.qty_at_ack)]));
  renderLagerPanel();
}

function lagerSyncedText() {
  let last = '';
  lagerRows.forEach(r => { if (r.synced_at > last) last = r.synced_at; });
  if (!last) return '';
  const d = new Date(last);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}. u ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function renderLagerPanel() {
  const box = document.getElementById('lager-panel');
  if (!box) return;
  if (!lagerRows.size) {
    box.innerHTML = '<div class="lager-box lager-empty">Lager iz programa još nije učitan — skripta u salonu šalje stanje svaki dan u 14:00.</div>';
    return;
  }
  const diff = lagerDifferences();
  const when = lagerSyncedText();
  if (!diff.length) {
    box.innerHTML = `<div class="lager-box lager-ok">✓ Katalog se slaže sa lagerom · lager pročitan ${when}</div>`;
    return;
  }
  const label = { prodat: 'Prodat?', vrati: 'Vratiti na sajt?', nepoznata: 'Šifra ne postoji u programu' };
  const items = diff.map(d => {
    const head = `<div class="lager-item-h"><b>${escapeHtml(d.code)}</b> · ${escapeHtml(frameTitle(d.frames[0]))}
      <span class="lager-nums">lager: <b>${d.qty === null ? '—' : d.qty}</b> · na sajtu: <b>${d.on}</b>${d.sold ? ` · prodato: ${d.sold}` : ''}</span>
      <span class="cat-pill ${d.kind === 'prodat' ? 'cat-pill-sale' : 'cat-pill-ucenjeno'}">${label[d.kind]}</span></div>`;
    const list = d.kind === 'vrati' ? d.frames.filter(f => f.is_sold) : d.frames.filter(f => !f.is_sold);
    const rows = list.map(f => {
      const ph = Array.isArray(f.photos) && f.photos[0] ? `<img src="${escAttr(f.photos[0])}" alt="">` : '<span class="lager-noph"></span>';
      const btn = d.kind === 'prodat' ? `<button class="btn-secondary" onclick="lagerSetSold('${f.id}', true)">Prodat</button>`
        : d.kind === 'vrati' ? `<button class="btn-secondary" onclick="lagerSetSold('${f.id}', false)">Vrati na sajt</button>`
        : `<button class="btn-secondary" onclick="openEditFrameModal('${f.id}')">Otvori okvir</button>`;
      return `<div class="lager-frame">${ph}<span>${escapeHtml(frameTitle(f))}${f.color ? ` · ${escapeHtml(f.color)}` : ''}</span>${btn}</div>`;
    }).join('');
    const ln = d.lagerName ? `<div class="lager-lname">U programu: ${escapeHtml(d.lagerName)}</div>` : '';
    return `<div class="lager-item">${head}${ln}${rows}<div class="lager-actions"><button class="btn-link" onclick="lagerAckCode('${escAttr(d.code)}')">Ostavi kako jeste</button></div></div>`;
  }).join('');
  box.innerHTML = `<div class="lager-box lager-warn">
    <div class="lager-title" onclick="lagerOpen = !lagerOpen; renderLagerPanel()">
      ⚠ Razlike sa lagerom: <b>${diff.length}</b> <span class="lager-when">· lager pročitan ${when}</span>
      <span class="lager-toggle">${lagerOpen ? 'Sakrij ▲' : 'Prikaži ▼'}</span></div>
    ${lagerOpen ? `<div class="lager-hint">Ništa se ne menja automatski. «Prodat» skida okvir sa stanja (na sajtu ostaje kao «nema na stanju — moguće poručiti»). «Ostavi kako jeste» sakriva razliku dok se lager za tu šifru ne promeni.</div>${items}` : ''}
  </div>`;
}

async function lagerSetSold(id, sold) {
  const { error } = await sb.from('frames').update({ is_sold: sold }).eq('id', id);
  if (error) { toast('Greška pri čuvanju', true); return; }
  const f = catalogRows.find(x => x.id === id);
  if (f) f.is_sold = sold;
  toast(sold ? 'Okvir označen kao prodat' : 'Okvir vraćen na stanje');
  renderCatalogGrid();
  renderLagerPanel();
}

async function lagerAckCode(code) {
  const l = lagerRows.get(code);
  const qty = l ? Number(l.qty) : null;
  const { error } = await sb.from('lager_ack').upsert({ code, qty_at_ack: qty, acked_at: new Date().toISOString() }, { onConflict: 'code' });
  if (error) { toast('Greška pri čuvanju', true); return; }
  lagerAck.set(code, qty);
  renderLagerPanel();
}

// Posle učitavanja kataloga učitaj i lager
(function wireLager() {
  const orig = loadCatalogSection;
  loadCatalogSection = async function (...args) {
    await orig.apply(this, args);
    await loadLagerPanel();
  };
})();
