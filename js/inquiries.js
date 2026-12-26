// ═══ UPITI — CENA STAKALA PO RECEPTU (sa sajta) ═══
// Tabela public.lens_inquiries — upisuje je Edge funkcija lens-inquiry (service role).
// U Telegram stiže samo obaveštenje bez ličnih podataka; ime, kontakt i recept vide se samo ovde.
// Upiti se sami brišu posle 12 meseci (pg_cron «privacy-cleanup»).

let inquiryRows = [];
let inquiryFilter = 'nova';
let activeInquiryId = null;

const INQ_STATUSES = {
  nova:       { label: 'Nov',        cls: 'res-nova' },
  odgovoreno: { label: 'Odgovoreno', cls: 'res-kupljena' },
};
const INQ_WHO = { dete: 'Dete', odrasli: 'Odrasli' };
const INQ_GLASSES = { daljina: 'Za daljinu', blizina: 'Za blizinu', progresivne: 'Progresivne', ne_znam: 'Ne zna vrstu' };
const INQ_VIA = { email: 'E-mail', viber: 'Viber', telegram: 'Telegram', whatsapp: 'WhatsApp', poziv: 'Poziv' };

const inqStatus = r => r.status === 'nova' ? 'nova' : 'odgovoreno';
const inqPill = r => `<span class="res-pill ${INQ_STATUSES[inqStatus(r)].cls}">${INQ_STATUSES[inqStatus(r)].label}</span>`;
const inqKind = r => [INQ_WHO[r.who], INQ_GLASSES[r.glasses]].filter(Boolean).join(' · ');
const inqNum = n => n == null || n === '' ? '—' : (Number(n) > 0 ? '+' : Number(n) < 0 ? '−' : '') + Math.abs(Number(n)).toFixed(2);

// Broj u međunarodnom obliku (Srbija podrazumevano): 064 123 4567 → 381641234567
function inqIntl(contact) {
  const d = String(contact || '').replace(/\D/g, '');
  if (String(contact || '').trim().startsWith('+')) return d;
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('0')) return '381' + d.slice(1);
  return d.length <= 9 ? '381' + d : d;
}

function inqReplyLink(r) {
  const c = String(r.contact || '').trim(), n = inqIntl(c);
  const isPhone = /^[+\d\s()\/.-]+$/.test(c);
  if (r.reply_via === 'email') return { href: 'mailto:' + encodeURIComponent(c).replace('%40', '@') + '?subject=' + encodeURIComponent('Optika Ginter'), label: 'Napišite e-mail' };
  if (r.reply_via === 'viber') return { href: 'viber://chat?number=%2B' + n, label: 'Otvorite Viber' };
  if (r.reply_via === 'whatsapp') return { href: 'https://wa.me/' + n, label: 'Otvorite WhatsApp' };
  if (r.reply_via === 'telegram') return { href: 'https://t.me/' + (isPhone ? '+' + n : encodeURIComponent(c.replace(/^@/, ''))), label: 'Otvorite Telegram' };
  return { href: 'tel:+' + n, label: 'Pozovite' };
}

async function loadInquiriesSection() {
  const { data, error } = await sb.from('lens_inquiries').select('*')
    .order('created_at', { ascending: false }).limit(500);
  if (error) { toast('Greška pri učitavanju upita', true); return; }
  inquiryRows = data || [];
  updateInquiriesBadge(inquiryRows.filter(r => r.status === 'nova').length);
  renderInquiriesSection();
}

function setInquiryFilter(f) {
  inquiryFilter = f;
  renderInquiriesSection();
}

