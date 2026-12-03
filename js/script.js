(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const WA = 'https://wa.me/919461100885';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};
const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page;

/* ---------- shell ---------- */
$('#year') && ($('#year').textContent = new Date().getFullYear());
const toggle = $('.nav-toggle'), nav = $('#nav');
toggle.addEventListener('click', () => {
  const o = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', o); toggle.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
});
nav.addEventListener('click', e => { if (e.target.closest('a')) nav.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') nav.classList.remove('open'); });
const topBtn = $('.to-top');
addEventListener('scroll', () => { topBtn.hidden = scrollY < 500; }, { passive: true });
topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href);
  if (u.origin === location.origin && u.pathname !== location.pathname && /\.html?$|\/$/.test(u.pathname) && location.protocol !== 'file:' || (location.protocol === 'file:' && /\.html/.test(a.getAttribute('href')) && !a.getAttribute('href').startsWith('#'))) {
    e.preventDefault(); document.body.classList.add('leaving'); setTimeout(() => { location.href = a.href; }, 180);
  }
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));

/* ---------- wishlist ---------- */
let wish = new Set(store.get('jr_wishlist', []));
const updWish = () => { $('#wishCount').textContent = wish.size; };
updWish();
function toggleWish(id) { wish.has(id) ? wish.delete(id) : wish.add(id); store.set('jr_wishlist', [...wish]); updWish(); }

/* ---------- cards ---------- */
const prod = id => JR_PRODUCTS.find(p => p.id === id);
function card(p) {
  const w = wish.has(p.id);
  return `<article class="card" data-id="${p.id}"><div class="img"><img loading="lazy" src="${p.img}" width="800" height="600" alt="${esc(p.name)} design inspiration">
<span class="badge">Design inspiration</span><button class="heart" aria-pressed="${w}" aria-label="${w ? 'Remove' : 'Save'} ${esc(p.name)} ${w ? 'from' : 'to'} saved designs">&#9825;</button></div>
<div class="body"><h3>${esc(p.name)}</h3><p class="meta"><b>${esc(p.cat)}</b></p><p class="meta">${esc(p.material)} &bull; ${esc(p.style)}</p>
<p class="desc">${esc(p.desc)}</p><div class="acts"><button class="btn btn-dark" data-view="${p.id}">View Details</button>
<a class="btn btn-gold" href="order.html?category=${p.catSlug}&amp;style=${slug(p.style)}&amp;material=${slug(p.material)}&amp;product=${p.id}">Enquire Now</a></div></div></article>`;
}
function bindCards(root) {
  root.addEventListener('click', e => {
    const v = e.target.closest('[data-view]'); if (v) return openModal(v.dataset.view, v);
    const h = e.target.closest('.heart'); if (h) {
      const id = h.closest('.card').dataset.id; toggleWish(id);
      const on = wish.has(id), n = prod(id).name;
      h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', `${on ? 'Remove' : 'Save'} ${n} ${on ? 'from' : 'to'} saved designs`);
      if (page === 'designs' && $('#fWish').checked) applyFilters();
    }
  });
}

