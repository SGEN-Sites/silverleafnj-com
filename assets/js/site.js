/* site.js */
/* Silverleaf redesign: one script, small independent modules. Every URL is built from <html data-root>,
   so the same build works from a domain root or a GitHub Pages subpath. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ROOT = document.documentElement.dataset.root || './';
  const url = (p) => ROOT + String(p || '').replace(/^\//, '');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = (kind) => ({ get(k) { try { return JSON.parse(window[kind].getItem(k)); } catch { return null; } }, set(k, v) { try { window[kind].setItem(k, JSON.stringify(v)); } catch { /* storage off */ } }, del(k) { try { window[kind].removeItem(k); } catch { /* storage off */ } } });
  const LS = store('localStorage'); const SS = store('sessionStorage');
  const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(Number.isInteger(+n) ? 0 : 2);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const run = (name, fn) => { try { fn(); } catch (e) { console.warn('[silverleaf]', name, e); } };
  const lock = (on) => document.body.classList.toggle('is-locked', on);
  const ICON = (p) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I_PLUS = ICON('<path d="M12 5v14M5 12h14"/>'), I_MINUS = ICON('<path d="M5 12h14"/>');

  /* ---------------- store hours, in the store's own time zone */
  const HOURS = [[9, 20], [9, 21], [9, 21], [9, 21], [9, 22], [9, 22], [9, 22]];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmtH = (h) => `${((h + 11) % 12) + 1}${h % 1 ? ':30' : ''} ${h < 12 ? 'AM' : 'PM'}`;
  function nyNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { day, h: (+p.hour % 24) + (+p.minute) / 60 };
  }
  function status() {
    const { day, h } = nyNow();
    const [o, c] = HOURS[day];
    if (h >= o && h < c) { const left = c - h; return { open: true, short: `Open now · until ${fmtH(c)}`, long: left <= 1 ? `Open now · closes in ${Math.max(1, Math.round(left * 60))} min` : `Open now until ${fmtH(c)} today`, day }; }
    if (h < o) return { open: false, short: `Closed · opens ${fmtH(o)}`, long: `Closed now · opens today at ${fmtH(o)}`, day };
    const nd = (day + 1) % 7; return { open: false, short: `Closed · opens ${fmtH(HOURS[nd][0])} tomorrow`, long: `Closed now · opens tomorrow at ${fmtH(HOURS[nd][0])}`, day };
  }
  function paintStatus() {
    const s = status();
    $$('[data-status]').forEach((el) => { el.textContent = s.short; el.parentElement.classList.toggle('is-closed', !s.open); });
    $$('[data-status-long]').forEach((el) => { el.textContent = s.long; el.parentElement.classList.toggle('is-closed', !s.open); });
    $$('[data-day]').forEach((el) => el.classList.toggle('is-today', +el.dataset.day === s.day));
  }
  run('status', () => { paintStatus(); setInterval(paintStatus, 60000); });

  /* ---------------- 21+ / 18+ medical gate; the choice also points "Order pickup" at the right menu */
  function applyMenu(menu) { $$('[data-shop-link]').forEach((a) => { const h = menu === 'med' ? a.dataset.med : a.dataset.rec; if (h) a.setAttribute('href', h); }); }
  function gateOk() { const v = LS.get('sl.age') || SS.get('sl.age'); return v && (!v.exp || v.exp > Date.now()) ? v : null; }
  run('gate', () => {
    const gate = $('[data-gate]'); const ok = gateOk();
    if (ok) { applyMenu(ok.menu); return; }
    if (!gate) return;
    gate.hidden = false; lock(true);
    const first = $('[data-gate-yes]', gate); setTimeout(() => first && first.focus(), 50);
    $$('[data-gate-yes]', gate).forEach((b) => b.addEventListener('click', () => {
      const v = { menu: b.dataset.gateYes, exp: Date.now() + 30 * 864e5 };
      ($('[data-gate-remember]', gate).checked ? LS : SS).set('sl.age', v);
      applyMenu(v.menu); SS.set('sl.splash', 1);
      gate.style.transition = 'opacity .6s'; gate.style.opacity = '0';
      setTimeout(() => { gate.hidden = true; lock(false); }, reduce ? 0 : 600);
    }));
    $('[data-gate-no]', gate).addEventListener('click', () => { $('[data-gate-msg]', gate).hidden = false; });
    gate.addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const f = $$('button, input, a', gate).filter((x) => x.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } });
  });

  /* ---------------- splash: the leaf unfurls and the two greens part, once per session */
  run('splash', () => {
    if (reduce || SS.get('sl.splash') || !gateOk()) { SS.set('sl.splash', 1); return; }
    SS.set('sl.splash', 1);
    const el = document.createElement('div'); el.className = 'splash'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<span class="splash__l"></span><span class="splash__r"></span><img src="${url('assets/brand/silverleaf-leaf-cream.png')}" alt="">`;
    document.body.appendChild(el);
    const go = () => { el.classList.add('is-go'); setTimeout(() => el.remove(), 1100); removeEventListener('pointerdown', go); removeEventListener('keydown', go); };
    addEventListener('pointerdown', go, { once: true }); addEventListener('keydown', go, { once: true });
    setTimeout(go, 750);
  });

  /* ---------------- header: shrink, hide on the way down, show on the way up */
  const top = $('[data-top]');
  run('header', () => {
    let last = scrollY; let ticking = false;
    const upd = () => { ticking = false; const y = scrollY; top.classList.toggle('is-scrolled', y > 40); const open = top.classList.contains('is-mega') || document.body.classList.contains('is-locked'); if (!open) top.classList.toggle('is-hidden', y > 520 && y > last + 4); if (y < last - 4) top.classList.remove('is-hidden'); last = y; };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  });
  run('ribbon', () => {
    const r = $('[data-ribbon]'); if (!r) return; const m = $$('.ribbon__msg', r); let i = 0; let paused = false;
    const show = (n) => { m[i].classList.remove('is-on'); m[i].classList.add('is-out'); const old = m[i]; setTimeout(() => old.classList.remove('is-out'), 600); i = (n + m.length) % m.length; m[i].classList.add('is-on'); };
    $('[data-ribbon-next]', r).addEventListener('click', () => show(i + 1)); $('[data-ribbon-prev]', r).addEventListener('click', () => show(i - 1));
    r.addEventListener('mouseenter', () => { paused = true; }); r.addEventListener('mouseleave', () => { paused = false; }); r.addEventListener('focusin', () => { paused = true; });
    if (!reduce) setInterval(() => { if (!paused && !document.hidden) show(i + 1); }, 5200);
  });

  /* ---------------- mega menus */
  run('mega', () => {
    const btns = $$('[data-mega]'); let timer;
    const close = () => { btns.forEach((b) => { b.setAttribute('aria-expanded', 'false'); $('#mega-' + b.dataset.mega).classList.remove('is-open'); }); top.classList.remove('is-mega'); };
    const open = (b) => { close(); b.setAttribute('aria-expanded', 'true'); $('#mega-' + b.dataset.mega).classList.add('is-open'); top.classList.add('is-mega'); };
    btns.forEach((b) => {
      const panel = $('#mega-' + b.dataset.mega);
      b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? close() : open(b)));
      if (fine) {
        b.parentElement.addEventListener('mouseenter', () => { clearTimeout(timer); timer = setTimeout(() => open(b), 90); });
        b.parentElement.addEventListener('mouseleave', () => { clearTimeout(timer); timer = setTimeout(close, 220); });
        panel.addEventListener('mouseenter', () => clearTimeout(timer)); panel.addEventListener('mouseleave', () => { timer = setTimeout(close, 220); });
      }
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.hdr')) close(); });
    const q = new URLSearchParams(location.search).get('mega'); if (q) { const b = btns.find((x) => x.dataset.mega === q); if (b) open(b); }
  });

  /* ---------------- drawer */
  run('drawer', () => {
    const d = $('[data-drawer]'); const ob = $('[data-drawer-open]'); if (!d || !ob) return;
    const set = (on) => { d.hidden = !on; d.classList.toggle('is-open', on); ob.setAttribute('aria-expanded', String(on)); lock(on); document.body.classList.toggle('drawer-open', on); if (on) $('[data-drawer-close]', d).focus(); else ob.focus(); barCheck(); };
    ob.addEventListener('click', () => set(true)); $('[data-drawer-close]', d).addEventListener('click', () => set(false));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !d.hidden) set(false); });
    $$('a', d).forEach((a) => a.addEventListener('click', () => set(false)));
  });

  /* ---------------- overlays shared scrim */
  const scrim = $('[data-scrim]');
  const overlay = { el: null, close: null };
  function openOverlay(el, close) { if (overlay.close) overlay.close(); overlay.el = el; overlay.close = close; scrim.hidden = false; lock(true); }
  function closeOverlay() { scrim.hidden = true; lock(false); overlay.el = null; overlay.close = null; }
  scrim && scrim.addEventListener('click', () => overlay.close && overlay.close());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.close) overlay.close(); });

  /* ---------------- toast */
  const toastEl = $('[data-toast]'); let toastT;
  function toast(html) { if (!toastEl) return; toastEl.innerHTML = html; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 3400); }

  /* ---------------- bag (shared by every page and the cart) */
  const BAG = 'sl.bag';
  const bag = () => LS.get(BAG) || { menu: null, items: [] };
  const saveBag = (b) => { if (!b.items.length) b.menu = null; LS.set(BAG, b); paintBag(); dispatchEvent(new Event('bag')); };
  const unit = (it) => (it.sale !== '' && it.sale != null && !isNaN(parseFloat(it.sale)) ? parseFloat(it.sale) : parseFloat(it.price));
  const totals = (b) => b.items.reduce((t, it) => { t.n += it.qty; t.sub += unit(it) * it.qty; t.save += (parseFloat(it.price) - unit(it)) * it.qty; return t; }, { n: 0, sub: 0, save: 0 });
  const MENU_NAME = { rec: 'Adult-use', med: 'Medical' };
  function paintBag() {
    const b = bag(); const t = totals(b);
    $$('[data-bag-count]').forEach((c) => { c.textContent = t.n; c.hidden = !t.n; });
    const box = $('[data-bag-items]'); if (!box) return;
    $('[data-bag-menu]').textContent = b.menu ? `· ${MENU_NAME[b.menu]}` : '';
    $('[data-bag-empty]').hidden = !!b.items.length; $('[data-bag-foot]').hidden = !b.items.length;
    $('[data-bag-sub]').textContent = money(t.sub);
    box.innerHTML = b.items.map((it) => `<div class="bline" data-line="${esc(it.id)}"><img src="${esc(url(it.img))}" alt=""><div><a href="${esc(url(it.url))}"><b>${esc(it.name)}</b></a><small>${esc([it.brand, it.weight].filter(Boolean).join(' · '))}</small></div><div class="bline__r"><span class="bline__p">${money(unit(it) * it.qty)}</span><span class="mini-qty"><button type="button" data-dec aria-label="One less">${I_MINUS}</button><span>${it.qty}</span><button type="button" data-inc aria-label="One more">${I_PLUS}</button></span></div></div>`).join('');
  }
  function changeQty(id, d) { const b = bag(); const it = b.items.find((x) => x.id === id); if (!it) return; it.qty += d; if (it.qty <= 0) b.items = b.items.filter((x) => x !== it); if (it.qty > 10) it.qty = 10; saveBag(b); }
  document.addEventListener('click', (e) => { const l = e.target.closest('[data-line]'); if (!l) return; if (e.target.closest('[data-inc]')) changeQty(l.dataset.line, 1); if (e.target.closest('[data-dec]')) changeQty(l.dataset.line, -1); if (e.target.closest('[data-rm]')) changeQty(l.dataset.line, -99); });
  const bagEl = $('[data-bag]');
  function openBag() { if (!bagEl) return; bagEl.hidden = false; openOverlay(bagEl, closeBag); setTimeout(() => $('[data-bag-close]').focus(), 30); }
  function closeBag() { if (!bagEl) return; bagEl.hidden = true; closeOverlay(); }
  $$('[data-bag-open]').forEach((b) => b.addEventListener('click', openBag));
  $('[data-bag-close]') && $('[data-bag-close]').addEventListener('click', closeBag);
  const modal = $('[data-modal]');
  function confirmSwitch(from, to) {
    return new Promise((res) => {
      if (!modal) return res(true);
      $('[data-modal-t]', modal).textContent = `Start a new ${MENU_NAME[to].toLowerCase()} bag?`;
      $('[data-modal-b]', modal).textContent = `Your bag has ${MENU_NAME[from].toLowerCase()} items. Medical and adult-use orders are reserved separately, so adding this starts a new bag.`;
      modal.hidden = false; $('[data-modal-yes]', modal).focus();
      const done = (v) => { modal.hidden = true; res(v); };
      $('[data-modal-yes]', modal).onclick = () => done(true); $('[data-modal-no]', modal).onclick = () => done(false);
    });
  }
  async function addFrom(btn) {
    const host = btn.closest('[data-product]'); if (!host) return;
    const d = host.dataset; const qIn = btn.hasAttribute('data-add-qty') ? $('[data-qty-input]', host) : null;
    const qty = Math.max(1, Math.min(10, parseInt(qIn ? qIn.value : 1, 10) || 1));
    let b = bag();
    if (b.menu && b.menu !== d.menu && b.items.length) { if (!(await confirmSwitch(b.menu, d.menu))) return; b = { menu: null, items: [] }; }
    b.menu = d.menu;
    const ex = b.items.find((x) => x.id === d.id);
    if (ex) ex.qty = Math.min(10, ex.qty + qty); else b.items.push({ id: d.id, menu: d.menu, name: d.name, brand: d.brand, price: d.price, sale: d.sale, weight: d.weight, img: d.img, url: d.url, qty });
    saveBag(b);
    btn.classList.add('is-added'); setTimeout(() => btn.classList.remove('is-added'), 1600);
    $$('[data-bag-count]').forEach((c) => { c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); });
    if (btn.dataset.goCart) { location.href = btn.dataset.goCart; return; }
    toast(`<img src="${esc(url(d.img))}" alt=""><span>Added ${esc(d.name)}</span><a href="${esc(url('cart/'))}">View bag</a>`);
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) { e.preventDefault(); addFrom(b); } });
  run('qty', () => $$('[data-qty]').forEach((q) => { const i = $('[data-qty-input]', q); $('[data-qty-minus]', q).addEventListener('click', () => { i.value = Math.max(1, (+i.value || 1) - 1); }); $('[data-qty-plus]', q).addEventListener('click', () => { i.value = Math.min(10, (+i.value || 1) + 1); }); }));
  run('bag', paintBag);
  addEventListener('storage', (e) => { if (e.key === BAG) paintBag(); });

  /* ---------------- cart page: bag -> pickup time -> reserved (demo: nothing is sent) */
  run('checkout', () => {
    const c = $('[data-checkout]'); if (!c) return;
    const lines = $('[data-cart-lines]', c);
    const paint = () => {
      const b = bag(); const t = totals(b);
      $('[data-cart-empty]', c).hidden = !!b.items.length; $('[data-cart-next-row]', c).hidden = !b.items.length;
      lines.innerHTML = b.items.map((it) => `<div class="cline" data-line="${esc(it.id)}"><img src="${esc(url(it.img))}" alt=""><div><a href="${esc(url(it.url))}"><b>${esc(it.name)}</b></a><small>${esc([it.brand, it.weight].filter(Boolean).join(' · '))}</small><br><small>${money(unit(it))} each${parseFloat(it.price) > unit(it) ? ` <s>${money(parseFloat(it.price))}</s>` : ''}</small></div><div class="cline__r"><span class="mini-qty"><button type="button" data-dec aria-label="One less">${I_MINUS}</button><span>${it.qty}</span><button type="button" data-inc aria-label="One more">${I_PLUS}</button></span><b>${money(unit(it) * it.qty)}</b><button type="button" class="cline__rm" data-rm>Remove</button></div></div>`).join('');
      $('[data-sum-items]').textContent = t.n; $('[data-sum-sub]').textContent = money(t.sub); $('[data-sum-save]').textContent = money(t.save);
      $('[data-cart-menu]').textContent = b.menu ? MENU_NAME[b.menu] : '';
      const al = $('[data-age-label]', c); if (al) al.textContent = b.menu === 'med' ? "I'm a registered New Jersey medical patient, 18+, and will bring my card and a photo ID." : "I'm 21 or older and will bring a valid photo ID.";
    };
    paint(); addEventListener('bag', paint);
    const step = (n) => { $$('[data-step]', c).forEach((p) => { p.hidden = +p.dataset.step !== n; }); $$('[data-step-dot]', c).forEach((d) => { d.classList.toggle('is-on', +d.dataset.stepDot === n); d.classList.toggle('is-done', +d.dataset.stepDot < n); }); c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); };
    $$('[data-step-go]', c).forEach((b) => b.addEventListener('click', () => { const n = +b.dataset.stepGo; if (n === 2) buildSlots(); step(n); }));
    function buildSlots() {
      const box = $('[data-slots]', c); const { day, h } = nyNow(); const out = [];
      const [o, cl] = HOURS[day]; let start = Math.max(o, Math.ceil((h + 0.5) * 2) / 2);
      if (h < cl - 0.5) { out.push(['asap', 'As soon as it is ready']); for (let t = start; t <= cl - 0.5 && out.length < 9; t += 0.5) out.push([`today-${t}`, `Today, ${fmtH(t)}`]); }
      const nd = (day + 1) % 7; for (let t = HOURS[nd][0]; t <= HOURS[nd][0] + 3 && out.length < 12; t += 1) out.push([`tomorrow-${t}`, `${h >= cl - 0.5 ? 'Tomorrow' : DAYS[nd]}, ${fmtH(t)}`]);
      box.innerHTML = out.map(([v, t], i) => `<label class="slot"><input type="radio" name="slot" value="${v}" data-label="${esc(t)}"${i === 0 ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('');
    }
    $('form.cform', c).addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; const bad = $$('[required]', f).find((x) => (x.type === 'checkbox' ? !x.checked : !x.value.trim()));
      if (bad) { bad.focus(); bad.reportValidity && bad.reportValidity(); return; }
      $('[data-done-name]', c).textContent = f.first.value.trim(); const s = $('input[name="slot"]:checked', f); $('[data-done-slot]', c).textContent = s ? s.dataset.label.toLowerCase() : 'your pickup time';
      saveBag({ menu: null, items: [] }); step(3);
    });
  });

  /* ---------------- search (products, brands and pages), loaded on first open */
  run('search', () => {
    const box = $('[data-search]'); if (!box) return; const input = $('[data-search-input]', box); const res = $('[data-search-results]', box); const hint = res.innerHTML;
    let data = null; let active = -1;
    const load = async () => { if (data) return data; const [p, g] = await Promise.all([fetch(url('assets/catalog.json')).then((r) => r.json()), fetch(url('assets/pages.json')).then((r) => r.json())]); data = { p, g }; return data; };
    const open = () => { box.hidden = false; openOverlay(box, close); input.focus(); load().catch(() => {}); };
    const close = () => { box.hidden = true; closeOverlay(); };
    $$('[data-search-open]').forEach((b) => b.addEventListener('click', open)); $('[data-search-close]', box).addEventListener('click', close);
    box.addEventListener('click', (e) => { if (e.target === box) close(); const q = e.target.closest('[data-q]'); if (q) { input.value = q.dataset.q; draw(); } });
    addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); } });
    const norm = (s) => String(s || '').toLowerCase();
    async function draw() {
      const q = norm(input.value.trim()); active = -1; if (!q) { res.innerHTML = hint; return; }
      const d = await load(); const terms = q.split(/\s+/);
      const hit = (s) => terms.every((t) => s.includes(t));
      const prods = d.p.filter((x) => hit(norm(`${x.n} ${x.b} ${x.c} ${x.tp} ${x.m === 'med' ? 'medical' : 'adult-use'}`))).slice(0, 8);
      const pages = d.g.filter((x) => hit(norm(x.t))).slice(0, 6);
      res.innerHTML = (prods.length ? `<p class="sr-group">Products</p>${prods.map((x) => `<a class="sr-item" href="${esc(url(x.u))}"><img src="${esc(url(x.g))}" alt="" loading="lazy"><span><b>${esc(x.n)}</b><small>${esc([x.b, x.c, x.w, x.t].filter(Boolean).join(' · '))}${x.m === 'med' ? ' · Medical' : ''}</small></span><em>${money(x.s ?? x.p)}</em></a>`).join('')}` : '') +
        (pages.length ? `<p class="sr-group">Pages</p>${pages.map((x) => `<a class="sr-item" href="${esc(url(x.u))}"><span><b>${esc(x.t)}</b></span></a>`).join('')}` : '') +
        (!prods.length && !pages.length ? `<p class="search__hint">No matches for “${esc(input.value)}”. Try a brand, a category or a terpene.</p>` : '');
    }
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 120); });
    input.addEventListener('keydown', (e) => { const items = $$('.sr-item', res); if (!items.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, i) => x.classList.toggle('is-active', i === active)); items[active].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter' && active >= 0) { e.preventDefault(); location.href = items[active].href; } });
  });

  /* ---------------- shop grid: filters, search, sort (client-side over the rendered cards) */
  run('shop', () => {
    $$('[data-shop]').forEach((shop) => {
      const grid = $('[data-grid]', shop); if (!grid) return; const cards = $$('.pcard', grid); const order = cards.slice();
      const panel = $('[data-filters]', shop); const q = $('[data-shop-q]', shop); const sort = $('[data-shop-sort]', shop);
      const pre = new URLSearchParams(location.search).get('q'); if (pre && q) q.value = pre;
      const apply = () => {
        const val = (n) => $$(`input[name="${n}"]:checked`, panel || shop).map((x) => x.value);
        const types = val('type'), subs = val('sub'), brands = val('brand'), sale = val('sale').length, price = (val('price')[0] || '');
        const [lo, hi] = price ? price.split('-').map(Number) : [0, 1e9]; const term = (q && q.value.trim().toLowerCase()) || '';
        let n = 0;
        cards.forEach((c) => { const d = c.dataset; const p = parseFloat(d.p); const ok = (!types.length || types.includes(d.type)) && (!subs.length || subs.includes(d.sub)) && (!brands.length || brands.includes(d.brandslug)) && (!sale || d.sale !== '') && p >= lo && p <= hi && (!term || `${d.name} ${d.brand} ${d.sub} ${d.cat}`.toLowerCase().includes(term)); c.hidden = !ok; if (ok) n++; });
        const s = sort ? sort.value : 'feat';
        const key = { plo: (c) => parseFloat(c.dataset.p), phi: (c) => -parseFloat(c.dataset.p), thc: (c) => -parseFloat(c.dataset.thc || 0), az: (c) => c.dataset.name.toLowerCase() }[s];
        (key ? order.slice().sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0)) : order).forEach((c) => grid.appendChild(c));
        $('[data-shop-count]', shop).textContent = n; $('[data-shop-empty]', shop).hidden = n > 0;
      };
      shop.addEventListener('change', apply); q && q.addEventListener('input', apply);
      $$('[data-filter-clear]', shop).forEach((b) => b.addEventListener('click', () => { $$('input[type="checkbox"]', panel || shop).forEach((x) => { x.checked = false; }); const any = $('input[name="price"][value=""]', shop); if (any) any.checked = true; if (q) q.value = ''; apply(); }));
      const fo = $('[data-filter-open]', shop);
      if (fo && panel) { const close = () => { panel.classList.remove('is-open'); closeOverlay(); }; fo.addEventListener('click', () => { panel.classList.add('is-open'); openOverlay(panel, close); }); $$('[data-filter-close]', panel).forEach((b) => b.addEventListener('click', close)); }
      if (pre) apply();
    });
  });

  /* ---------------- rails: buttons, drag on desktop */
  run('rails', () => $$('.rail').forEach((r) => {
    const t = $('[data-rail]', r); if (!t) return; const prev = $('[data-rail-prev]', r), next = $('[data-rail-next]', r);
    /* also drives the soft edges: .more-l fades the left edge once scrolled, .at-end drops the right fade at the end */
    const upd = () => { if (!t.clientWidth) return; const l = t.scrollLeft > 8, end = t.scrollLeft + t.clientWidth > t.scrollWidth - 8; if (prev) prev.disabled = !l; if (next) next.disabled = end; r.classList.toggle('more-l', l); r.classList.toggle('at-end', end); };
    prev && prev.addEventListener('click', () => t.scrollBy({ left: -t.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }));
    next && next.addEventListener('click', () => t.scrollBy({ left: t.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }));
    t.addEventListener('scroll', upd, { passive: true }); upd(); addEventListener('resize', upd);
    if ('ResizeObserver' in window) new ResizeObserver(upd).observe(t); /* a tab panel shown later gets its edges set too */
    if (fine) { let x0 = 0, s0 = 0, down = false, moved = false; t.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; x0 = e.clientX; s0 = t.scrollLeft; }); addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; t.classList.add('is-drag'); t.scrollLeft = s0 - dx; } }); addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => t.classList.remove('is-drag'), 0); }); t.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); }
  }));

  /* ---------------- tabs */
  run('tabs', () => {
    $$('[data-tabs]').forEach((w) => { const tabs = $$('[role="tab"]', w); const sel = (t) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); }; tabs.forEach((t, i) => { t.addEventListener('click', () => sel(t)); t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); sel(n); } }); }); });
    $$('[data-shelf-tabs]').forEach((list) => { const btns = $$('[data-shelf]', list); btns.forEach((b) => b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-selected', x === b)); $$('[data-shelf-panel]').forEach((p) => { p.hidden = p.dataset.shelfPanel !== b.dataset.shelf; }); })); });
  });

  /* ---------------- terpene wheel */
  run('wheel', () => {
    const w = $('[data-wheel]'); if (!w) return; const btns = $$('[data-terp]', w); const leaf = $('.wheel__leaf', w); let i = 0, auto = !reduce, timer;
    const sel = (n) => { i = n; btns.forEach((b, k) => b.setAttribute('aria-selected', k === n)); $$('[data-terp-detail]').forEach((d) => { d.hidden = +d.dataset.terpDetail !== n; }); if (leaf) leaf.style.transform = `rotate(${(360 / btns.length) * n}deg)`; };
    btns.forEach((b, k) => b.addEventListener('click', () => { auto = false; sel(k); }));
    const tick = () => { if (auto && !document.hidden) sel((i + 1) % btns.length); };
    new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting && auto) timer = setInterval(tick, 4200); }).observe(w);
  });

  /* ---------------- map facade, blog chips, deal filters, demo forms, progress, calendar label */
  run('map', () => $$('[data-map-load]').forEach((b) => b.addEventListener('click', () => { const m = b.closest('[data-map]'); const f = document.createElement('iframe'); f.src = m.dataset.src; f.title = 'Map: Silverleaf Dispensary, 1743 NJ-27, Somerset'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; m.appendChild(f); m.classList.add('is-live'); })));
  /* sideways scrollers fade at the edge where more waits; .xfade only while one really overflows, so a grid is never masked */
  run('xfade', () => $$('.cats, .tabs__list, .edu, .subnav ul, .dealbar .chips, .pills ul').forEach((el) => {
    const upd = () => { const over = el.scrollWidth > el.clientWidth + 2; el.classList.toggle('xfade', over); el.classList.toggle('more-l', over && el.scrollLeft > 6); el.classList.toggle('at-end', !over || el.scrollLeft + el.clientWidth > el.scrollWidth - 6); };
    upd(); el.addEventListener('scroll', upd, { passive: true }); if ('ResizeObserver' in window) new ResizeObserver(upd).observe(el);
  }));
  /* long lists get a search bar (built here, so nothing inert shows without JavaScript): the glossary's terms, and any page
     with ten or more questions outside tab panels */
  run('finder', () => {
    const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
    const make = (ph, total, noun) => { const w = document.createElement('div'); w.className = 'finder'; w.innerHTML = `<div class="towns-find__bar"><label class="towns-find__box">${ICON('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>')}<input type="search" placeholder="${ph}" autocomplete="off" spellcheck="false" aria-label="${ph}"></label><p class="towns-find__n" aria-live="polite">${total} ${noun}</p></div><p class="finder__none" hidden>Nothing matches yet. Try a shorter word.</p>`; return w; };
    const wire = (w, items, total, noun, after) => { const q = $('input', w), n = $('.towns-find__n', w), none = $('.finder__none', w);
      const apply = () => { const v = norm(q.value); let shown = 0; items.forEach((el) => { const hit = !v || norm(el.textContent).includes(v); el.hidden = !hit; if (hit) shown++; }); after(v); n.textContent = v ? `${shown} of ${total} ${noun}` : `${total} ${noun}`; none.hidden = shown > 0; };
      q.addEventListener('input', apply); q.addEventListener('keydown', (e) => { if (e.key === 'Escape') { q.value = ''; apply(); } }); };
    $$('.band--content .flow').forEach((flow) => {
      const terms = $$(':scope > p', flow).filter((p) => p.firstElementChild?.tagName === 'STRONG' && p.querySelector('br'));
      if (terms.length < 20) return;
      const letters = $$(':scope > h2[id]', flow).filter((h) => h.id.length === 1); const figs = $$(':scope > figure', flow);
      const w = make('Find a term', terms.length, 'terms'); (letters[0] || terms[0]).before(w);
      wire(w, terms, terms.length, 'terms', (v) => { letters.forEach((h) => { let el = h.nextElementSibling, any = false; while (el && el.tagName !== 'H2') { if (el.tagName === 'P' && !el.hidden && terms.includes(el)) any = true; el = el.nextElementSibling; } h.hidden = !!v && !any; }); figs.forEach((f) => { f.hidden = !!v; }); });
    });
    const faqs = $$('details.faq').filter((d) => !d.closest('[role="tabpanel"]'));
    if (faqs.length >= 10) {
      const groups = [...new Set(faqs.map((d) => d.closest('.faqs')))].filter(Boolean);
      const w = make('Search the questions', faqs.length, 'questions'); groups[0].before(w);
      wire(w, faqs, faqs.length, 'questions', () => groups.forEach((g) => { const any = $$('details.faq', g).some((d) => !d.hidden); g.hidden = !any; const h = g.previousElementSibling; if (h && /^H[23]$/.test(h.tagName) && g !== groups[0]) h.hidden = !any; }));
    }
  });
  /* towns we serve: filter as you type, Enter opens the first match, Escape clears; phones start with ten towns */
  run('towns', () => $$('[data-towns-find]').forEach((f) => {
    const q = $('[data-town-q]', f), items = $$('[data-towns] li', f), n = $('[data-town-n]', f), none = $('[data-town-none]', f), more = $('[data-town-more]', f);
    if (!q || !items.length) return;
    const total = items.length; const small = matchMedia('(max-width: 600px)');
    const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
    const fold = () => { const on = small.matches && !q.value.trim() && !f.classList.contains('is-all'); f.classList.toggle('is-collapsed', on); if (more) more.hidden = !on; };
    const apply = () => { const v = norm(q.value); let shown = 0; items.forEach((li) => { const hit = !v || norm(li.textContent).includes(v); li.hidden = !hit; if (hit) shown++; }); if (n) n.textContent = v ? `${shown} of ${total} towns` : `${total} towns`; if (none) none.hidden = shown > 0; fold(); };
    q.addEventListener('input', apply);
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const hit = items.find((li) => !li.hidden); if (hit && q.value.trim()) { e.preventDefault(); location.href = $('a', hit).href; } } else if (e.key === 'Escape') { q.value = ''; apply(); } });
    if (more) more.addEventListener('click', () => { f.classList.add('is-all'); fold(); });
    small.addEventListener('change', fold); apply();
  }));
  /* price-guide accordion: hover opens on wide screens (CSS); a tap or Enter opens one card and closes the others */
  run('acc', () => $$('[data-accs]').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('.acc__btn'); if (!b) return;
    const card = b.closest('.acc'); const open = !card.classList.contains('is-open');
    $$('.acc.is-open', g).forEach((c) => { c.classList.remove('is-open'); $('.acc__btn', c).setAttribute('aria-expanded', 'false'); });
    if (open) { card.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
  })));
  run('chips', () => $$('[data-chips]').forEach((g) => { const list = g.nextElementSibling; $$('[data-chip]', g).forEach((b) => b.addEventListener('click', () => { $$('[data-chip]', g).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); $$('[data-tags]', list).forEach((p) => { p.hidden = b.dataset.chip !== 'all' && !p.dataset.tags.split(' ').includes(b.dataset.chip); }); })); }));
  run('deals', () => $$('[data-deal-type]').forEach((b) => b.addEventListener('click', () => { $$('[data-deal-type]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); const t = b.dataset.dealType; $$('.deal').forEach((d) => d.classList.toggle('is-dim', !!t && !d.dataset.types.split('|').includes(t))); })));
  run('forms', () => $$('[data-demo-form]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const bad = $$('[required]', f).find((x) => !x.value.trim()); if (bad) { bad.focus(); bad.reportValidity && bad.reportValidity(); return; } $('[data-form-ok]', f).hidden = false; f.reset(); })));
  run('cal', () => $$('[data-cal-month]').forEach((el) => { el.textContent = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); }));
  run('progress', () => {
    const bar = $('[data-progress] i'); const art = $('.article__body'); if (!bar || !art) return; const toc = $$('.article__toc a');
    const heads = toc.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    addEventListener('scroll', () => { const r = art.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); bar.style.setProperty('--p', p); let cur = 0; heads.forEach((h, k) => { if (h.getBoundingClientRect().top < 160) cur = k; }); toc.forEach((a, k) => a.classList.toggle('is-on', k === cur)); }, { passive: true });
  });

  /* ---------------- sticky pickup bar: past the hero, gone at the footer, while typing, with the drawer open, or for the session */
  const bar = $('[data-pickbar]'); let pastHero = false, atFooter = false, typing = false;
  function barCheck() { if (!bar) return; const on = pastHero && !atFooter && !typing && !SS.get('sl.bar') && !document.body.classList.contains('drawer-open') && !$('[data-gate]:not([hidden])'); bar.classList.toggle('is-on', on); document.body.style.setProperty('--bottom-stack', on ? (innerWidth < 600 ? '76px' : '86px') : '0px'); }
  run('pickbar', () => {
    if (!bar) return;
    const hero = $('[data-hero]') || $('.ph') || $('.sh') || $('.pdp');
    const io = (el, cb, opt) => el && new IntersectionObserver(([e]) => { cb(e); barCheck(); }, opt).observe(el);
    if (hero) io(hero, (e) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; }); else pastHero = true;
    if (!hero || hero.offsetHeight < 200) addEventListener('scroll', () => { pastHero = scrollY > 400; barCheck(); }, { passive: true });
    io($('[data-ftr]'), (e) => { atFooter = e.isIntersecting; }, { rootMargin: '0px 0px -10% 0px' });
    document.addEventListener('focusin', (e) => { if (e.target.matches('input, textarea, select')) { typing = true; barCheck(); } });
    document.addEventListener('focusout', () => { typing = false; setTimeout(barCheck, 50); });
    $('[data-pickbar-close]', bar).addEventListener('click', () => { SS.set('sl.bar', 'off'); barCheck(); });
    barCheck();
  });

  /* ---------------- motion layer */
  run('words', () => $$('[data-words]').forEach((el) => {
    let k = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => { if (n.nodeType === 3) { const parts = n.textContent.split(/(\s+)/); const frag = document.createDocumentFragment(); parts.forEach((p) => { if (!p) return; if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; } const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = `<span style="--wi:${k++}">${esc(p)}</span>`; frag.appendChild(w); }); n.replaceWith(frag); } else if (n.nodeType === 1 && !n.classList.contains('hl')) walk(n); });
    walk(el); el.classList.add('is-split');
  }));
  run('reveal', () => {
    const els = $$('[data-reveal], .is-split');
    if (!('IntersectionObserver' in window) || reduce) { document.documentElement.classList.add('reveal-all'); els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach((e) => io.observe(e));
    addEventListener('beforeprint', () => document.documentElement.classList.add('reveal-all'));
  });
  run('count', () => {
    const els = $$('[data-count]'); if (!els.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target; const to = +el.dataset.count; if (reduce) { el.textContent = to; return; } const t0 = performance.now(); const f = (t) => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }), { threshold: .4 });
    els.forEach((e) => io.observe(e));
  });
  run('depth', () => {
    if (reduce || innerWidth < 760 || !fine) return;
    const els = $$('[data-depth]'); const vis = new Set();
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))), { rootMargin: '20% 0px' });
    els.forEach((e) => io.observe(e));
    let ticking = false;
    const upd = () => { ticking = false; const mid = innerHeight / 2; vis.forEach((el) => { const r = el.getBoundingClientRect(); const d = (r.top + r.height / 2 - mid) * parseFloat(el.dataset.depth); el.style.transform = `translate3d(0, ${(-d).toFixed(1)}px, 0)`; }); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  });
  run('pointer', () => {
    if (!fine || reduce) return;
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--ry', `${((x - .5) * 10).toFixed(2)}deg`); el.style.setProperty('--rx', `${((.5 - y) * 8).toFixed(2)}deg`); el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`); });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
    });
    $$('[data-spot]').forEach((el) => el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--lx', `${e.clientX - r.left}px`); el.style.setProperty('--ly', `${e.clientY - r.top}px`); }));
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; el.style.setProperty('--mx', `${x}px`); el.style.setProperty('--my', `${y}px`); el.style.translate = `${((x / r.width - .5) * 8).toFixed(1)}px ${((y / r.height - .5) * 6).toFixed(1)}px`; });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
    const hero = $('[data-hero]'); const lv = $('[data-leaves]');
    if (hero) hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; hero.style.setProperty('--lx', `${60 + x * 25}%`); hero.style.setProperty('--ly', `${45 + y * 25}%`); if (lv) lv.style.setProperty('--wind', ((x - .5) * 2).toFixed(2)); });
  });
  run('leaves', () => { const lv = $('[data-leaves]'); const hero = $('[data-hero]'); if (!lv || !hero) return; new IntersectionObserver(([e]) => lv.classList.toggle('is-paused', !e.isIntersecting)).observe(hero); document.addEventListener('visibilitychange', () => lv.classList.toggle('is-paused', document.hidden)); });
  run('marquee', () => { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting))); $$('[data-marquee]').forEach((m) => io.observe(m)); });
})();