function renderInquiriesSection() {
  const cnt = k => inquiryRows.filter(r => inqStatus(r) === k).length;
  const pill = (key, label, n) => `
    <button type="button" class="res-filter ${inquiryFilter === key ? 'active' : ''}" onclick="setInquiryFilter('${key}')">
      ${label}${n ? ` <span>${n}</span>` : ''}</button>`;
  document.getElementById('inq-filters').innerHTML =
    pill('nova', 'Novi', cnt('nova')) + pill('odgovoreno', 'Odgovoreno', cnt('odgovoreno')) + pill('sve', 'Svi', inquiryRows.length);

  const rows = inquiryRows.filter(r => inquiryFilter === 'sve' || inqStatus(r) === inquiryFilter);
  const wrap = document.getElementById('inq-table-wrap');
  if (!rows.length) {
    wrap.innerHTML = `<div class="empty-state" style="height:auto;padding:40px;">${inquiryFilter === 'nova' ? 'Nema novih upita' : 'Nema upita'}</div>`;
    return;
  }
  wrap.innerHTML = `
    <table class="data-table res-table">
      <thead><tr><th>Klijent</th><th>Naočare</th><th>Primljeno</th><th>Status</th><th class="res-del"></th></tr></thead>
      <tbody>
        ${rows.map(r => `
          <tr onclick="openInquiryModal('${r.id}')">
            <td><div class="res-strong">${escapeHtml(r.name || '—')}</div>
                <div class="res-sub">${INQ_VIA[r.reply_via] || ''}: ${escapeHtml(r.contact || '')}${r.no_call ? ' · <b>ne zvati</b>' : ''}</div></td>
            <td>${escapeHtml(inqKind(r) || '—')}</td>
            <td class="res-sub">${fmtDateTime(r.created_at)}</td>
            <td>${inqPill(r)}</td>
            <td class="res-del"><button type="button" class="res-del-btn" title="Obriši upit" aria-label="Obriši upit" onclick="event.stopPropagation(); deleteInquiry('${r.id}')">✕</button></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function inqEyeRow(label, e) {
  e = e || {};
  const pr = e.pr ? `${Number(e.pr).toFixed(2)} Δ ${escapeHtml(e.base || '')}` : '—';
  return `<tr><td class="res-strong">${label}</td><td>${inqNum(e.sph)}</td><td>${inqNum(e.cyl)}</td><td>${e.ax == null || e.ax === '' ? '—' : escapeHtml(e.ax) + '°'}</td><td>${inqNum(e.add)}</td><td>${pr}</td></tr>`;
}

function openInquiryModal(id) {
  const r = inquiryRows.find(x => x.id === id);
  if (!r) return;
  activeInquiryId = id;
  const link = inqReplyLink(r), done = inqStatus(r) === 'odgovoreno';
  document.getElementById('inq-modal-content').innerHTML = `
    ${r.no_call ? '<div style="margin-bottom:10px;"><span class="res-pill res-nova">Ne zvati, samo poruka</span></div>' : ''}
    <div style="font-size:19px;" class="res-strong">${escapeHtml(r.name || '')}</div>
    <div class="res-sub">Odgovor: ${INQ_VIA[r.reply_via] || ''}</div>
    <div class="res-phone-link">${escapeHtml(r.contact || '')}</div>
    <div class="res-sub" style="margin-top:4px;">Primljeno ${fmtDateTime(r.created_at)} · jezik ${escapeHtml((r.lang || '').toUpperCase() || '—')}${done && r.answered_at ? ` · odgovoreno ${fmtDateTime(r.answered_at)}` : ''}</div>
    <div style="margin:12px 0;display:flex;gap:10px;flex-wrap:wrap;">
      <a class="btn-primary" style="text-decoration:none;" href="${escapeHtml(link.href)}" target="_blank" rel="noopener">${link.label}</a>
      <button type="button" class="btn-secondary" onclick="copyInquiryContact()">Kopiraj kontakt</button>
    </div>
    <label>Recept${inqKind(r) ? ' · ' + escapeHtml(inqKind(r)) : ''}</label>
    <div style="overflow-x:auto;">
      <table class="data-table inq-rx">
        <thead><tr><th></th><th>SPH</th><th>CYL</th><th>AX</th><th>ADD</th><th>Prizma</th></tr></thead>
        <tbody>${inqEyeRow('OD', r.od)}${inqEyeRow('OS', r.os)}</tbody>
      </table>
    </div>
    ${r.comment ? `<label style="margin-top:14px;">Poruka klijenta</label><div>${escapeHtml(r.comment)}</div>` : ''}
    <label style="margin-top:14px;">Beleška</label>
    <div style="display:flex;gap:10px;align-items:flex-start;">
      <textarea id="inq-note" rows="2" style="flex:1;font-family:inherit;font-size:17px;padding:12px;border:1px solid var(--border);border-radius:14px;">${escapeHtml(r.note || '')}</textarea>
      <button type="button" class="btn-secondary" onclick="saveInquiryNote()">Sačuvaj</button>
    </div>
    <div style="margin-top:16px;display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;">
      <button type="button" class="${done ? 'btn-secondary' : 'btn-primary'}" onclick="toggleInquiryDone()">${done ? 'Vrati u nove' : 'Označi kao odgovoreno'}</button>
      <button type="button" class="btn-secondary" style="color:#C0392B;border-color:#C0392B;" onclick="deleteInquiry('${r.id}')">Obriši upit</button>
    </div>`;
  openModal('inq-modal');
}

async function copyInquiryContact() {
  const r = inquiryRows.find(x => x.id === activeInquiryId);
  if (!r) return;
  try { await navigator.clipboard.writeText(r.contact || ''); toast('Kontakt je kopiran'); }
  catch (e) { toast('Kopiranje nije uspelo', true); }
}

async function toggleInquiryDone() {
  const r = inquiryRows.find(x => x.id === activeInquiryId);
  if (!r) return;
  const upd = inqStatus(r) === 'nova'
    ? { status: 'odgovoreno', answered_at: new Date().toISOString() }
    : { status: 'nova', answered_at: null };
  const { data, error } = await sb.from('lens_inquiries').update(upd).eq('id', r.id).select('id');
  if (error || !data?.length) { toast('Greška pri čuvanju', true); return; }
  Object.assign(r, upd);
  updateInquiriesBadge(inquiryRows.filter(x => x.status === 'nova').length);
  renderInquiriesSection();
  closeModal('inq-modal');
}

async function saveInquiryNote() {
  const r = inquiryRows.find(x => x.id === activeInquiryId);
  if (!r) return;
  const note = document.getElementById('inq-note').value.trim() || null;
  const { data, error } = await sb.from('lens_inquiries').update({ note }).eq('id', r.id).select('id');
  if (error || !data?.length) { toast('Greška pri čuvanju', true); return; }
  r.note = note;
  toast('Beleška sačuvana');
}

// Trajno brisanje (podaci o zdravlju): red se uklanja iz baze, npr. na zahtev klijenta
async function deleteInquiry(id) {
  const r = inquiryRows.find(x => x.id === id);
  if (!r) return;
  if (!confirm(`Trajno obrisati upit?\n\n${r.name || 'bez imena'}, ${fmtDateTime(r.created_at)}\n\nPodaci se ne mogu vratiti.`)) return;
  const { data, error } = await sb.from('lens_inquiries').delete().eq('id', id).select('id');
  if (error || !data?.length) { toast('Greška pri brisanju upita', true); return; }
  inquiryRows = inquiryRows.filter(x => x.id !== id);
  if (activeInquiryId === id) { activeInquiryId = null; closeModal('inq-modal'); }
  updateInquiriesBadge(inquiryRows.filter(x => x.status === 'nova').length);
  renderInquiriesSection();
  toast('Upit obrisan');
}

function updateInquiriesBadge(count) {
  const el = document.getElementById('inq-count');
  if (!el) return;
  el.textContent = count;
  el.style.display = count ? '' : 'none';
}

async function refreshInquiriesBadge() {
  const { count } = await sb.from('lens_inquiries').select('id', { count: 'exact', head: true }).eq('status', 'nova');
  if (typeof count === 'number') updateInquiriesBadge(count);
}

function initInquiries() {
  // Linkovi iz Telegram obaveštenja: crm.html#upiti, crm.html#rezervacije
  const open = () => {
    const h = location.hash.slice(1);
    if (h === 'upiti' || h === 'rezervacije') { switchSection(h); history.replaceState(null, '', location.pathname + location.search); }
  };
  addEventListener('hashchange', open);
  open();
  refreshInquiriesBadge();
  setInterval(() => {
    if (document.hidden) return;
    if (currentSection === 'upiti' && !document.querySelector('.modal-overlay.active')) loadInquiriesSection();
    else refreshInquiriesBadge();
  }, 60000);
}