/* ---------- modal ---------- */
let modal, lastFocus;
function openModal(id, opener) {
  const p = prod(id), m = JR_MATERIALS.find(x => x.name === p.material);
  lastFocus = opener || document.activeElement;
  if (!modal) {
    modal = document.createElement('div'); modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.modal-x')) closeModal(); });
    document.addEventListener('keydown', e => { if (modal.hidden) return; if (e.key === 'Escape') closeModal(); if (e.key === 'Tab') trap(e, modal); });
  }
  const views = [['100%', 'center'], ['230%', '30% 70%'], ['230%', '75% 45%']];
  modal.setAttribute('aria-label', p.name + ' details');
  modal.innerHTML = `<div class="modal-box"><button class="modal-x" aria-label="Close details">&times;</button>
<div><div class="zoom" id="zoom" role="img" aria-label="${esc(p.name)} large view" style="background-image:url('${p.img}')"></div>
<div class="thumbs">${views.map((v, i) => `<button aria-pressed="${i === 0}" aria-label="View ${i + 1}" data-v="${i}" style="background-image:url('${p.img}');background-size:${v[0] === '100%' ? '100%' : '300%'};background-position:${v[1]}"></button>`).join('')}
<button class="btn btn-ghost-dark" id="zoomBtn" style="margin-left:auto">Zoom</button></div></div>
<div class="modal-info"><h2>${esc(p.name)}</h2><p class="meta"><b>${esc(p.cat)}</b> &bull; ${esc(p.style)}</p><p>${esc(p.desc)} ${esc(p.detail)}</p>
<dl><dt>Material</dt><dd>${esc(p.material)}: ${esc(m ? m.desc : '')}</dd>
<dt>Customization options</dt><dd>Size, material, finish and color, storage layout, hardware and carving detail.</dd>
<dt>Suggested applications</dt><dd>${esc(p.apps)}</dd></dl>
<p class="small">This is a design concept for inspiration, not a verified completed project. No fixed price; request a quote.</p>
<a class="btn btn-gold" href="order.html?category=${p.catSlug}&amp;style=${slug(p.style)}&amp;material=${slug(p.material)}&amp;product=${p.id}">Enquire Now</a></div></div>`;
  modal.hidden = false; document.body.style.overflow = 'hidden';
  const z = $('#zoom', modal);
  const setZ = on => { z.classList.toggle('z', on); if (!on) z.style.backgroundPosition = 'center'; };
  z.addEventListener('click', () => setZ(!z.classList.contains('z')));
  z.addEventListener('mousemove', e => { if (!z.classList.contains('z')) return; const r = z.getBoundingClientRect(); z.style.backgroundPosition = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; });
  $('#zoomBtn', modal).addEventListener('click', () => setZ(!z.classList.contains('z')));
  $$('.thumbs [data-v]', modal).forEach(b => b.addEventListener('click', () => {
    const v = views[b.dataset.v]; setZ(false); z.style.backgroundSize = v[0]; z.style.backgroundPosition = v[1];
    $$('.thumbs [data-v]', modal).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('.modal-x', modal).focus();
}
function closeModal() { modal.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
function trap(e, box) {
  const f = $$('button,a[href],input,select,textarea', box).filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
  const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
}
const opts = (arr, first) => `<option value="">${first}</option>` + arr.map(a => `<option value="${esc(a[0])}">${esc(a[1])}</option>`).join('');

/* ---------- home ---------- */
if (page === 'home') {
  const ids = ['p01', 'p04', 'p22', 'p19', 'p31', 'p43'].map(prod);
  $('#featured').innerHTML = ids.map(card).join(''); bindCards($('#featured'));
  $('#matStrip').innerHTML = JR_MATERIALS.slice(0, 6).map(m => `<a href="designs.html?material=${m.slug}"><img loading="lazy" src="${m.img}" width="800" height="600" alt="${esc(m.name)} texture"><span>${esc(m.name)}</span></a>`).join('');
  const hs = ['p04', 'p19', 'p01', 'p58', 'p07'].map(prod);
  const box = $('#slides'), dots = $('#dots'); let i = 0, paused = false, timer;
  box.innerHTML = hs.map((p, k) => `<div class="slide${k ? '' : ' on'}" style="background-image:url('${p.img}')" aria-hidden="${k !== 0}" role="group" aria-roledescription="slide" aria-label="${esc(p.name)}, design inspiration"></div>`).join('');
  dots.innerHTML = hs.map((p, k) => `<button aria-label="Show slide ${k + 1}" aria-current="${k === 0}"></button>`).join('');
  const go = n => { i = (n + hs.length) % hs.length; $$('.slide', box).forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i); }); $$('button', dots).forEach((b, k) => b.setAttribute('aria-current', k === i)); };
  const start = () => { clearInterval(timer); if (!paused && !reduce) timer = setInterval(() => go(i + 1), 5500); };
  dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go($$('button', dots).indexOf(b)); start(); } });
  const pb = $('#slidePause'); if (reduce) { paused = true; pb.textContent = 'Play'; }
  pb.addEventListener('click', () => { paused = !paused; pb.textContent = paused ? 'Play' : 'Pause'; pb.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow'); start(); });
  start();
  $('#qCat').innerHTML = opts(JR_CATEGORIES.map(c => [c.name, c.name]), 'Select category');
  $('#quickForm').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), er = $('#qErr');
    if (!v.name.trim()) return er.textContent = 'Enter your name.';
    if (!validMobile(v.mobile)) return er.textContent = 'Enter a valid 10-digit Indian mobile number.';
    if (!v.category) return er.textContent = 'Choose a furniture category.';
    store.set('jr_order_prefill', { name: v.name.trim(), mobile: v.mobile.trim(), category: v.category, notes: v.notes });
    location.href = 'order.html';
  });
}
function validMobile(m) { return /^[6-9]\d{9}$/.test(String(m || '').replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '')); }

/* ---------- designs ---------- */
function applyFilters() { } // replaced below on designs page
if (page === 'designs') {
  const g = $('#grid'), cnt = $('#count'), emp = $('#empty'), q = $('#fSearch');
  $('#fCat').innerHTML = opts(JR_CATEGORIES.map(c => [c.slug, c.name]), 'All categories');
  $('#fMat').innerHTML = opts(JR_MATERIALS.map(m => [m.slug, m.name]), 'All materials');
  $('#fStyle').innerHTML = opts(JR_STYLES.map(s => [slug(s), s]), 'All styles');
  $('#fCat').value = params.get('category') || ''; $('#fMat').value = params.get('material') || ''; $('#fStyle').value = params.get('style') || '';
  q.value = params.get('q') || ''; $('#fWish').checked = params.get('wishlist') === '1';
  applyFilters = function () {
    const c = $('#fCat').value, m = $('#fMat').value, s = $('#fStyle').value, t = q.value.trim().toLowerCase(), w = $('#fWish').checked;
    const list = JR_PRODUCTS.filter(p => (!c || p.catSlug === c) && (!m || slug(p.material) === m) && (!s || slug(p.style) === s) && (!w || wish.has(p.id)) &&
      (!t || [p.name, p.cat, p.material, p.style, p.desc].join(' ').toLowerCase().includes(t)));
    g.innerHTML = list.map(card).join(''); emp.hidden = list.length > 0;
    cnt.textContent = `Showing ${list.length} of ${JR_PRODUCTS.length} designs`;
    const u = new URLSearchParams(); if (c) u.set('category', c); if (m) u.set('material', m); if (s) u.set('style', s); if (t) u.set('q', t); if (w) u.set('wishlist', '1');
    try { history.replaceState(null, '', u.toString() ? '?' + u : location.pathname); } catch (e) { }
  };
  $$('#filters select,#filters input').forEach(el => el.addEventListener(el.type === 'search' ? 'input' : 'change', applyFilters));
  $('#fReset').addEventListener('click', () => { $('#filters').reset(); applyFilters(); });
  bindCards(g); applyFilters(); $('#loading').hidden = true;
}

/* ---------- materials ---------- */
if (page === 'materials') {
  $('#matGrid').innerHTML = JR_MATERIALS.map(m => `<article class="card"><div class="img"><img loading="lazy" src="${m.img}" width="800" height="600" alt="${esc(m.name)} texture sample"></div>
<div class="body"><h3>${esc(m.name)}</h3><p class="desc">${esc(m.desc)}</p><p class="meta"><b>Suitable for:</b> ${esc(m.uses)}</p>
<div class="acts"><a class="btn btn-dark" href="designs.html?material=${m.slug}">See ${JR_PRODUCTS.filter(p => p.material === m.name).length} designs</a></div></div></article>`).join('');
}

/* ---------- gallery ---------- */
if (page === 'gallery') {
  const cats = ['All', ...new Set(JR_GALLERY.map(x => x.cat))]; let cur = 'All', list = JR_GALLERY, idx = 0;
  const F = $('#gFilters'), Mz = $('#masonry'), lb = $('#lb'), st = $('#lbStage'), im = $('#lbImg');
  F.innerHTML = cats.map(c => `<button aria-pressed="${c === 'All'}">${c}</button>`).join('');
  const render = () => {
    list = JR_GALLERY.filter(x => cur === 'All' || x.cat === cur);
    Mz.innerHTML = list.map((x, i) => `<button data-i="${i}" aria-label="Open ${esc(x.title)} preview"><img loading="lazy" src="${x.img}" width="${x.w}" height="${x.h}" alt="${esc(x.title)}, ${esc(x.cat)} design inspiration"><span>${esc(x.cat)}</span></button>`).join('');
  };
  F.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = b.textContent; $$('button', F).forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
  const show = n => { idx = (n + list.length) % list.length; const x = list[idx]; im.src = x.img; im.alt = x.title; st.classList.remove('z'); $('#lbCap').textContent = `${x.title} (${x.cat}) - ${idx + 1} of ${list.length}. Design inspiration.`; };
  let opener;
  Mz.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; opener = b; lb.hidden = false; document.body.style.overflow = 'hidden'; show(+b.dataset.i); $('.lb-close').focus(); });
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; opener && opener.focus(); };
  $('.lb-close').onclick = close; $('.lb-prev').onclick = () => show(idx - 1); $('.lb-next').onclick = () => show(idx + 1);
  const zt = () => st.classList.toggle('z'); $('#lbZoom').onclick = zt; im.onclick = zt;
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(idx - 1); else if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'Tab') trap(e, lb);
  });
  render(); $('#loading').hidden = true;
}

/* ---------- order ---------- */
if (page === 'order') {
  const F = $('#orderForm'), steps = $$('fieldset', F), bar = $$('#stepBar li'); let step = 0, imgBlob = null;
  const DRAFT = 'jr_order_draft';
  $('#oCat').innerHTML = opts(JR_CATEGORIES.map(c => [c.name, c.name]), 'Select category');
  $('#oStyle').innerHTML = opts(JR_STYLES.map(s => [s, s]), 'Select style');
  $('#oMat').innerHTML = opts(JR_MATERIALS.map(m => [m.name, m.name]), 'Select material');
  const get = () => Object.fromEntries(new FormData(F));
  const set = d => { Object.entries(d).forEach(([k, v]) => { const el = F.elements[k]; if (el && el.type !== 'file') el.value = v; }); };
  // prefill from product link / home quick form
  const bySlug = (arr, key, s) => (arr.find(a => slug(a[key] || a) === s) || {});
  const pre = {}; const c = bySlug(JR_CATEGORIES, 'name', params.get('category')), s = JR_STYLES.find(x => slug(x) === params.get('style')), m = JR_MATERIALS.find(x => x.slug === params.get('material'));
  if (c.name) pre.category = c.name; if (s) pre.style = s; if (m) pre.material = m.name;
  Object.assign(pre, store.get('jr_order_prefill', {})); if (Object.keys(pre).length) { set(pre); store.del('jr_order_prefill'); }
  const showStep = n => {
    step = n; steps.forEach((f, i) => f.hidden = i !== n); bar.forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('done', i < n); });
    $('#prev').hidden = n === 0; $('#next').hidden = n === 3; if (n === 3) summary();
    scrollTo({ top: $('.steps').offsetTop - 100, behavior: reduce ? 'auto' : 'smooth' });
  };
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your full name.', mobile: v => validMobile(v) || 'Enter a valid 10-digit Indian mobile number.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email address.', address: v => v.trim().length >= 6 || 'Enter your delivery address.',
    city: v => v.trim().length >= 2 || 'Enter your city.', pin: v => /^\d{6}$/.test(v) || 'Enter a 6-digit PIN code.',
    category: v => !!v || 'Choose a category.', style: v => !!v || 'Choose a design style.', material: v => !!v || 'Choose a material.',
    qty: v => (+v >= 1 && Number.isInteger(+v)) || 'Quantity must be 1 or more.', timeline: v => !!v || 'Choose a delivery timeline.'
  };
  const check = n => {
    let ok = true, first;
    $$('[name]', steps[n]).forEach(el => {
      const r = rules[el.name], err = $(`[data-err="${el.name}"]`, steps[n]); if (!r) return;
      const res = r(el.value); el.setAttribute('aria-invalid', res !== true); if (err) err.textContent = res === true ? '' : res;
      if (res !== true) { ok = false; first = first || el; }
    });
    first && first.focus(); return ok;
  };
  $('#next').addEventListener('click', () => { if (check(step)) showStep(step + 1); });
  $('#prev').addEventListener('click', () => showStep(step - 1));
  F.addEventListener('submit', e => e.preventDefault());
  F.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); const er = $(`[data-err="${e.target.name}"]`); er && (er.textContent = ''); } });
  const L = { name: 'Name', mobile: 'Mobile', email: 'Email', address: 'Address', city: 'City', pin: 'PIN code', category: 'Category', style: 'Style', material: 'Material', finish: 'Finish', color: 'Color', qty: 'Quantity', budget: 'Budget', timeline: 'Timeline', notes: 'Notes' };
  const lines = () => {
    const d = get(), dim = [d.length, d.width, d.height].map(x => x || '-').join(' x ') + ' ' + d.unit;
    return [['Customer', null], ...['name', 'mobile', 'email', 'address', 'city', 'pin'].map(k => [L[k], d[k]]),
      ['Requirements', null], ...['category', 'style', 'material', 'finish'].map(k => [L[k], d[k]]), ['Size (L x W x H)', dim], ...['qty', 'color', 'budget'].map(k => [L[k], d[k]]),
      ['Details', null], ['Timeline', d.timeline], ['Notes', d.notes], ['Reference image', imgBlob ? imgBlob.name || 'Attached in this browser (send it in the chat)' : 'None']];
  };
  function summary() {
    let h = '', sec = 0; const stepOf = ['Customer', 'Requirements', 'Details'];
    lines().forEach(([k, v]) => { if (v === null) { h += `<h3>${k}<button type="button" data-go="${stepOf.indexOf(k)}">Edit</button></h3>`; } else h += `<div><dt>${k}</dt><dd>${esc(v || 'Not provided')}</dd></div>`; });
    $('#summary').innerHTML = h;
    $('#waSend').href = WA + '?text=' + encodeURIComponent('Hello JR Wood Space, I would like to enquire about furniture.\n\n' + text());
  }
  const text = () => lines().map(([k, v]) => v === null ? `\n${k.toUpperCase()}` : `${k}: ${v || '-'}`).join('\n').trim();
  $('#summary').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) showStep(+b.dataset.go); });
  const msg = t => { $('#draftMsg').textContent = t; };
  /* IndexedDB for image */
  const idb = fn => new Promise((res, rej) => { try { const r = indexedDB.open('jr_wood_space', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => { const tx = r.result.transaction('files', 'readwrite'); const o = fn(tx.objectStore('files')); tx.oncomplete = () => res(o && o.result); tx.onerror = () => rej(tx.error); }; r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
  const showImg = b => { imgBlob = b; $('#preview').hidden = !b; if (b) { $('#prevImg').src = URL.createObjectURL(b); } };
  $('#oFile').addEventListener('change', e => {
    const f = e.target.files[0], er = $('#fileErr'); er.textContent = ''; if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { er.textContent = 'Choose a JPG, PNG or WebP image.'; e.target.value = ''; return; }
    if (f.size > 3 * 1024 * 1024) { er.textContent = 'Image is larger than 3 MB.'; e.target.value = ''; return; }
    showImg(f);
  });
  $('#rmImg').addEventListener('click', () => { showImg(null); $('#oFile').value = ''; });
  $('#saveDraft').addEventListener('click', async () => {
    const ok = store.set(DRAFT, get()); let ok2 = true;
    try { await idb(s => imgBlob ? s.put(imgBlob, 'ref') : s.delete('ref')); } catch (e) { ok2 = false; }
    msg(ok ? 'Draft saved in this browser only. It is not a confirmed order.' + (ok2 ? '' : ' The image could not be stored.') : 'Could not save: browser storage is unavailable.');
  });
  const restore = async (quiet) => {
    const d = store.get(DRAFT); if (!d) { !quiet && msg('No saved draft found.'); return; }
    set(d); try { showImg(await idb(s => s.get('ref'))); } catch (e) { } summary(); !quiet && msg('Draft restored.');
  };
  $('#restoreDraft').addEventListener('click', () => restore());
  $('#delDraft').addEventListener('click', async () => { store.del(DRAFT); try { await idb(s => s.delete('ref')); } catch (e) { } msg('Saved draft deleted.'); });
  $('#dlSummary').addEventListener('click', () => {
    const b = new Blob(['JR Wood Space - Furniture Enquiry Summary\n(Draft only. Not a confirmed order.)\n\n' + text() + '\n'], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jr-wood-space-enquiry.txt'; document.body.appendChild(a); a.click(); a.remove();
  });
  if (!Object.keys(pre).length && store.get(DRAFT)) { $('.notice').insertAdjacentHTML('afterend', '<p class="ok" role="status">A saved draft was found. Go to the Review step and choose "Restore draft" to load it.</p>'); }
  showStep(0); window.scrollTo(0, 0);
}

/* ---------- contact ---------- */
if (page === 'contact') {
  const F = $('#contactForm'), K = 'jr_contact_draft', msg = t => $('#cMsg').textContent = t;
  const d0 = store.get(K); if (d0) Object.entries(d0).forEach(([k, v]) => { if (F.elements[k]) F.elements[k].value = v; });
  const val = () => {
    const rules = { name: v => v.trim().length >= 2 || 'Enter your name.', mobile: v => validMobile(v) || 'Enter a valid 10-digit Indian mobile number.', email: v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email.', message: v => v.trim().length >= 5 || 'Write a short message.' };
    let ok = true; Object.entries(rules).forEach(([k, r]) => { const res = r(F.elements[k].value); $(`[data-err="${k}"]`).textContent = res === true ? '' : res; F.elements[k].setAttribute('aria-invalid', res !== true); if (res !== true) ok = false; }); return ok;
  };
  $('#cSave').addEventListener('click', () => { if (val()) { store.set(K, Object.fromEntries(new FormData(F))); msg('Draft saved in this browser only. Nothing was sent.'); } });
  $('#cClear').addEventListener('click', () => { store.del(K); F.reset(); msg('Draft deleted.'); });
  $('#cWa').addEventListener('click', () => {
    if (!val()) return; const d = Object.fromEntries(new FormData(F));
    window.open(WA + '?text=' + encodeURIComponent(`Hello JR Wood Space, I am ${d.name} (${d.mobile}).\n${d.message}`), '_blank', 'noopener');
    msg('WhatsApp opened with your message. Press send there to deliver it.');
  });
}
})();
