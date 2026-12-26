/**
 * LALABELLA NAV — the ONE menu definition for every page's burger drawer.
 *
 * To add a new page to the menu: add ONE line to MODULES or QUICK below.
 * Every page updates automatically.
 *
 * How a page uses it: inside its drawer, put
 *   <div data-lb-menu></div>
 *   <script src="shared/nav.js"></script>
 * right after it (synchronous, so the links exist before the page's own
 * scripts run). Optional attributes on the div adapt it to the page's
 * drawer styling:  data-hub-class="…"  data-title-class="…"  data-icon-class="…"
 * Needs shared/config.js (for Log Out).
 *
 * ⚙️ SETTINGS (bottom of every menu, per device — saved in localStorage):
 *   - Appearance: Light / Dark / Auto (uses shared/theme.js)
 *   - Look & feel: wallpaper, see-through boxes, glassy style, icon shape (shared/appearance.js, key "lbLook")
 *   - Edit Menu: hide/show, reorder, or add links to this module's section
 *     and to Quick Tools (key "lbMenuPrefs"). Admin-only links and the
 *     Position filter still apply on top of this.
 *
 * STANDALONE MODE — for pages without their own drawer, just put
 *   <script src="shared/nav.js" data-standalone></script>
 * right after <body>. nav.js then adds its own ☰ button + drawer.
 * Optional: data-side="right" puts the ☰ button on the right,
 *           data-top="70" moves it down (px) if something sits in the corner,
 *           data-shift=".topbar" adds left padding to those elements so the
 *           ☰ button doesn't cover them. "← Back" links (.back-link / #backLink)
 *           are nudged right automatically.
 */
(function () {
  const selfScript = document.currentScript;
  // Wallpaper / see-through boxes / glassy style / icon shape (⚙️ Settings → Look & feel). See shared/appearance.js.
  if (!window.LBLook && !document.querySelector('script[src^="shared/appearance.js"]')) {
    const ap = document.createElement('script');
    ap.src = 'shared/appearance.js?v=2';
    ap.onload = () => { try { if (document.getElementById('lbsetBody')) drawSettings(); } catch (e) {} };
    (document.head || document.documentElement).appendChild(ap);
  }
  // Nov 23 2026 (Bench): in any pop-up / sheet that scrolls, its ✕ (close / back) stays at the top instead of scrolling away.
  (function stickyClose() {
    const isClose = b => { const t = (b.textContent || '').trim(), al = (b.getAttribute('aria-label') || '') + ' ' + (b.title || '');
      return /^(✕|×|✖|x|X|←|‹|Close|Done|Back)$/.test(t) || /\b(close|back)\b/i.test(al); };
    const scroller = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 30) return p; } return null; };
    const bgOf = el => { for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return '#fff'; };
    function run() {
      document.querySelectorAll('button, [role="button"], .x, .close, .modal-close').forEach(b => {
        if (b.__lbsk || !b.offsetParent || !isClose(b)) return;
        if (b.closest('.lbnav-drawer, #lbcl, .lbset-head, [data-lb-nosticky]')) { b.__lbsk = 1; return; }
        const sc = scroller(b); if (!sc) return;
        const fixedHost = (() => { for (let p = sc; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return p; return null; })();
        if (!fixedHost) return;                                  // only pop-ups / sheets, not normal pages
        const br = b.getBoundingClientRect(), sr = sc.getBoundingClientRect();
        if (br.top - sr.top + sc.scrollTop > 140) return;        // only a ✕ that sits at the top of the pop-up
        b.__lbsk = 1;
        let row = b.parentElement;
        if (row && row !== sc && row.offsetHeight < 110 && row.parentElement && row.getBoundingClientRect().width > sr.width * .6) {
          row.style.position = 'sticky'; row.style.top = '-1px'; row.style.zIndex = '6'; if (/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(row).backgroundColor)) row.style.background = bgOf(row.parentElement);
        } else { b.style.position = 'sticky'; b.style.top = '6px'; b.style.zIndex = '6'; }
      });
    }
    let tm = 0; const later = () => { if (tm) return; tm = setTimeout(() => { tm = 0; run(); }, 400); };
    document.addEventListener('click', later, true);
    try { new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'open', 'hidden'] }); } catch (e) {}
  })();
  // Real duotone icons instead of emoji on buttons / tabs / titles (Nov 23 2026). See shared/icons.js.
  if (!window.LBIcons && !document.querySelector('script[src^="shared/icons.js"]')) {
    const ic = document.createElement('script'); ic.src = 'shared/icons.js?v=7';
    (document.head || document.documentElement).appendChild(ic);
  }
  // Compact (not full-width) action buttons on big screens — see shared/compact-buttons.js
  if (!window.LBCompactButtons && !document.querySelector('script[src^="shared/compact-buttons.js"]')) {
    const cb = document.createElement('script'); cb.src = 'shared/compact-buttons.js?v=3';
    (document.head || document.documentElement).appendChild(cb);
  }
  // Section shortcuts at the top of Chocolate / Flower / Item / Café pages — see shared/section-bar.js
  if (!window.LBSectionBar && !document.querySelector('script[src^="shared/section-bar.js"]')) {
    const sb = document.createElement('script'); sb.src = 'shared/section-bar.js?v=11';
    (document.head || document.documentElement).appendChild(sb);
  }
  // Color theme (Rose / Ocean / Emerald / Candy …) — see shared/accent.js
  if (!window.LBAccent && !document.querySelector('script[src^="shared/accent.js"]')) {
    const ac = document.createElement('script'); ac.src = 'shared/accent.js?v=2';
    (document.head || document.documentElement).appendChild(ac);
  }
  // ---- Module menus (shown on pages of that module) ----
  const MODULES = {
    chocolate: { title: 'Chocolate Tools', home: 'index.html', homeLabel: 'Chocolate Home', items: [
      ['dashboard.html', '📊', 'Dashboard'],
      ['chocolate-receiving.html', '📥', 'Receiving'],
      ['chocolate-release.html', '📤', 'Release'],
      ['stock-count.html', '📋', 'Stock Count'],
      ['event-receiving.html', '🎉', 'Event Receiving'],   // Nov 26 2026 (Bench)
      ['stock-approval.html', '✅', 'Stock Approval'],
      ['receiving-approval.html', '📝', 'Receiving Approval', 'admin'],
      ['chocolate-arrangements.html', '🎁', 'Chocolate Arrangements'],
      ['chocolate-barcode.html', '🏷️', 'Barcode'],
      ['chocolate-calc.html', '🍫', 'Chocolate Calculator'],
      ['calc-sales.html', '🧾', 'Calc Sales'],
      ['chocolate-admin.html', '🔐', 'Chocolate Admin', 'admin'],
      ['chocolate-photos.html', '🖼️', 'Chocolate Photos', 'admin'],
      ['chocolate-odoo-import.html', '📥', 'Odoo Price Import', 'admin'],
      ['chocolate-guide.html', '📖', 'Chocolate Guide']
    ]},
    flower: { title: 'Flower Tools', home: 'flower-tools.html', homeLabel: 'Flower Tools', items: [
      ['flower-dashboard.html', '📊', 'Dashboard'],
      ['flower-receiving.html', '🛒', 'Flower Receiving'],
      ['receiving-approval.html', '📝', 'Receiving Approval', 'admin'],
      ['flower-purchase.html', '🧾', 'Flower Purchase'],
      ['flower-stock-count.html', '📋', 'Stock Count'],
      ['event-receiving.html', '🎉', 'Event Receiving'],   // Nov 26 2026 (Bench)
      ['flower-catalog.html', '📚', 'Flower Catalog'],
      ['flower-arrangements.html', '💐', 'Flower Arrangements'],
      ['flower-transfer.html', '🔄', 'Flower Transfer'],
      ['flower-barcode.html', '🏷️', 'Barcode'],
      ['flower-calc.html', '🧮', 'Flower Calculator'],
      ['mixed-calc.html', '💐', 'Mixed Calc (Flower + Chocolate)'],
      ['calc-sales.html', '🧾', 'Calc Sales'],
      ['flower-admin.html', '🔐', 'Flower Admin', 'admin'],
      ['flower-photos.html', '🖼️', 'Flower Photos', 'admin'],
      ['flower-odoo-import.html', '📥', 'Odoo Price Import', 'admin'],
      ['flower-guide.html', '📖', 'Flower Guide']
    ]},
    item: { title: 'Item Inventory', home: 'item-inventory.html', homeLabel: 'Item Inventory', items: [
      ['item-inventory.html', '📦', 'Item Inventory'],
      ['item-dashboard.html', '📊', 'Item Dashboard'],
      ['item-saudi.html', '🚚', 'Saudi Transfers'],
      ['cafe-inventory.html', '☕', 'Café Items & Stock'],
      ['cafe-hub.html', '🏪', 'Café Stock Room (Receive · Count · Dashboard)'],
      ['item-admin.html', '🔐', 'Item Admin', 'admin'],
      ['item-photos.html', '🖼️', 'Item Photos', 'admin'],
      ['item-odoo-import.html', '📥', 'Odoo Price Import', 'admin']
    ]}
  };

  // ---- Quick tools (shown on every page). 4th value 'admin' = only Admins see it ----
  const QUICK = [
    ['nova-command-center.html', '🎙️', 'NOVA'],
    ['schedule.html', '📆', 'Duty Schedule'],
    ['attendance.html', '🕒', 'Attendance'],
    ['delivery-admin.html', '🗺️', 'Delivery Map', 'admin'],
    ['profile.html', '👤', 'My Profile'],
    ['petty-cash.html', '💰', 'Petty Cash & Cash'],
    ['notes.html', '📝', 'Notes'],
    ['live-orders.html', '🎁', 'Live Orders'],
    ['calc-sales.html', '🧾', 'Calc Sales'],
    ['order-form.html', '🧾', 'Order Form'],
    ['card-print.html', '💌', 'Card Print'], ['letter-print.html', '🔠', 'Big Letter'],
    ['seeds-card.html', '🌱', 'Seeds of Success Card'],
    ['branch-config.html', '📍', 'Branch Config'],
    ['user-admin.html', '👥', 'User Management', 'admin'],
    ['brain.html', '🧠', 'Brain Vault', 'admin'],
    ['system-health.html', '🩺', 'System Health', 'admin'],
    ['audit-log.html', '🕘', 'Activity History', 'admin'],
    ['office.html', '🏢', 'Lalabella HQ', 'admin'],
    ['odoo.html', '🔗', 'Odoo (trial)', 'admin'],
    ['https://web.whatsapp.com/', '💬', 'WhatsApp Web']
  ];

  // Your own shortcuts (⚙️ Settings → Edit Menu → Quick Tools → "Add your own shortcut"). Saved on this device only.
  const CUSTOM_KEY = 'lbMenuCustom';
  function readCustom() {
    try { const c = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; }
  }
  // c.s = the section it was made for (missing/'quick' = Quick Tools).
  const CUSTOM_OTHER = [];   // your own shortcuts made for Chocolate/Flower/Item sections (not in QUICK)
  readCustom().forEach(c => {
    if (!c || !c.h || !c.l) return;
    const it = [c.h, c.i || '🔗', c.l, '', 'custom'];
    if (c.s && c.s !== 'quick') { if (!CUSTOM_OTHER.some(q => q[0] === c.h)) CUSTOM_OTHER.push(it); }
    else if (!QUICK.some(q => q[0] === c.h)) QUICK.push(it);
  });

  // Other pages of the system that are not in any menu by default. Anyone can add them to any section
  // (⚙️ Settings → Edit Menu → ＋ Add tools). 4th value 'admin' = only Admins see it.
  const EXTRA = [
    ['index.html', '🍫', 'Chocolate Home'],
    ['flower-tools.html', '🌸', 'Flower Home'],
    ['chatbox.html', '💬', 'Staff Chat'],
    ['initial-stock.html', '📦', 'Initial Stock Entry'],
    ['attendance-admin.html', '🗂️', 'Attendance Records', 'admin'],
    ['schedule-admin.html', '📤', 'Upload New Schedule', 'admin'],
    ['get-app.html', '📲', 'Get the App'],
    ['get-driver-app.html', '🚗', 'Get Driver App'],
    ['get-messenger-app.html', '💬', 'Get Messenger App'],
    ['iphone.html', '🍎', 'Lalabella on iPhone'],
    ['desktop.html', '💻', 'Install on PC / Mac'],
    ['privacy-policy.html', '🔒', 'Privacy Policy'],
    ['terms-of-use.html', '📄', 'Terms of Use']
  ];

  // System / admin pages live in ⚙️ Settings now (keeps the menu short). Still reachable from there.
  const SYS = ['nova-command-center.html', 'branch-config.html', 'user-admin.html', 'brain.html', 'system-health.html', 'audit-log.html', 'office.html'];

  // Pages that show a "Back" link based on ?from=<page they came from>.
  const FROM_AWARE = ['notes.html', 'order-form.html', 'card-print.html', 'branch-config.html',
    'flower-guide.html', 'chocolate-guide.html'];

  const HUB = [
    ['index.html', '🍫', 'Chocolate', 'chocolate'],
    ['flower-tools.html', '🌸', 'Flower', 'flower'],
    ['item-inventory.html', '📦', 'Item Inv.', 'item'],
    ['cafe-inventory.html', '☕', 'Café', 'item']   // Nov 21 2026 (Bench)
  ];
  // Nov 17 2026 (Bench): the three calculators, right under the three hubs
  const CALCS = [
    ['chocolate-calc.html', '🧮', 'Choco Calc', 'chocolate'],
    ['flower-calc.html', '🧮', 'Flower Calc', 'flower'],
    ['mixed-calc.html', '💐', 'Mixed Calc', 'flower']
  ];

  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const stem = page.replace(/\.html$/, '');

  function moduleOf(p) {
    if (p === 'index.html' || p === 'dashboard.html' || p.indexOf('chocolate-') === 0 ||
        p === 'stock-count.html' || p === 'stock-approval.html' || p === 'initial-stock.html') return 'chocolate';
    if (p === 'receiving-approval.html') return (new URLSearchParams(location.search).get('m') === 'chocolate') ? 'chocolate' : 'flower';
    if (p.indexOf('flower-') === 0) return 'flower';
    if (p.indexOf('item-') === 0) return 'item';
    return null;
  }

  function currentUser() {
    try {
      return window.LALABELLA_USER ||
        JSON.parse(sessionStorage.getItem('lalabellaUser') || localStorage.getItem('lalabellaUser') || '{}') || {};
    } catch (e) { return {}; }
  }
  function isAdmin() { return String(currentUser().role || '').toLowerCase() === 'admin'; }

  // Menu sections for this person's Position (set by an admin in User
  // Management). null/missing = everything. Admins always see everything.
  // Only tidies the menu — it is not a permission.
  function moduleAllowed(key) {
    if (!key || isAdmin()) return true;
    const mods = currentUser().modules;
    return !Array.isArray(mods) || mods.indexOf(key) !== -1;
  }
  // Hiding is only for tidiness — admin pages are also checked on the server.
  const visible = i => i[3] !== 'admin' || isAdmin();

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // ---- Per-device menu customisation (⚙️ Settings → Edit Menu) ----
  // lbMenuPrefs = { <section>: { order:[href…], hidden:[href…], added:[href…] } }
  // sections: 'chocolate' | 'flower' | 'item' | 'quick'
  const PREFS_KEY = 'lbMenuPrefs';
  const REG = {};                               // href -> { item, module }
  Object.keys(MODULES).forEach(k => MODULES[k].items.forEach(i => { if (!REG[i[0]]) REG[i[0]] = { item: i, module: k }; }));
  QUICK.forEach(i => { if (!REG[i[0]]) REG[i[0]] = { item: i, module: null }; });
  EXTRA.forEach(i => { if (!REG[i[0]]) REG[i[0]] = { item: i, module: null, grp: 'other' }; });
  CUSTOM_OTHER.forEach(i => { if (!REG[i[0]]) REG[i[0]] = { item: i, module: null, grp: 'mine' }; });

  function readPrefs() {
    try { const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); return p && typeof p === 'object' ? p : {}; }
    catch (e) { return {}; }
  }
  function writePrefs(p) { try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {} }
  function sectionDefaults(key) { return key === 'quick' ? QUICK : (MODULES[key] ? MODULES[key].items : []); }
  // "Saudi Team" (limited account): only Saudi Transfers, My Profile (members + status) and the chat
  const SAUDI_TEAM_PAGES = ['item-saudi.html', 'profile.html', 'chatbox.html'];
  function isSaudiTeam() { return String(currentUser().role || '') === 'Saudi Team'; }
  function itemAllowed(i) { if (isSaudiTeam()) return SAUDI_TEAM_PAGES.indexOf(i[0]) !== -1; return visible(i) && moduleAllowed(REG[i[0]] ? REG[i[0]].module : null); }

  // The section's items in the user's order, each marked hidden or not
  // (only items this person is allowed to see).
  function arranged(key) {
    const p = readPrefs()[key] || {};
    const defaults = sectionDefaults(key);
    const list = defaults.slice();
    (p.added || []).forEach(h => { if (REG[h] && !list.some(i => i[0] === h)) list.push(REG[h].item); });
    if (Array.isArray(p.order)) {
      const pos = h => { const k = p.order.indexOf(h); return k === -1 ? 1e6 : k; };
      const orig = list.slice();
      list.sort((a, b) => (pos(a[0]) - pos(b[0])) || (orig.indexOf(a) - orig.indexOf(b)));
    }
    const hidden = p.hidden || [];
    const ren = p.rename || {};
    const named = i => ren[i[0]] ? [i[0], i[1], ren[i[0]], i[3], i[4]] : i;
    return list.filter(i => itemAllowed(i) && !(key === 'quick' && SYS.indexOf(i[0]) !== -1)).map(i => ({ item: named(i), orig: i, hidden: hidden.indexOf(i[0]) !== -1,
      added: !defaults.some(d => d[0] === i[0]) }));
  }

  let iconClass = '';
  // Icon shape (⚙️ Settings → Look & feel): circle / box icons wrap the emoji so shared/appearance.js can style them.
  function iconShape_() { try { const o = JSON.parse(localStorage.getItem('lbLook') || '{}'); return o.icons === 'circle' || o.icons === 'square' ? o.icons : ''; } catch (e) { return ''; } }
  function icon_(i) { return iconClass ? '<span class="' + esc(iconClass) + '">' + i + '</span>' : (iconShape_() ? '<span class="lb-ic">' + i + '</span>' : '<span class="lb-i0">' + i + '</span> '); }

  function link(href, icon, label, extra) {
    const external = /^https?:/i.test(href);
    let url = href;
    if (!external && FROM_AWARE.indexOf(href) !== -1) url += '?from=' + encodeURIComponent(stem);
    const active = !external && href.toLowerCase() === page;
    return '<a href="' + esc(url) + '"' + (external ? ' target="_blank" rel="noopener"' : '') +
      (active ? ' class="active lb-menu-active" aria-current="page"' : '') + (extra || '') + '>' +
      icon_(icon) + esc(label) + '</a>';
  }

  function logout() {
    const token = sessionStorage.getItem('lalabellaToken') || localStorage.getItem('lalabellaToken') || '';
    // Also end the session on the server, not just in this browser. Calls
    // AUTH_FAST_API directly with its own apikey header (not left to
    // auth-guard.js's fetch wrapper) since nav.js runs on pages that don't
    // always load auth-guard.js.
    if (token && window.LB_CONFIG) {
      try {
        fetch(LB_CONFIG.AUTH_FAST_API + '?action=logout&token=' + encodeURIComponent(token), {
          keepalive: true,
          headers: { apikey: LB_CONFIG.SUPABASE_PUBLISHABLE_KEY || '' }
        }).catch(() => {});
      } catch (e) {}
    }
    try { if (window.LBPush) window.LBPush.off(); } catch (e) {} // this device stops getting this user's notifications
    ['lalabellaToken', 'lalabellaUser', 'lalabellaVerifiedToken', 'lalabellaVerifiedAt'].forEach(k => {
      sessionStorage.removeItem(k); localStorage.removeItem(k);
    });
    // Saved dashboard snapshots (instant-load cache) belong to this login only.
    try { Object.keys(localStorage).filter(k => k.indexOf('lbDash:') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    location.href = 'index.html';
  }
  window.lbLogout = logout;

  // Small circular avatar + name + branch at the top of the drawer —
  // the user's own photo comes straight from the cached session object
  // (publicUser() on the backend now includes it), so this never needs
  // its own fetch. Falls back to a plain initial-letter circle when no
  // photo is set, same idea as every avatar fallback elsewhere in the
  // app. Tapping it opens My Profile, same as tapping your name there.
  function profileHeaderHtml() {
    const u = currentUser();
    const name = u.fullName || u.username || '';
    if (!name) return '';
    const sub = [u.branch, u.position].filter(Boolean).join(' · ');
    const initial = esc(name.trim().charAt(0).toUpperCase() || '?');
    const avatar = u.photo
      ? '<img class="lb-menu-avatar" src="' + esc(u.photo) + '" alt="">'
      : '<span class="lb-menu-avatar lb-menu-avatar-fallback">' + initial + '</span>';
    return '<a href="profile.html" class="lb-menu-profile">' + avatar +
      '<span class="lb-menu-profile-text"><span class="lb-menu-profile-name">' + esc(name) + '</span>' +
      (sub ? '<span class="lb-menu-profile-sub">' + esc(sub) + '</span>' : '') + '</span></a>';
  }


  // ---- Weather strip at the very top of the drawer (no box — it sits right on the menu) ----
  // Open-Meteo (free, no key). Bahrain. Cached 15 min so opening the menu never re-fetches needlessly.
  const WX_PLACES = {
    bh:   { n: 'Bahrain',              lat: 26.2285, lon: 50.5860,  tz: 'Asia/Bahrain', f: '🇧🇭' },
    spl:  { n: 'San Pedro, Laguna',    lat: 14.3595, lon: 121.0473, tz: 'Asia/Manila',  f: '🇵🇭' },
    mnl:  { n: 'Manila',               lat: 14.5995, lon: 120.9842, tz: 'Asia/Manila',  f: '🇵🇭' },
    qc:   { n: 'Quezon City',          lat: 14.6760, lon: 121.0437, tz: 'Asia/Manila',  f: '🇵🇭' },
    cebu: { n: 'Cebu City',            lat: 10.3157, lon: 123.8854, tz: 'Asia/Manila',  f: '🇵🇭' },
    davao:{ n: 'Davao City',           lat: 7.1907,  lon: 125.4553, tz: 'Asia/Manila',  f: '🇵🇭' },
    dxb:  { n: 'Dubai',                lat: 25.2048, lon: 55.2708,  tz: 'Asia/Dubai',   f: '🇦🇪' },
    ruh:  { n: 'Riyadh',               lat: 24.7136, lon: 46.6753,  tz: 'Asia/Riyadh',  f: '🇸🇦' }
  };
  function wxOpts(sel) { return Object.keys(WX_PLACES).map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + WX_PLACES[k].f + ' ' + WX_PLACES[k].n + '</option>').join(''); }
  function wxPick(key, def) { let v = null; try { v = localStorage.getItem(key); } catch (e) {} return WX_PLACES[v] ? v : def; }
  function weatherHtml() {
    const p1 = wxPick('lbWxP1', 'bh'), p2 = wxPick('lbWxP2', 'spl');
    let hid = false; try { hid = localStorage.getItem('lbWxHide') === '1'; } catch (e) {}
    return '<div class="lb-menu-weather' + (hid ? ' lbw-hid' : '') + '"><button type="button" class="lbw-tg" data-lb-text-skip aria-label="Hide or show weather"><span class="wxs"></span><span class="lbw-sum"></span><span class="lbw-chev">⌃</span></button><div class="lbw-wrap"><div class="lbw-body"><div class="lbw-place"><span class="lbw-pl">' + WX_PLACES[p1].f + ' <span class="lbw-pn">' + WX_PLACES[p1].n + '</span> ▾</span><select class="lbw-sel" data-k="lbWxP1" aria-label="Change place">' + wxOpts(p1) + '</select></div>' +
      '<div class="lbw-row"><span class="lbw-ico"></span>' +
      '<span class="lbw-main"><span class="lbw-temp"><b class="lbw-t">--</b><span class="lbw-u"><i data-u="c" class="on">°C</i><em>|</em><i data-u="f">°F</i></span></span>' +
      '<span class="lbw-feels">Feels like --</span></span>' +
      '<span class="lbw-det"><span class="lbw-p">Precipitation <b>--</b></span><span class="lbw-h">Humidity <b>--</b></span><span class="lbw-w">Wind <b>--</b></span></span></div>' +
      '<div class="lbw-foot"><span class="lbw-when">Weather</span><span class="lbw-cond"></span></div>' +
      '<div class="lbw-upd"></div>' +
      '<div class="lbw2"><span class="lbw2-ico"></span><span class="lbw2-info"><span class="lbw2-place">' + WX_PLACES[p2].f + ' <span class="lbw2-pn">' + WX_PLACES[p2].n + '</span> ▾<select class="lbw-sel" data-k="lbWxP2" aria-label="Change place">' + wxOpts(p2) + '</select></span><span class="lbw2-time">--</span></span>' +
      '<span class="lbw2-r"><span class="lbw2-t"><b>--</b></span><span class="lbw2-c"></span></span></div></div></div></div>';
  }
  const WX_TXT = { 0: 'Sunny', 1: 'Mostly sunny', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Snow', 73: 'Snow', 75: 'Snow', 80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm' };
  const WX_TTL = 5 * 60000;   // weather is re-fetched when older than 5 minutes
  function wxFetch(pk, force) {
    const P = WX_PLACES[pk], ck = 'lbWxC3_' + pk;
    let c = null; try { c = JSON.parse(localStorage.getItem(ck) || 'null'); } catch (e) {}
    if (!force && c && Date.now() - c.ts < WX_TTL) return Promise.resolve(c);
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + P.lat + '&longitude=' + P.lon + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=precipitation_probability&forecast_hours=1&timezone=' + encodeURIComponent(P.tz);
    return fetch(url, { cache: 'no-store' }).then(r => r.json()).then(j => {
      const o = { ts: Date.now(), d: { t: j.current.temperature_2m, f: j.current.apparent_temperature, h: j.current.relative_humidity_2m, w: j.current.wind_speed_10m, code: j.current.weather_code,
        p: (j.hourly && j.hourly.precipitation_probability && j.hourly.precipitation_probability[0]) || 0 } };
      try { localStorage.setItem(ck, JSON.stringify(o)); } catch (e) {}
      return o;
    }).catch(err => { if (c) return c; throw err; });
  }
  function isNightIn(tz) { const hr = Number(new Date().toLocaleString('en-US', { timeZone: tz, hour: 'numeric', hour12: false })) % 24; return hr >= 18 || hr < 5; }
  function condTxt(code, tz) { return (code === 0 && isNightIn(tz)) ? 'Clear' : (WX_TXT[code] || ''); }
  function fillWeather(root) {
    const box = root.querySelector('.lb-menu-weather'); if (!box) return;
    let unit = 'c'; try { unit = localStorage.getItem('lbWxUnit') === 'f' ? 'f' : 'c'; } catch (e) {}
    let p1 = wxPick('lbWxP1', 'bh'), p2 = wxPick('lbWxP2', 'spl');
    let cur = null, cur2 = null, lastIcon = null, lastIcon2 = null;
    const conv = v => Math.round(unit === 'f' ? v * 9 / 5 + 32 : v);
    const withHero = fn => { if (window.LBHero3D) fn(); else { const sc = document.createElement('script'); sc.src = 'shared/hero-3d.js'; sc.onload = fn; document.body.appendChild(sc); } };
    const paint = () => {
      const T1 = WX_PLACES[p1].tz, T2 = WX_PLACES[p2].tz;
      box.querySelector('.lbw-when').textContent = new Date().toLocaleString('en-US', { timeZone: T1, weekday: 'long', hour: 'numeric', minute: '2-digit' });
      box.querySelector('.lbw2-time').textContent = new Date().toLocaleString('en-US', { timeZone: T2, weekday: 'short', hour: 'numeric', minute: '2-digit' });
      if (cur) {
        const d = cur.d;
        box.querySelector('.lbw-t').textContent = conv(d.t);
        box.querySelectorAll('.lbw-u i').forEach(i => i.classList.toggle('on', i.getAttribute('data-u') === unit));
        box.querySelector('.lbw-feels').textContent = 'Feels like ' + conv(d.f) + '°' + unit.toUpperCase();
        box.querySelector('.lbw-p b').textContent = Math.round(d.p) + '%';
        box.querySelector('.lbw-h b').textContent = Math.round(d.h) + '%';
        box.querySelector('.lbw-w b').textContent = Math.round(d.w) + ' km/h';
        box.querySelector('.lbw-cond').textContent = condTxt(d.code, T1);
        box.querySelector('.lbw-upd').textContent = 'Updated ' + new Date(cur.ts).toLocaleTimeString('en-US', { timeZone: T1, hour: 'numeric', minute: '2-digit' });
        const key = d.code + '|' + isNightIn(T1) + '|' + p1;
        if (lastIcon !== key) { lastIcon = key; withHero(() => LBHero3D.weather(box.querySelector('.lbw-ico'), d.code, d.t, T1)); }
      }
      sumPaint();
      if (cur2) {
        const d = cur2.d;
        box.querySelector('.lbw2-t b').textContent = conv(d.t) + '°' + unit.toUpperCase();
        box.querySelector('.lbw2-c').textContent = condTxt(d.code, T2);
        const key = d.code + '|' + isNightIn(T2) + '|' + p2;
        if (lastIcon2 !== key) { lastIcon2 = key; withHero(() => LBHero3D.weather(box.querySelector('.lbw2-ico'), d.code, d.t, T2)); }
      }
      sumPaint();
    };
    const sumPaint = () => {
      const el = box.querySelector('.lbw-sum'); if (!el) return;
      const t1 = cur ? conv(cur.d.t) + '°' : '--', t2 = cur2 ? conv(cur2.d.t) + '°' : '--';
      const sc = box.querySelector('.wxs');
      let sub = cur ? condTxt(cur.d.code, WX_PLACES[p1].tz) : '';
      if (cur) {
        const d = cur.d;
        const run = () => { try { const k = LBWxScene.apply(sc, { code: d.code, t: d.t, w: d.w, h: d.h, night: isNightIn(WX_PLACES[p1].tz) }); LBWxScene.tilt(box.querySelector('.lbw-tg'), sc); } catch (e) {} };
        if (window.LBWxScene) run(); else { const sx = document.createElement('script'); sx.src = 'shared/weather-scene.js'; sx.onload = run; document.body.appendChild(sx); }
        sub += ' · 💨 ' + Math.round(d.w) + ' km/h · 💧 ' + Math.round(d.h) + '%';
      }
      el.innerHTML = '<b>' + WX_PLACES[p1].f + ' ' + t1 + '</b> <i>' + WX_PLACES[p2].f + ' ' + t2 + '</i><br><small>' + sub + '</small>';
    };
    const tg = box.querySelector('.lbw-tg');
    if (tg) tg.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const h = box.classList.toggle('lbw-hid'); try { localStorage.setItem('lbWxHide', h ? '1' : '0'); } catch (x) {}
    });
    box.querySelectorAll('.lbw-u i').forEach(i => i.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation(); unit = i.getAttribute('data-u'); try { localStorage.setItem('lbWxUnit', unit); } catch (x) {} paint();
    }));
    const load = force => {
      wxFetch(p1, force).then(o => { cur = o; paint(); }).catch(() => { box.querySelector('.lbw-cond').textContent = 'Weather unavailable'; });
      wxFetch(p2, force).then(o => { cur2 = o; paint(); }).catch(() => { box.querySelector('.lbw2-c').textContent = 'N/A'; });
    };
    box.querySelectorAll('.lbw-sel').forEach(sel => {
      sel.addEventListener('click', e => e.stopPropagation());
      sel.addEventListener('change', () => {
        const k = sel.getAttribute('data-k'), v = sel.value; try { localStorage.setItem(k, v); } catch (x) {}
        const P = WX_PLACES[v], isP1 = k === 'lbWxP1';
        if (isP1) { p1 = v; cur = null; lastIcon = null; box.querySelector('.lbw-pl').innerHTML = P.f + ' <span class="lbw-pn">' + P.n + '</span> ▾'; }
        else { p2 = v; cur2 = null; lastIcon2 = null; const pn = box.querySelector('.lbw2-pn'); pn.parentNode.firstChild.nodeValue = P.f + ' '; pn.textContent = P.n; }
        paint(); load(true);
      });
    });
    let lastTouch = 0;
    const maybe = () => { if (!box.isConnected) return; paint(); if (Date.now() - lastTouch > 30000) { lastTouch = Date.now(); load(false); } };
    document.addEventListener('pointerdown', maybe, true);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) maybe(); });
    setInterval(() => { if (box.isConnected) { paint(); load(false); } }, 60000);
    lastTouch = Date.now(); load(false); paint();
  }

  function dockOff_() { try { return localStorage.getItem('lbDockOff') === '1'; } catch (e) { return false; } }

  // ---- Fold up / open a menu section (⌃ arrow on the title). Remembered on this device. ----
  const FOLD_KEY = 'lbMenuFold';
  function folded(key) { try { return !!(JSON.parse(localStorage.getItem(FOLD_KEY) || '{}')[key]); } catch (e) { return false; } }
  function setFolded(key, v) {
    try { const f = JSON.parse(localStorage.getItem(FOLD_KEY) || '{}') || {}; if (v) f[key] = 1; else delete f[key]; localStorage.setItem(FOLD_KEY, JSON.stringify(f)); } catch (e) {}
  }
  function secHead(titleClass, key, title) {
    const c = folded(key);
    return '<div class="' + esc(titleClass) + ' lb-sec-title' + (c ? ' lb-closed' : '') + '" data-lb-sec="' + esc(key) + '" role="button" tabindex="0" aria-expanded="' + (c ? 'false' : 'true') + '" aria-label="Fold or open ' + esc(title) + '"><span>' + esc(title) + '</span><span class="lb-sec-chev">⌃</span></div>';
  }
  function secBody(key, inner) {
    return '<div class="lb-sec-body' + (folded(key) ? ' lb-closed' : '') + '" data-lb-body="' + esc(key) + '"><div class="lb-sec-in">' + inner + '</div></div>';
  }

  // ---- Menu hover / tap animation (every page's ☰ list): slide, shine sweep, icon bounce, accent bar, tap ripple, staggered open ----
  function menuFx() {
    if (document.getElementById('lb-menu-fx')) return;
    const st = document.createElement('style'); st.id = 'lb-menu-fx';
    // calm version: only the list items (not the profile bar, weather or the top tiles); small slide, accent bar, soft highlight, icon grows a little
    st.textContent = [
      '[data-lb-menu] .lb-sec-in > a,[data-lb-menu] > a:not(.lb-menu-profile){position:relative;flex-shrink:0;transition:transform .2s ease,background-color .2s ease,box-shadow .2s ease!important}',
      '[data-lb-menu] .lb-sec-in > a::before,[data-lb-menu] > a:not(.lb-menu-profile)::before{content:"";position:absolute;left:0;top:22%;bottom:22%;width:3px;border-radius:3px;background:#c9506b;transform:scaleY(0);transition:transform .2s ease;pointer-events:none}',
      '[data-lb-menu] .lb-sec-in > a .lb-ic,[data-lb-menu] .lb-sec-in > a .lb-i0,[data-lb-menu] > a .lb-ic,[data-lb-menu] > a .lb-i0{display:inline-flex;transition:transform .2s ease}',
      '@media (hover:hover){',
      '  [data-lb-menu] .lb-sec-in > a:hover,[data-lb-menu] > a:not(.lb-menu-profile):hover{transform:translateX(3px);box-shadow:0 3px 10px rgba(158,47,74,.10)}',
      '  [data-lb-menu] .lb-sec-in > a:hover::before,[data-lb-menu] > a:not(.lb-menu-profile):hover::before{transform:scaleY(1)}',
      '  [data-lb-menu] .lb-sec-in > a:hover .lb-ic,[data-lb-menu] .lb-sec-in > a:hover .lb-i0,[data-lb-menu] > a:hover .lb-ic,[data-lb-menu] > a:hover .lb-i0{transform:scale(1.12)}',
      '}',
      '[data-lb-menu] .lb-sec-in > a:active,[data-lb-menu] > a:not(.lb-menu-profile):active{transform:scale(.98)}',
      '.lb-rip{position:absolute;border-radius:50%;background:rgba(158,47,74,.14);transform:scale(0);animation:lbRip .45s ease-out forwards;pointer-events:none}',
      '@keyframes lbRip{to{transform:scale(1);opacity:0}}',
      '[data-lb-menu].lb-menu-in .lb-sec-in > a{animation:lbIn .25s ease both;animation-delay:calc(var(--lbi,0) * 12ms)}',
      '@keyframes lbIn{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}',
      '@media (prefers-reduced-motion:reduce){[data-lb-menu] a,[data-lb-menu] a *{animation:none!important;transition:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
    // tap ripple (phones too)
    document.addEventListener('pointerdown', e => {
      const a = e.target && e.target.closest && e.target.closest('[data-lb-menu] .lb-sec-in > a,[data-lb-menu] > a:not(.lb-menu-profile)'); if (!a) return;
      const prevOv = a.style.overflow; a.style.overflow = 'hidden';   // only while the ripple runs, then put it back (some items have icons that stick out)
      const r = a.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
      sp.className = 'lb-rip'; sp.style.width = sp.style.height = d + 'px'; sp.style.left = (e.clientX - r.left - d / 2) + 'px'; sp.style.top = (e.clientY - r.top - d / 2) + 'px';
      a.appendChild(sp); setTimeout(() => { sp.remove(); if (!a.querySelector('.lb-rip')) a.style.overflow = prevOv; }, 500);
    }, true);
    // items slide in one after another when the ☰ menu opens
    document.addEventListener('click', e => {
      if (!e.target || !e.target.closest || !e.target.closest('.lbnav-btn,.choco-nav-toggle,.nav-toggle,.burger')) return;
      document.querySelectorAll('[data-lb-menu]').forEach(m => {
        m.querySelectorAll('.lb-sec-in > a').forEach((x, n) => x.style.setProperty('--lbi', Math.min(n, 20)));
        m.classList.remove('lb-menu-in'); void m.offsetWidth; m.classList.add('lb-menu-in');
        clearTimeout(m._lbin); m._lbin = setTimeout(() => m.classList.remove('lb-menu-in'), 1200);
      });
    }, true);
  }

  function render(el) {
    menuFx();
    const hubClass = el.getAttribute('data-hub-class') || 'choco-hub-grid';
    const titleClass = el.getAttribute('data-title-class') || 'choco-drawer-title';
    iconClass = el.getAttribute('data-icon-class') || '';
    const modKey = moduleOf(page);
    const mod = moduleAllowed(modKey) ? MODULES[modKey] : null;
    const hub = HUB.filter(h => moduleAllowed(h[3]));
    // Nov 21 2026 (Bench): hubs + calculators use the SAME columns, so every box is the same size and nothing is cut off
    const gridCols = 'grid-template-columns:repeat(' + Math.max(3, Math.min(hub.length, 4)) + ',minmax(0,1fr)) !important';
    let html = weatherHtml() + profileHeaderHtml() +
      (hub.length ? '<div class="' + esc(hubClass) + ' lbnav-grid" style="' + gridCols + '">' : '') +
      hub.map(h => '<a href="' + h[0] + '"' + (h[0] === page ? ' class="lb-menu-active"' : '') +
        '><span class="hub-icon">' + h[1] + '</span>' + esc(h[2]) + '</a>').join('') + (hub.length ? '</div>' : '');
    const calcs = CALCS.filter(h => moduleAllowed(h[3]) && (h[0] !== 'mixed-calc.html' || moduleAllowed('chocolate')));
    if (calcs.length) html += '<div class="' + esc(hubClass) + ' lbnav-calcs lbnav-grid" style="' + gridCols + '">' + calcs.map(h => '<a href="' + h[0] + '"' + (h[0] === page ? ' class="lb-menu-active"' : '') +
        '><span class="hub-icon">' + h[1] + '</span>' + esc(h[2]) + '</a>').join('') + '</div>';

    // Home keeps id="chocoHomeLink" — some pages' own scripts look it up.
    const firstHub = hub[0] || HUB[0];
    const home = mod ? [mod.home, mod.homeLabel] : [firstHub[0], 'Home'];
    html += '<a href="' + home[0] + '" id="chocoHomeLink">' + icon_('🏠') + esc(home[1]) + '</a>';

    const shown = [];
    if (mod) {
      const items = arranged(modKey).filter(x => !x.hidden).map(x => withOrigin(x, modKey));
      items.forEach(i => shown.push(i[0]));
      html += secHead(titleClass, modKey, mod.title) + secBody(modKey, items.map(i => link(i[0], i[1], i[2])).join(''));
    }
    const quick = arranged('quick').filter(x => !x.hidden && shown.indexOf(x.item[0]) === -1).map(x => withOrigin(x, 'quick'));
    html += secHead(titleClass, 'quick', 'Quick Tools') + secBody('quick', quick.map(i => link(i[0], i[1], i[2])).join(''));
    if (/Android/i.test(navigator.userAgent || '')) html += '<a href="#" data-lb-widget>' + icon_('📱') + 'Link home-screen widget</a>';
    html += '<a href="#" data-lb-settings>' + icon_('⚙️') + 'Settings</a>';
    html += '<a href="#" data-lb-logout>' + icon_('🚪') + 'Log Out</a>';
    html += '<div data-lb-appver style="display:none"></div>';

    el.innerHTML = html;
    fillWeather(el);
    el.style.display = 'contents';   // links stay direct flex children of the drawer
    el.querySelectorAll('[data-lb-sec]').forEach(t => {
      const go = e => {
        e.preventDefault(); e.stopPropagation();
        const k = t.getAttribute('data-lb-sec'), c = !t.classList.contains('lb-closed');
        t.classList.toggle('lb-closed', c); t.setAttribute('aria-expanded', c ? 'false' : 'true');
        const b = el.querySelector('[data-lb-body="' + k + '"]'); if (b) b.classList.toggle('lb-closed', c);
        setFolded(k, c);
      };
      t.addEventListener('click', go);
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); });
    });
    el.querySelector('[data-lb-logout]').addEventListener('click', e => { e.preventDefault(); logout(); });
    const wl = el.querySelector('[data-lb-widget]');
    if (wl) wl.addEventListener('click', e => { e.preventDefault(); if (window.LBWidget) window.LBWidget.link(); });
    el.querySelector('[data-lb-settings]').addEventListener('click', e => { e.preventDefault(); openSettings(); });
    if (window.LBAppUpdate) window.LBAppUpdate.paint();
  }

  // Nov 23 2026 (Bench): every page's ☰ button = the same size as the main Home (index) one — 44×44, rounded square.
  // Only the size/shape is unified; each page keeps its own position and colours.
  if (!document.getElementById('lb-burger-size')) {
    const bs = document.createElement('style');
    bs.id = 'lb-burger-size';
    const B = ['.choco-nav-toggle', '.nav-toggle', '.lbnav-btn', '.burger'].map(s => 'html body ' + s).join(',');
    bs.textContent = B + '{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;flex:0 0 44px!important;border-radius:12px!important;padding:0!important;font-size:25px!important;line-height:1!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important}' +
      ['.choco-nav-toggle', '.nav-toggle', '.lbnav-btn', '.burger'].map(s => 'html body ' + s + ' svg').join(',') + '{width:22px!important;height:22px!important}' +
      '@media print{' + B + '{display:none!important}}' +
      // Nov 25 2026 (Bench: "gawin mo sa lahat ng may shortcut"): the calcs' / Calc Sales' own shortcut pills lift and glow too
      '[data-lb-pills]>a,[data-lb-pills]>button{transition:transform .18s ease,box-shadow .18s ease,color .18s ease,border-color .18s ease,background .18s ease!important}' +
      '[data-lb-pills]>a:hover,[data-lb-pills]>a:active,[data-lb-pills]>button:hover,[data-lb-pills]>button:active{transform:translateY(-2px) scale(1.05);color:#9e2f4a!important;border-color:rgba(168,64,94,.45)!important;background:#fff!important;box-shadow:0 6px 14px rgba(158,47,74,.22)}' +
      // Nov 24 2026 (Bench: "ung icon sa tab di pantay-pantay"): in the menu's hub / calculator tiles every icon sits at the same
      // height — the icon is pinned to the top, so a 2-line name ("Flower Calc") no longer pushes its icon up.
      'html body .lbnav-grid.lbnav-grid.lbnav-grid>a{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;text-align:center!important;gap:6px!important;padding-top:12px!important;line-height:1.15!important;word-break:keep-all!important;overflow-wrap:normal!important;hyphens:none!important}' +
      'html body .lbnav-grid.lbnav-grid.lbnav-grid>a>.hub-icon{flex:0 0 auto!important;margin:0!important}';
    document.head.appendChild(bs);
    // the text ☰ is thinner than the Home one: draw the same 3 rounded bars as index.html (✕ and other text stay as they are)
    const BARS = '<svg class="lb-bars" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect y="3" width="20" height="2.2" rx="1.1" fill="currentColor"/><rect y="8.9" width="20" height="2.2" rx="1.1" fill="currentColor"/><rect y="14.8" width="20" height="2.2" rx="1.1" fill="currentColor"/></svg>';
    const fixBars = b => { if (b.children.length === 0 && b.textContent.trim() === '☰') b.innerHTML = BARS; };
    const hookBars = () => document.querySelectorAll('.choco-nav-toggle,.nav-toggle,.lbnav-btn').forEach(b => {
      fixBars(b); if (b.__lbBars || !window.MutationObserver) return; b.__lbBars = 1;
      new MutationObserver(() => fixBars(b)).observe(b, { childList: true, characterData: true, subtree: true }); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { hookBars(); setTimeout(hookBars, 800); }); else { hookBars(); setTimeout(hookBars, 800); }
  }

  // Nov 25 2026 (Bench: "bakit 4 ung print kung kasya isa"): the print pages hide everything with visibility:hidden, which keeps
  // the hidden page's HEIGHT -> Chrome counted 3-4 sheets for a 1-sheet receipt. While printing, everything that is not the
  // receipt / print area (or one of its parents) is taken out with display:none, so only the real pages are counted.
  (function printOnlyRoot() {
    // Nov 26 2026 (Bench: "bakit dalawa ang print"): the calcs print .receipt-a4 / .receipt-thermal (position:fixed). A fixed box is
    // printed again on EVERY page, so a long page behind it (hidden, but still taking space) = the same receipt twice -> hide the rest.
    const ROOTS = ['#labelPrintArea.printing', '#receiptPrintArea.printing', 'body.print-a4 .receipt-a4', 'body.print-thermal .receipt-thermal', '[data-print-root]', '#rp', '#receipt', '#printArea', '#printView', '#pr'];
    let hidden = [];
    const filled = el => el && (el.textContent.trim() || el.querySelector('img,svg,canvas,table'));
    function before() {
      let root = null;
      for (const q of ROOTS) { const el = document.querySelector(q); if (filled(el)) { root = el; break; } }
      if (!root) return;
      if (!document.getElementById('lbpCss')) { const c = document.createElement('style'); c.id = 'lbpCss'; c.textContent = '@media print{.lbp-off{display:none!important}}'; document.head.appendChild(c); }
      for (let a = root; a && a !== document.body && a.parentElement; a = a.parentElement) {
        for (const sib of a.parentElement.children) if (sib !== a && !/^(STYLE|SCRIPT|LINK)$/.test(sib.tagName) && !sib.classList.contains('lbp-off')) { sib.classList.add('lbp-off'); hidden.push(sib); }
      }
    }
    function after() { hidden.forEach(el => el.classList.remove('lbp-off')); hidden = []; }
    addEventListener('beforeprint', before); addEventListener('afterprint', after);
    if (window.matchMedia) { const mq = matchMedia('print'); const f = e => (e.matches ? before() : after()); if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); }
  })();

  // Nov 23 2026 (Bench: "ung mp3 lagyan mo ng hide button"): the ♫ Music box in the menu can be folded away (remembered on this device).
  (function musicHide() {
    const run = () => {
      const inp = document.getElementById('chocoMusicUrlInput'); if (!inp) return;
      const box = inp.closest('.choco-music-box') || inp.parentElement; if (!box || box.__lbmh) return; box.__lbmh = 1;
      if (!document.getElementById('lbmhCss')) { const c = document.createElement('style'); c.id = 'lbmhCss';
        c.textContent = '.lbmh-head{display:flex!important;align-items:center;justify-content:space-between;gap:8px}button.lbmh-btn.lbmh-btn{width:auto!important;flex:0 0 auto!important;margin:0!important;border:1px solid rgba(158,47,74,.25)!important;background:rgba(255,255,255,.75)!important;color:#9e2f4a!important;border-radius:999px!important;padding:3px 10px!important;font-size:10px!important;font-weight:700!important;line-height:1.2!important;font-family:inherit;letter-spacing:.04em;cursor:pointer;text-transform:none;box-shadow:none!important;height:auto!important;min-height:0!important}' +
          '.lbmh-off>*:not(.lbmh-head){display:none!important}.lbmh-off .lbmh-head{margin-bottom:0!important}';
        document.head.appendChild(c); }
      let head = box.querySelector('label');
      if (!head || head.parentElement !== box) { head = document.createElement('div'); head.style.cssText = 'font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:#9e2f4a;margin-bottom:6px'; head.textContent = 'Music'; box.insertBefore(head, box.firstChild); }
      head.classList.add('lbmh-head');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lbmh-btn';
      const set = off => { box.classList.toggle('lbmh-off', off); b.textContent = off ? '▸ Show' : '▾ Hide'; try { localStorage.setItem('lbMusicHidden', off ? '1' : ''); } catch (e) {} };
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); set(!box.classList.contains('lbmh-off')); });
      head.appendChild(b);
      let off = false; try { off = localStorage.getItem('lbMusicHidden') === '1'; } catch (e) {}
      set(off);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  })();

  if (!document.getElementById('lb-nav-style')) {
    const st = document.createElement('style');
    st.id = 'lb-nav-style';
    st.textContent = '.lb-sec-title{display:flex!important;align-items:center;justify-content:space-between;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
      '.lb-sec-chev{font-size:14px;line-height:1;transition:transform .3s;opacity:.75;padding:2px 4px}.lb-sec-title.lb-closed .lb-sec-chev{transform:rotate(180deg)}' +
      '.lb-sec-body{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s ease,opacity .25s ease;opacity:1}.lb-sec-body.lb-closed{grid-template-rows:0fr;opacity:0}' +
      '.lb-sec-in{overflow:hidden;min-height:0;display:flex;flex-direction:column;gap:2px}' +
      '[data-lb-menu] a.lb-menu-active{font-weight:700;box-shadow:inset 3px 0 0 currentColor;}' +
      '.lb-menu-profile{display:flex;align-items:center;gap:10px;padding:10px 12px;margin:0 0 10px;border-radius:12px;' +
        'text-decoration:none;color:inherit;background:rgba(127,127,127,.06);}' +
      '.lb-menu-avatar{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:0 0 40px;}' +
      '.lb-menu-avatar-fallback{display:flex;align-items:center;justify-content:center;background:var(--teal,#1f8a8a);color:#fff;font-weight:700;font-size:16px;}' +
      '.lb-menu-profile-text{display:flex;flex-direction:column;min-width:0;}' +
      '.lb-menu-profile-name{font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.lb-menu-profile-sub{font-size:11.5px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.choco-drawer,.item-drawer,.flower-drawer{width:min(370px,90vw)!important;max-width:90vw!important;}' +
      '.lbnav-grid{gap:7px!important;}.lbnav-grid>a{min-width:0!important;width:auto!important;box-sizing:border-box!important;height:88px!important;min-height:88px!important;padding:8px 3px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:5px!important;font-size:12px!important;overflow:hidden;white-space:normal!important;overflow-wrap:anywhere;text-align:center;line-height:1.2!important;}' +
      '.lbw-row{flex-wrap:wrap;row-gap:6px;}.lbw-det{min-width:0;}.lbw-temp{white-space:nowrap;}.lbw-feels{white-space:normal;}' +
      '.lbw2-place{overflow:hidden;text-overflow:ellipsis;max-width:190px;}.lbw2-r{flex:0 0 auto;}' +
      '.lb-menu-weather{display:block;padding:4px 8px 10px;margin:0 0 8px;color:#3a2a2e;font-family:"Space Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;}' +
      '.lb-menu-weather{position:relative;}' +
      '.lbw-wrap{display:grid;grid-template-rows:1fr;transition:grid-template-rows .32s ease,opacity .25s ease;opacity:1;}.lbw-body{overflow:hidden;min-height:0;}' +
      '.lbw-hid .lbw-wrap{grid-template-rows:0fr;opacity:0;}' +
      '.lbw-tg{position:absolute;top:0;right:4px;z-index:3;display:flex;align-items:center;gap:8px;border:0;background:rgba(128,128,128,.14);color:inherit;border-radius:999px;padding:2px 9px;font:600 12px inherit;cursor:pointer;line-height:1.4;}' +
      '.lbw-sum{display:none;position:relative;z-index:2;font-size:15px;line-height:1.25;text-align:left;}.lbw-sum i{font-style:normal;opacity:.9;margin-left:6px;font-weight:600}.lbw-sum small{font-size:11px;font-weight:600;opacity:.95}.lbw-chev{position:relative;z-index:2;display:inline-block;transition:transform .3s;font-size:13px;}' +
      '.lb-menu-weather .lbw-tg>.wxs{display:none}.lbw-hid .lbw-tg>.wxs{display:block}' +
      '.lbw-hid .lbw-tg{position:relative;overflow:hidden;min-height:66px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5);background:#6aa8e8;}' +
      '.lbw-hid .lbw-tg{position:relative;width:100%;justify-content:space-between;padding:9px 14px;border-radius:14px;}.lbw-hid .lbw-sum{display:inline;}.lbw-hid .lbw-chev{transform:rotate(180deg);}' +
      '.lbw-row{display:flex;align-items:center;gap:10px;}' +
      '.lbw-ico{flex:0 0 54px;width:54px;height:54px;display:block;}' +
      '.lbw-ico .weather-emoji,.lbw-ico .h3-wrap,.lbw-ico svg{width:54px!important;height:54px!important;}' +
      '.lbw-main{display:flex;flex-direction:column;min-width:0;}' +
      '.lbw-temp{display:flex;align-items:flex-start;gap:4px;}' +
      '.lbw-t{font-size:38px;line-height:1;font-weight:600;letter-spacing:-.03em;}' +
      '.lbw-u{font-size:13px;margin-top:4px;display:flex;gap:4px;font-weight:600;}.lbw-u i{font-style:normal;cursor:pointer;opacity:.45;}.lbw-u i.on{opacity:1;}.lbw-u em{font-style:normal;opacity:.3;}' +
      '.lbw-feels{font-size:11.5px;opacity:.7;margin-top:3px;white-space:nowrap;font-weight:500;}' +
      '.lbw-det{display:flex;flex-direction:column;gap:2px;font-size:11.5px;line-height:1.3;margin-left:auto;text-align:left;font-weight:500;}.lbw-det span{opacity:.75;white-space:nowrap;}.lbw-det b{opacity:1;font-weight:700;margin-left:2px;}' +
      '.lbw-foot{display:flex;justify-content:space-between;gap:8px;font-size:12px;margin-top:7px;font-weight:600;}.lbw-when{opacity:.75;}.lbw-cond{opacity:.95;}' +
      '.lbw-place{position:relative;display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin:0 0 4px;}.lbw-sel{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px;}.lbw-place .lbw-pl{pointer-events:none;}.lbw2-place .lbw-sel{left:0;top:0;}' +
      '.lbw2{position:relative;display:flex;align-items:center;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid rgba(128,128,128,.22);}.lbw2-ico{flex:0 0 38px;width:38px;height:38px;display:block;}.lbw2-ico .h3-wrap,.lbw2-ico svg{width:38px!important;height:38px!important;}' +
      '.lbw2-info{display:flex;flex-direction:column;min-width:0;}.lbw2-place{position:relative;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.75;white-space:nowrap;}.lbw2-time{font-size:15px;font-weight:600;margin-top:2px;}' +
      '.lbw2-r{margin-left:auto;text-align:right;display:flex;flex-direction:column;}.lbw2-t b{font-size:22px;font-weight:600;letter-spacing:-.02em;}.lbw2-c{font-size:11.5px;opacity:.8;font-weight:600;}' +
      '.lbw-upd{font-size:10px;opacity:.45;margin-top:2px;letter-spacing:.02em;}' +
      '.lb-menu-profile{position:relative;}' +
      '.lb-menu-profile::after{content:"";position:absolute;left:30px;top:8px;width:11px;height:11px;border-radius:50%;' +
        'background:#e03a3a;border:2px solid #fdfbf7;display:none;}' +
      '.lb-menu-profile.lb-menu-has-unread::after{display:block;}' +
      '@media print{#lbcb-btn,#lbcb-panel,[id^="joyboy-"],.lbnav-btn,.lbnav-backdrop,.lbnav-drawer{display:none!important;}}';
    document.head.appendChild(st);
  }
  // ---- Standalone drawer (pages that don't have their own) ----
  if (selfScript && selfScript.hasAttribute('data-standalone') && !document.getElementById('lbnavDrawer')) {
    const side = selfScript.getAttribute('data-side') === 'right' ? 'right' : 'left';
    const top = parseInt(selfScript.getAttribute('data-top'), 10) || 14;
    const css = document.createElement('style');
    css.id = 'lbnav-standalone-style';
    css.textContent = [
      '.lbnav-btn{position:fixed;top:' + top + 'px;' + side + ':14px;z-index:99990;width:42px;height:42px;border-radius:12px;border:1px solid rgba(158,47,74,.18);background:rgba(255,255,255,.94);color:#9e2f4a;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 5px 16px rgba(60,30,40,.16);backdrop-filter:blur(6px);padding:0;font-family:inherit}',
      '.lbnav-btn:hover{background:#9e2f4a;color:#fff}',
      '.lbnav-btn{transition:transform .25s ease,opacity .25s ease,background .2s}.lbnav-btn.lbnav-hide{transform:translateY(-72px);opacity:0;pointer-events:none}',
      '.lbnav-backdrop{position:fixed;inset:0;z-index:99991;background:rgba(40,20,28,.35);backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .2s}',
      '.lbnav-backdrop.show{opacity:1;pointer-events:auto}',
      '.lbnav-drawer{position:fixed;top:0;bottom:0;left:0;width:min(370px,90vw);z-index:99992;background:#fdfbf9;border-right:1px solid #eee2e0;box-shadow:12px 0 40px rgba(60,30,40,.18);transform:translateX(-102%);transition:transform .25s ease;padding:18px 14px 24px;display:flex;flex-direction:column;gap:2px;overflow-y:auto;font-family:"Space Grotesk",system-ui,sans-serif;text-align:left}',
      '.lbnav-drawer.show{transform:none}',
      '.lbnav-close{align-self:flex-end;background:none;border:0;font-size:22px;color:#9a8a8e;cursor:pointer;padding:2px 8px;margin-bottom:4px}',
      '.lbnav-drawer .lbnav-hub{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:10px}',
      '.lbnav-drawer .lbnav-hub a{flex-direction:column;justify-content:center;text-align:center;gap:4px;padding:12px 4px;min-height:72px;font-size:11px;background:#fff;border:1px solid #eee2e0}',
      '.lbnav-drawer .hub-icon{font-size:20px}',
      '.lbnav-drawer a{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;color:#3a2a2e;text-decoration:none;font-size:14px;font-weight:600;line-height:1.3}',
      '.lbnav-drawer a:hover{background:rgba(201,80,107,.09);color:#9e2f4a}',
      '.lbnav-drawer a.active{background:#9e2f4a;color:#fff}',
      '.lbnav-drawer .lbnav-title{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#9e2f4a;font-weight:700;margin:10px 12px 4px}',
      '@media print{.lbnav-btn,.lbnav-backdrop,.lbnav-drawer{display:none!important}}',
      // keep the top-left "← Back" link clear of the ☰ button
      (side === 'left' ? '.back-link,#backLink{margin-left:52px!important}' : '')
    ].join('\n');
    const shift = selfScript.getAttribute('data-shift');
    if (shift && side === 'left') css.textContent += '\n' + shift + '{padding-left:60px!important}';
    document.head.appendChild(css);

    const btn = document.createElement('button');
    btn.className = 'lbnav-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Open menu'); btn.textContent = '☰';
    const back = document.createElement('div'); back.className = 'lbnav-backdrop';
    const drawer = document.createElement('nav'); drawer.className = 'lbnav-drawer'; drawer.id = 'lbnavDrawer';
    drawer.innerHTML = '<button type="button" class="lbnav-close" aria-label="Close menu">✕</button>' +
      '<div data-lb-menu data-hub-class="lbnav-hub" data-title-class="lbnav-title"></div>';
    const mount = () => { document.body.appendChild(back); document.body.appendChild(drawer); document.body.appendChild(btn); };
    // Nov 23 2026: the ☰ button slides away while you scroll DOWN (so it doesn't sit on titles) and comes back when you scroll up.
    let lastY = window.scrollY || 0;
    window.addEventListener('scroll', () => { const y = window.scrollY || 0; if (Math.abs(y - lastY) < 6) return; btn.classList.toggle('lbnav-hide', y > lastY && y > 80); lastY = y; }, { passive: true });
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

    const open = () => { drawer.classList.add('show'); back.classList.add('show'); };
    const close = () => { drawer.classList.remove('show'); back.classList.remove('show'); };
    btn.addEventListener('click', () => drawer.classList.contains('show') ? close() : open());
    back.addEventListener('click', close);
    drawer.querySelector('.lbnav-close').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  // A link added from another module gets its module name, e.g. "Dashboard (Chocolate)".
  const SHORT = { chocolate: 'Chocolate', flower: 'Flower', item: 'Item' };
  function withOrigin(x, key) {
    const m = REG[x.item[0]] ? REG[x.item[0]].module : null;
    return x.added && m && m !== key ? [x.item[0], x.item[1], x.item[2] + ' (' + SHORT[m] + ')'] : x.item;
  }

  // ---- ⚙️ Settings panel (Appearance + Edit Menu) ----
  const SECTION_TITLES = { chocolate: 'Chocolate Tools', flower: 'Flower Tools', item: 'Item Inventory', quick: 'Quick Tools', other: 'Other pages', mine: 'My own shortcuts' };
  let setTab = null, renaming = null, custErr = '', custDraft = { i: '', n: '', l: '' }, iconPick = null;
  // Icon choices for your own shortcuts (tap the icon to pick), plus a guess from the name / link so they are not all 🔗.
  const ICONS = ['🔗','🌐','🛍️','🛒','📦','🚚','🛵','💐','🌹','🌷','🌸','🍫','🎁','🎀','📊','📈','📋','📝','📄','📑','🗂️','📁','📅','🗓️','⏰','💰','💵','💳','🧾','🏦','👥','👤','📞','💬','📧','📣','⭐','❤️','✅','⚙️','🔧','🔍','📷','🖼️','🎨','🏷️','🏪','🏠','🚗','⛽','📍','🗺️','💡','📚','🎓','🍰','☕','🎉','🔔','🛡️'];
  function guessIcon(name, link) {
    const t = (String(name || '') + ' ' + String(link || '')).toLowerCase();
    const R2 = [[/bleems/, '🛍️'], [/shopify|shop|store/, '🛒'], [/order/, '📦'], [/deliver|driver/, '🛵'], [/sheet|excel|xls|docs\.google\.com\/spreadsheets/, '📊'], [/doc|drive\.google|pdf/, '📄'],
      [/calendar|schedule|duty/, '📅'], [/whatsapp|chat|messenger/, '💬'], [/mail|gmail/, '📧'], [/insta|facebook|tiktok|social/, '📣'], [/map|location/, '🗺️'], [/cash|petty|money|pay|bank/, '💰'],
      [/invoice|receipt|bill/, '🧾'], [/flower|rose|bouquet/, '💐'], [/choco/, '🍫'], [/gift|card/, '🎁'], [/photo|picture|image/, '📷'], [/report|dashboard|stat/, '📈'], [/supplier|vendor/, '🏪'],
      [/staff|hr|team|user/, '👥'], [/note/, '📝'], [/settings|admin/, '⚙️'], [/web|site|http|www|\.com/, '🌐']];
    for (const r of R2) if (r[0].test(t)) return r[1];
    return '🔗';
  }
  function iconGrid(target) {
    return '<div class="lbset-icons">' + ICONS.map(e => '<button type="button" data-iconset="' + e + '" data-for="' + esc(target) + '">' + e + '</button>').join('') + '</div>';
  }

  function settingsStyle() {
    if (document.getElementById('lb-settings-style')) return;
    const st = document.createElement('style');
    st.id = 'lb-settings-style';
    st.setAttribute('data-lb-theme-skip', '');   // has its own light + dark colours
    st.textContent = [
      '.lbset-back{position:fixed;inset:0;z-index:2147483000;background:rgba(30,15,22,.45);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Space Grotesk",system-ui,sans-serif}',
      '.lbset{--s-bg:#fdfbf9;--s-card:#fff;--s-ink:#3a2530;--s-dim:#8a7078;--s-line:#eee2e0;--s-acc:#9e2f4a;--s-acc-soft:rgba(158,47,74,.1);background:var(--s-bg);color:var(--s-ink);width:min(440px,100%);max-height:88vh;overflow-y:auto;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.3);padding:18px 16px 16px;text-align:left}',
      'html[data-lb-theme="dark"] .lbset{--s-bg:#1d1719;--s-card:#272023;--s-ink:#f1e6e8;--s-dim:#b3a0a6;--s-line:#3a3034;--s-acc:#e0879c;--s-acc-soft:rgba(224,135,156,.14)}',
      // Nov 23 2026: the title + ✕ stay at the top while you scroll the settings (no scrolling back up to close)
      '.lbset-head{display:flex;align-items:center;justify-content:space-between;margin:-18px -16px 14px;padding:14px 16px 10px;position:sticky;top:-18px;z-index:5;background:var(--s-bg);border-radius:18px 18px 0 0;box-shadow:0 6px 12px -10px rgba(0,0,0,.25)}',
      '.lbset-head b{font-size:17px}',
      '.lbset-x{background:var(--s-card);border:1px solid var(--s-line);border-radius:50%;width:40px;height:40px;font-size:18px;color:var(--s-ink);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;flex:none}',
      '.lbset h4{margin:16px 0 8px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--s-acc)}',
      '.lbset-ipk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.lbset-ipk button{display:flex;flex-direction:column;align-items:center;gap:6px;border:1.5px solid var(--s-line,#eadfe3);background:var(--s-card,#fff);border-radius:13px;padding:10px 6px 8px;font:inherit;color:inherit;cursor:pointer}' +
      '.lbset-ipk button.on{border-color:currentColor;box-shadow:0 0 0 2px rgba(0,0,0,.06)}.lbset-ipk .ipv{display:flex;gap:9px;font-size:19px;color:#3a2a32;line-height:1}.lbset-ipk .ipv .lbi-w{margin:0}.lbset-ipk b{font-size:12px;font-weight:600}',
      '.lbset-acc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.lbset-acc button{display:flex;align-items:center;gap:7px;border:1.5px solid var(--s-line,#eadfe3);background:var(--s-card,#fff);border-radius:11px;padding:7px 8px;font:inherit;font-size:11.5px;font-weight:600;color:inherit;cursor:pointer;text-align:left;min-width:0}' +
      '.lbset-acc button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lbset-acc button i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.7),0 1px 3px rgba(0,0,0,.2)}.lbset-acc button.on{border-color:currentColor;box-shadow:0 0 0 2px rgba(0,0,0,.06)}',
      '.lbset-seg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}.lbset-seg2{grid-template-columns:1fr 1fr}',
      '.lbset-link{display:flex;align-items:center;gap:10px;padding:11px 12px;border-bottom:1px solid var(--s-line);color:var(--s-ink);text-decoration:none;font-size:13.5px;font-weight:600}.lbset-link:last-child{border-bottom:0}.lbset-link:hover{background:var(--s-acc-soft)}',
      '.lbset-seg button,.lbset-tabs button{border:1px solid var(--s-line);background:var(--s-card);color:var(--s-ink);border-radius:10px;padding:10px 4px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}',
      '.lbset-seg button.on,.lbset-tabs button.on{background:var(--s-acc);border-color:var(--s-acc);color:#fff}',
      'html[data-lb-theme="dark"] .lbset-seg button.on,html[data-lb-theme="dark"] .lbset-tabs button.on{color:#1d1719}',
      '.lbset-note{font-size:11.5px;color:var(--s-dim);margin-top:7px;line-height:1.45}',
      '.lbset-tabs{display:flex;gap:6px;margin-bottom:8px}.lbset-tabs button{flex:1;padding:8px 4px;font-size:12px}',
      '.lbset-list{border:1px solid var(--s-line);border-radius:12px;background:var(--s-card);overflow:hidden}',
      '.lbset-row{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 10px;border-bottom:1px solid var(--s-line);font-size:13.5px}',
      '.lbset-row:last-child{border-bottom:0}.lbset-row.off .lbset-lbl{opacity:.45;text-decoration:line-through}',
      '.lbset-row input{width:18px;height:18px;accent-color:var(--s-acc);flex:0 0 auto;margin:0}',
      '.lbset-lbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lbset-tag{font-size:9px;letter-spacing:.08em;text-transform:uppercase;color:var(--s-acc);margin-left:5px}',
      '.lbset-btn{width:32px;height:32px;flex:0 0 auto;border:1px solid var(--s-line);background:transparent;color:var(--s-ink);border-radius:8px;cursor:pointer;font-size:13px;padding:0}',
      '.lbset-btn:disabled{opacity:.3;cursor:default}',
      '.lbset-add{display:flex;gap:6px;margin-top:8px}',
      '.lbset-pick{margin-top:8px;border:1px solid var(--s-line);border-radius:12px;background:var(--s-card);padding:0 10px 10px}',
      '.lbset-pick summary{cursor:pointer;padding:11px 0;font-size:13px;font-weight:700;color:var(--s-acc);list-style:none}.lbset-pick summary::-webkit-details-marker{display:none}',
      '.lbset-pg{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--s-dim);margin:10px 0 4px}',
      '.lbset-pi{display:flex;align-items:center;gap:10px;padding:7px 2px;font-size:13.5px;border-bottom:1px solid var(--s-line);cursor:pointer}.lbset-pi input{width:18px;height:18px;accent-color:var(--s-acc);margin:0;flex:0 0 auto}',
      '.lbset-pgo{width:100%;margin-top:10px;border:0;background:var(--s-acc);color:#fff;border-radius:10px;padding:11px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
      '.lbset-ren{flex:1;min-width:0;padding:7px 8px;border:1px solid var(--s-acc);border-radius:8px;background:var(--s-card);color:var(--s-ink);font:inherit;font-size:13px}',
      '.lbset-new{margin-top:10px;padding:10px;border:1px dashed var(--s-line);border-radius:12px;display:flex;flex-direction:column;gap:6px}',
      '.lbset-new b{font-size:12.5px}.lbset-new input{padding:9px 10px;border:1px solid var(--s-line);border-radius:10px;background:var(--s-card);color:var(--s-ink);font:inherit;font-size:13px;min-width:0}',
      '.lbset-new .r{display:flex;gap:6px}.lbset-new .r input:last-child{flex:1}',
      '.lbset-ico{flex:0 0 64px;border:1px solid var(--s-line);border-radius:10px;background:var(--s-card);color:var(--s-ink);font-size:18px;cursor:pointer;padding:6px 4px}.lbset-ico small{font-size:10px;opacity:.6}',
      '.lbset-ico.sm{flex:none;font-size:15px;padding:1px 4px;margin-right:2px;border-radius:7px;vertical-align:middle}',
      '.lbset-icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:4px;padding:8px;border:1px solid var(--s-line);border-radius:10px;background:var(--s-card);margin:4px 0}',
      '.lbset-icons button{font-size:19px;border:1px solid transparent;background:transparent;border-radius:8px;padding:5px 0;cursor:pointer}.lbset-icons button:hover{border-color:var(--s-acc);background:var(--s-acc-soft)}',
      '.lbset-err{color:#c0392b;font-size:12px}',
      '.lbset-add select{flex:1;min-width:0;padding:9px 8px;border:1px solid var(--s-line);border-radius:10px;background:var(--s-card);color:var(--s-ink);font:inherit;font-size:13px}',
      '.lbset-add button,.lbset-reset{border:0;background:var(--s-acc-soft);color:var(--s-acc);border-radius:10px;padding:9px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
      '.lbset-reset{background:none;padding:10px 0 0;font-size:12px;font-weight:600}',
      '.lbset-walls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.lbset-wall{position:relative;aspect-ratio:16/10;border:2px solid var(--s-line);border-radius:10px;background:var(--s-card) center/cover no-repeat;color:var(--s-ink);font:inherit;font-size:11px;font-weight:700;cursor:pointer;padding:0;display:flex;align-items:flex-end;justify-content:flex-start;overflow:hidden}',
      '.lbset-wall span{display:block;width:100%;padding:12px 6px 4px;background:linear-gradient(transparent,rgba(0,0,0,.55));color:#fff;text-align:left;text-shadow:0 1px 2px rgba(0,0,0,.5);font-size:10.5px}',
      '.lbset-wall.none{align-items:center;justify-content:center;text-align:center;color:var(--s-dim)}',
      '.lbset-wall.on{border-color:var(--s-acc);box-shadow:0 0 0 2px var(--s-acc-soft)}',
      '.lbset-wall.on::after{content:"✓";position:absolute;top:4px;right:6px;width:18px;height:18px;border-radius:50%;background:var(--s-acc);color:#fff;font-size:11px;line-height:18px;text-align:center}',
      '.lbset-wall.add{border-style:dashed;align-items:center;justify-content:center;text-align:center;color:var(--s-acc);cursor:pointer}',
      '.lbset-wallx{position:absolute;top:3px;left:3px;width:22px;height:22px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:11px;line-height:22px;padding:0;cursor:pointer;z-index:2}',
      '.lbset-wallbox{position:relative}',
      '.lbset-range{width:100%;accent-color:var(--s-acc);margin:6px 0 0}',
      '.lbset-rl{display:flex;justify-content:space-between;font-size:12.5px;font-weight:600}',
      '@media(max-width:600px){.lbset-back{align-items:flex-end;padding:0}.lbset{width:100%;border-radius:18px 18px 0 0;max-height:86vh;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}}',
      '@media print{.lbset-back{display:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function updatePrefs(key, fn) {
    const all = readPrefs();
    const p = all[key] || {};
    p.order = p.order || arranged(key).map(x => x.item[0]);
    p.hidden = p.hidden || [];
    p.added = p.added || [];
    fn(p);
    all[key] = p;
    writePrefs(all);
    renderAll();
    drawSettings();
  }

  let lookErr = '';
  function lookHtml() {
    const L = window.LBLook;
    if (!L) return '';
    const g = L.get(), pres = L.presets(), mine = L.walls();
    let h = '';
    const A = window.LBAccent, IC = window.LBIcons;
    if (A) {
      const cur = A.get();
      h += '<h4>Color theme</h4><div class="lbset-acc" data-lb-acc-skip>' + A.list().map(p => '<button type="button" data-accent="' + p.id + '" class="' + (cur === p.id ? 'on' : '') + '" title="' + esc(p.name) + '">' +
        '<i style="background:linear-gradient(135deg,' + p.a + ' 0 50%,' + p.d + ' 50% 100%)"></i><span>' + esc(p.name) + '</span></button>').join('') + '</div>' +
        '<div class="lbset-note">Changes the main colour of the buttons, titles and boxes. Lalabella Rose = as designed. Saved on this device.</div>';
    }
    h += '<h4>Wallpaper</h4><div class="lbset-walls">';
    h += '<button type="button" class="lbset-wall none' + (g.wall === 'off' ? ' on' : '') + '" data-wall="off">No wallpaper</button>';
    pres.forEach(p => { h += '<button type="button" class="lbset-wall' + (g.wall === p.id ? ' on' : '') + '" data-wall="' + p.id + '" style="background-image:url(&quot;' + p.uri + '&quot;)"><span>' + esc(p.name) + '</span></button>'; });
    mine.forEach((u, i) => {
      h += '<div class="lbset-wallbox"><button type="button" class="lbset-wall' + (g.wall === 'u' + i ? ' on' : '') + '" data-wall="u' + i + '" style="background-image:url(&quot;' + u + '&quot;);width:100%"><span>My photo ' + (i + 1) + '</span></button>' +
        '<button type="button" class="lbset-wallx" data-wallx="' + i + '" aria-label="Remove my photo ' + (i + 1) + '">✕</button></div>';
    });
    if (mine.length < L.maxWalls) h += '<label class="lbset-wall add">＋ Add my own<input type="file" accept="image/*" data-wallfile hidden></label>';
    h += '</div>' + (lookErr ? '<div class="lbset-err">' + esc(lookErr) + '</div>' : '') +
      '<div class="lbset-note">Pick one of the Lalabella designs or add your own photo (up to ' + L.maxWalls + '). Saved on this device only.</div>';
    h += '<h4>Text size</h4><div class="lbset-rl"><span>Bigger / smaller text &amp; screen</span><span id="lbsetTextVal">' + g.text + '%</span></div>' +
      '<input class="lbset-range" type="range" min="85" max="140" step="5" value="' + g.text + '" data-text aria-label="Text size">' +
      '<div class="lbset-rl" style="font-size:11px;color:var(--s-dim);font-weight:500"><span>Small</span><span>Normal 100%</span><span>Large</span></div>' +
      '<div class="lbset-note">Makes everything on the page bigger or smaller (like zoom), saved on this device. Applies when you let go of the slider.</div>';
    h += '<h4>Boxes &amp; icons</h4><div class="lbset-seg lbset-seg2">' +
      '<button type="button" data-glass="on" class="' + (g.glass ? 'on' : '') + '">🪟 Glassy: On</button>' +
      '<button type="button" data-glass="off" class="' + (g.glass ? '' : 'on') + '">Glassy: Off</button></div>' +
      '<div class="lbset-rl" style="margin-top:12px"><span>See-through boxes</span><span id="lbsetAlphaVal">' + g.alpha + '%</span></div>' +
      '<input class="lbset-range" type="range" min="0" max="70" step="5" value="' + g.alpha + '" data-alpha aria-label="Box transparency">' +
      '<div class="lbset-note">0% = solid boxes. Higher = you see the wallpaper through them. Glassy adds a frosted blur.</div>' +
      '<div class="lbset-rl" style="margin:12px 0 6px"><span>Icon shape</span></div><div class="lbset-seg">' +
      [['plain', 'Default'], ['circle', '⭕ Circle'], ['square', '⬜ Box']].map(m => '<button type="button" data-icons="' + m[0] + '" class="' + (g.icons === m[0] ? 'on' : '') + '">' + m[1] + '</button>').join('') + '</div>' +
      (window.LBIcons && window.LBIcons.packs ? (() => { const IC = window.LBIcons, pk = IC.pack(), demo = ['flower', 'choc', 'camera', 'cart'];
        return '<div class="lbset-rl" style="margin:14px 0 6px"><span>Icon style</span><span>' + esc((IC.packs().filter(p => p[0] === pk)[0] || ['', ''])[1]) + '</span></div><div class="lbset-ipk">' +
          IC.packs().map(p => '<button type="button" data-ipack="' + p[0] + '" class="' + (pk === p[0] ? 'on' : '') + '"><span class="ipv" data-ipv="' + p[0] + '">' + demo.map(n => IC.chip(n)).join('') + '</span><b>' + esc(p[1]) + '</b></button>').join('') + '</div>' +
          '<div class="lbset-note">Changes the icons everywhere — the ☰ menu, the side dock, buttons and titles on every page. Saved on this device.</div>'; })() : '') +
      '<button type="button" class="lbset-reset" data-lookreset>↺ Reset look &amp; feel</button>';
    return h;
  }

  function drawSettings() {
    const box = document.getElementById('lbsetBody');
    if (!box) return;
    const T = window.LBTheme;
    const mode = T ? T.get() : 'light';
    const modes = [['light', '☀️ Light'], ['dark', '🌙 Dark'], ['auto', '🌓 Auto']];
    let h = '<h4>Appearance</h4><div class="lbset-seg">' +
      modes.map(m => '<button type="button" data-mode="' + m[0] + '" class="' + (mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>').join('') + '</div>';
    if (!T) h += '<div class="lbset-note">Theme file not loaded on this page.</div>';
    else if (T.isNativeDark()) h += '<div class="lbset-note">This page already has its own dark design, so it stays as is. Other pages follow your choice.</div>';
    else if (mode === 'auto') h += '<div class="lbset-note">Auto follows your phone or computer setting.</div>';

    h += lookHtml();

    // Season theme (Undas / Christmas): look + menu sounds, per device. See shared/season.js
    { const S = window.lbSeason;
      if (S) {
        const cur = S.get(), act = S.active(), sv = S.vol();
        const opts = [['auto', '📅 Auto']].concat(S.themes().map(t => [t.id, t.label]));
        h += '<h4>Season theme</h4><div class="lbset-seg lbset-seg2">' + opts.map(o => '<button type="button" data-season="' + o[0] + '" class="' + (cur === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>' +
          '<div class="lbset-note">Now: <b>' + (S.themes().filter(t => t.id === act)[0] || {}).label + '</b>' + (cur === 'auto' ? ' (Auto: Undas Oct 28 – Nov 3, Christmas Dec 1 – Jan 6, Default the rest of the year)' : '') + '. A holiday theme adds animations and its own sounds when you open the ☰ menu and tap inside it. Default keeps the normal piano sounds.</div>' +
          '<div class="lbset-seg lbset-seg2" style="margin-top:8px"><button type="button" data-seasonanim="on" class="' + (S.anim() ? 'on' : '') + '">✨ Animation on</button><button type="button" data-seasonanim="off" class="' + (S.anim() ? '' : 'on') + '">Off</button></div>' +
          '<div class="lbset-rl" style="margin-top:8px"><span>Theme sound</span><span id="lbsetSeaVal">' + (sv ? sv + '%' : 'Silent') + '</span></div>' +
          '<input class="lbset-range" type="range" min="0" max="100" step="5" value="' + sv + '" data-seasonvol aria-label="Theme sound volume">' +
          '<button type="button" class="lbset-reset" style="margin-top:8px" data-seasontest>🎵 Test theme sound</button>';
      } }

    // Side dock on/off
    const dockOn = !dockOff_();
    h += '<h4>Side Dock</h4><div class="lbset-seg lbset-seg2">' +
      '<button type="button" data-dock="on" class="' + (dockOn ? 'on' : '') + '">🧲 On</button>' +
      '<button type="button" data-dock="off" class="' + (dockOn ? '' : 'on') + '">Off</button></div>' +
      '<div class="lbset-note">On = one slim glass handle on the screen edge that slides out Chat, Nova, the orders bell and your own shortcuts. Off = nothing floats on the screen (open Chat and Nova from the list below).</div>';
    // New-order alert sound (Shopify orders): volume of the ring on this device
    { let av = 80; try { const v = parseInt(localStorage.getItem('lbAlertVol'), 10); if (isFinite(v)) av = Math.max(0, Math.min(100, v)); } catch (e) {}
      let am = 'alarm'; try { am = localStorage.getItem('lbAlertMode') === 'voice' ? 'voice' : 'alarm'; } catch (e) {}
      h += '<h4>New-order alert sound</h4><div class="lbset-seg lbset-seg2" style="margin-bottom:8px">' +
        '<button type="button" data-alertmode="alarm" class="' + (am === 'alarm' ? 'on' : '') + '">🔔 Alarm</button>' +
        '<button type="button" data-alertmode="voice" class="' + (am === 'voice' ? 'on' : '') + '">🗣️ Voice</button></div>' +
        '<div class="lbset-rl"><span>Volume</span><span id="lbsetVolVal">' + (av ? av + '%' : 'Silent') + '</span></div>' +
        '<input class="lbset-range" type="range" min="0" max="100" step="5" value="' + av + '" data-alertvol aria-label="Alert volume">' +
        '<button type="button" class="lbset-reset" style="margin-top:8px" data-alerttest>🔔 Test sound</button>' +
        '<div class="lbset-note">Alarm = ring tone. Voice = it speaks, e.g. "New order, 2 0 2 4 5, for Moda Mall" and on a branch device "Moda Mall, you have a new order". Rings / speaks when a new order comes in and stays until you tap the pop-up. 0 = silent (you still get the pop-up). The phone\'s own notification sound (app closed) follows the phone\'s volume. Saved on this device.</div>'; }
    // Notifications on this device (push): on/off + which kinds
    h += '<h4>Notifications (this device)</h4><div id="lbsetPush" class="lbset-note">Checking…</div>';
    // Chat alerts (Android app only): how a new message shows up on the phone
    if (/Android/i.test(navigator.userAgent || '')) {
      let cm = 'bubble'; try { cm = localStorage.getItem('lbChatMode') || 'bubble'; } catch (e) {}
      const cms = [['bubble', '💬 Bubble'], ['popup', '🔔 Pop-up'], ['quiet', '🔕 Notification only']];
      h += '<h4>Chat alerts (Android app)</h4><div class="lbset-seg">' +
        cms.map(m => '<button type="button" data-chatmode="' + m[0] + '" class="' + (cm === m[0] ? 'on' : '') + '">' + m[1] + '</button>').join('') + '</div>' +
        '<div class="lbset-note">Bubble = floating chat head like Messenger (Android 11+; allow bubbles for Lalabella in phone settings). Pop-up = banner on top of the screen. Notification only = quiet entry in the notification list with a Reply box, no pop-up. Needs the latest app and the home-screen widget linked once.</div>';
    }

    // System & admin pages
    const sys = [['chatbox.html', '💬', 'Staff Chat']].concat(SYS.map(h2 => REG[h2] && REG[h2].item).filter(i => i && itemAllowed(i)));
    if (sys.length) h += '<h4>System &amp; Admin</h4><div class="lbset-list">' + sys.map(i =>
      '<a class="lbset-link" href="' + esc(FROM_AWARE.indexOf(i[0]) !== -1 ? i[0] + '?from=' + encodeURIComponent(stem) : i[0]) + '"><span>' + i[1] + '</span><span class="lbset-lbl">' + esc(i[2]) + '</span><span aria-hidden="true">›</span></a>').join('') + '</div>';

    const modKey = moduleOf(page);
    const tabs = ['chocolate', 'flower', 'item'].filter(moduleAllowed);
    tabs.push('quick');
    if (tabs.indexOf(setTab) === -1) setTab = (modKey && tabs.indexOf(modKey) !== -1) ? modKey : 'quick';

    h += '<h4>Edit Menu</h4>';
    if (tabs.length > 1) h += '<div class="lbset-tabs">' + tabs.map(k =>
      '<button type="button" data-tab="' + k + '" class="' + (k === setTab ? 'on' : '') + '">' + esc(SECTION_TITLES[k]) + '</button>').join('') + '</div>';

    const list = arranged(setTab);
    h += '<div class="lbset-list">' + list.map((x, n) => {
      const i = x.item;
      const lbl = renaming === i[0]
        ? '<input class="lbset-ren" id="lbsetRen" maxlength="40" value="' + esc(i[2]) + '" placeholder="New name" aria-label="New name"><button type="button" class="lbset-btn" data-rensave="' + esc(i[0]) + '" aria-label="Save name">✓</button>'
        : '<span class="lbset-lbl">' + (i[4] === 'custom' ? '<button type="button" class="lbset-ico sm" data-iconpick="' + esc(i[0]) + '" title="Change icon">' + i[1] + '</button>' : i[1]) + ' ' + esc(withOrigin(x, setTab)[2]) + (x.added ? '<span class="lbset-tag">added</span>' : '') + '</span>' +
          '<button type="button" class="lbset-btn" data-rename="' + esc(i[0]) + '" aria-label="Rename">✏️</button>';
      return '<div class="lbset-row' + (x.hidden ? ' off' : '') + '">' +
        '<input type="checkbox" data-show="' + esc(i[0]) + '"' + (x.hidden ? '' : ' checked') + ' aria-label="Show ' + esc(i[2]) + '">' + lbl +
        '<button type="button" class="lbset-btn" data-move="-1" data-h="' + esc(i[0]) + '"' + (n === 0 ? ' disabled' : '') + ' aria-label="Move up">▲</button>' +
        '<button type="button" class="lbset-btn" data-move="1" data-h="' + esc(i[0]) + '"' + (n === list.length - 1 ? ' disabled' : '') + ' aria-label="Move down">▼</button>' +
        (i[4] === 'custom' ? '<button type="button" class="lbset-btn" data-cdel="' + esc(i[0]) + '" aria-label="Delete shortcut">🗑</button>' : x.added ? '<button type="button" class="lbset-btn" data-remove="' + esc(i[0]) + '" aria-label="Remove">✕</button>' : '') +
        '</div>' + (iconPick === i[0] ? iconGrid(i[0]) : '');
    }).join('') + '</div>';

    const inSection = list.map(x => x.item[0]);
    const addable = Object.keys(REG).map(k => REG[k].item).filter(i => inSection.indexOf(i[0]) === -1 && itemAllowed(i) && (setTab !== 'quick' || SYS.indexOf(i[0]) === -1));
    {
      const groups = {};
      const onPage = (setTab === 'quick' && modKey) ? arranged(modKey).filter(x => !x.hidden).map(x => x.item[0]) : [];  // already in this page's own section
      addable.filter(i => onPage.indexOf(i[0]) === -1).forEach(i => { const m = REG[i[0]].module || REG[i[0]].grp || 'quick'; (groups[m] = groups[m] || []).push(i); });
      if (Object.keys(groups).length) h += '<details class="lbset-pick"><summary>＋ Add tools as shortcuts (tick as many as you want)</summary>' +
        Object.keys(groups).map(m => '<div class="lbset-pg">' + esc(SECTION_TITLES[m] || m) + '</div>' + groups[m].map(i =>
          '<label class="lbset-pi"><input type="checkbox" data-pick="' + esc(i[0]) + '"><span>' + i[1] + ' ' + esc(i[2]) + '</span></label>').join('')).join('') +
        '<button type="button" class="lbset-pgo" data-addmany>Add ticked tools to ' + esc(SECTION_TITLES[setTab]) + '</button>' +
        '<div class="lbset-note">They show up in the menu right away. Then tap ✏️ to rename them.</div></details>';
    }
    {
      const curIco = custDraft.i || guessIcon(custDraft.n, custDraft.l);
      h += '<div class="lbset-new"><b>＋ Add your own shortcut to ' + esc(SECTION_TITLES[setTab]) + '</b><div class="r"><button type="button" class="lbset-ico" id="lbcIconBtn" data-iconpick="__new" aria-label="Pick an icon" title="Pick an icon">' + esc(curIco) + ' <small>▾</small></button><input type="hidden" id="lbcIcon" value="' + esc(custDraft.i) + '"><input id="lbcName" maxlength="40" placeholder="Name (e.g. Supplier Sheet)" aria-label="Name" value="' + esc(custDraft.n) + '"></div>' +
        (iconPick === '__new' ? iconGrid('__new') : '') +
        '<input id="lbcLink" maxlength="500" value="' + esc(custDraft.l) + '" placeholder="Page or link (e.g. notes.html or https://…)" aria-label="Link">' +
        (custErr ? '<div class="lbset-err">' + esc(custErr) + '</div>' : '') +
        '<button type="button" class="lbset-reset" style="padding:9px 14px;background:var(--s-acc-soft)" data-cadd>Add shortcut</button></div>';
    }
    h += '<button type="button" class="lbset-reset" data-reset>↺ Reset ' + esc(SECTION_TITLES[setTab]) + ' to default</button>';
    h += '<div class="lbset-note">Unchecked = hidden from the menu. ✏️ = rename. Saved on this device only.</div>';
    box.innerHTML = h;
    fillPush();
  }

  // ---- Notifications section (push.js): fills in after the panel is drawn, because the check is async ----
  let pushMsg = '';
  function fillPush() {
    const el = document.getElementById('lbsetPush');
    if (!el) return;
    const P = window.LBPush;
    if (!P || !P.status) { el.textContent = 'Notifications are not available on this page.'; return; }
    P.status().then(st => {
      const e2 = document.getElementById('lbsetPush');
      if (!e2) return;
      const on = (v, k) => '<button type="button" data-pushk="' + k + '" class="' + (v ? 'on' : '') + '">' + (k === 'chat' ? '💬 Chat messages: ' : k === 'orders' ? '🛍️ New orders: ' : '🌸 Rate approvals: ') + (v ? 'On' : 'Off') + '</button>';
      let x = '';
      if (!st.supported) x = '<div class="lbset-note">This browser cannot show notifications when the app is closed.</div>';
      else if (st.needsHomeScreen) x = '<div class="lbset-note">On iPhone/iPad, notifications only work from the Home Screen app (iOS 16.4 or newer). Add Lalabella to your Home Screen, open it from there, then come back here.</div>';
      else if (st.perm === 'denied') x = '<div class="lbset-note">Notifications are blocked for Lalabella on this device. Allow them in the phone/browser settings for this app or site, then reopen this panel.</div>';
      else if (!st.on) x = '<button type="button" class="lbset-reset" style="margin-top:0" data-pushon>🔔 Turn on notifications</button>' +
        '<div class="lbset-note">' + (st.userOff ? 'Notifications are off on this device.' : (isSaudiTeam() ? 'Get alerts for new transfers to Saudi and messages even when the app is closed.' : 'Get alerts for new orders and messages even when the app is closed.')) + '</div>';
      else x = '<div class="lbset-seg lbset-seg2">' + on(st.chat, 'chat') + (isSaudiTeam() ? '' : on(st.orders, 'orders')) + (isAdmin() ? on(st.approvals, 'approvals') : '') + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="lbset-reset" style="margin:0;flex:1" data-pushtest>Send test</button>' +
        '<button type="button" class="lbset-reset" style="margin:0;flex:1" data-pushoff>Turn off here</button></div>' +
        '<div class="lbset-note">On for this device. Choose what you want to be notified about. Saved for this device only.</div>';
      if (pushMsg) { x += '<div class="lbset-note">' + esc(pushMsg) + '</div>'; pushMsg = ''; }
      e2.className = ''; e2.innerHTML = x;
    }).catch(() => { el.textContent = 'Could not check notifications right now.'; });
  }

  function saveRename(h) {
    const inp = document.getElementById('lbsetRen');
    const v = inp ? inp.value.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    renaming = null;
    updatePrefs(setTab, p => { p.rename = p.rename || {}; if (v) p.rename[h] = v; else delete p.rename[h]; });
  }
  function addCustom() {
    const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
    const name = val('lbcName').replace(/\s+/g, ' ').slice(0, 40), ico = val('lbcIcon') || guessIcon(val('lbcName'), val('lbcLink'));
    let href = val('lbcLink');
    custErr = ''; custDraft = { i: val('lbcIcon'), n: val('lbcName'), l: href };
    if (!name) custErr = 'Write a name for the shortcut.';
    else if (!href) custErr = 'Paste the page or link.';
    else if (/^\s*(javascript|data|vbscript|file):/i.test(href)) custErr = 'That kind of link is not allowed.';
    else if (/^https?:\/\//i.test(href)) { /* ok */ }
    else if (/^[\w\-\/]+\.html?(\?[^\s]*)?$/i.test(href)) { /* page in this system */ }
    else if (/^[\w\-]+(\.[\w\-]+)+(\/\S*)?$/.test(href)) href = 'https://' + href;
    else custErr = 'Use a page like notes.html or a link starting with https://';
    if (!custErr && REG[href]) custErr = 'That link is already in the menu — use ✏️ to rename it.';
    if (custErr) { drawSettings(); return; }
    const c = readCustom(); c.push({ h: href, i: ico, l: name, s: setTab });
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(c)); } catch (x) { custErr = 'Could not save on this device.'; drawSettings(); return; }
    const it = [href, ico, name, '', 'custom'];
    if (setTab === 'quick') QUICK.push(it); else CUSTOM_OTHER.push(it);
    REG[href] = { item: it, module: null, grp: 'mine' };
    custDraft = { i: '', n: '', l: '' };
    updatePrefs(setTab, p => {
      if (setTab !== 'quick' && p.added.indexOf(href) === -1) p.added.push(href);
      p.order = p.order.filter(x => x !== href).concat(href);
    });
  }

  function onSettingsClick(e) {
    const t = e.target.closest('button,input');
    if (!t) return;
    if (t.type === 'range' || t.type === 'file') return;
    if (t.dataset.season) { window.lbSeason.set(t.dataset.season); drawSettings(); window.lbSeason.play('open'); return; }
    if (t.dataset.seasonanim) { window.lbSeason.setAnim(t.dataset.seasonanim === 'on'); drawSettings(); return; }
    if (t.hasAttribute('data-seasontest')) { if (!window.lbSeason.play('open')) alert('Default theme uses the normal sounds. Pick Undas or Christmas to hear a theme sound.'); return; }
    if (t.dataset.wall) { lookErr = ''; window.LBLook.set({ wall: t.dataset.wall }); drawSettings(); return; }
    if (t.dataset.wallx) { if (!confirm('Remove this photo?')) return; lookErr = ''; window.LBLook.removeWall(parseInt(t.dataset.wallx, 10)); drawSettings(); return; }
    if (t.dataset.glass) { window.LBLook.set({ glass: t.dataset.glass === 'on' }); drawSettings(); return; }
    if (t.dataset.icons) { window.LBLook.set({ icons: t.dataset.icons }); drawSettings(); return; }
    if (t.dataset.accent) { window.LBAccent.set(t.dataset.accent); drawSettings(); return; }
    if (t.dataset.ipack) { window.LBIcons.pack(t.dataset.ipack); drawSettings(); return; }
    if (t.hasAttribute('data-lookreset')) { if (!confirm('Reset wallpaper, text size, boxes and icons to the default look?')) return; lookErr = ''; window.LBLook.reset(); drawSettings(); return; }
    if (t.hasAttribute('data-pushon')) { t.disabled = true; window.LBPush.turnOn().then(ok => { pushMsg = ok ? '' : 'Could not turn on. Allow notifications when asked, or check phone settings.'; fillPush(); }); return; }
    if (t.hasAttribute('data-pushoff')) { t.disabled = true; window.LBPush.turnOff().then(() => { fillPush(); }); return; }
    if (t.hasAttribute('data-pushtest')) { t.disabled = true; window.LBPush.sendTest().then(ok => { pushMsg = ok ? 'Test sent — it should arrive in a few seconds.' : 'Could not send the test.'; fillPush(); }); return; }
    if (t.dataset.pushk) {
      const k = t.dataset.pushk, nowOn = t.classList.contains('on');
      t.disabled = true;
      window.LBPush.setPrefs(k === 'chat' ? !nowOn : undefined, k === 'orders' ? !nowOn : undefined, k === 'approvals' ? !nowOn : undefined).then(ok => { if (!ok) pushMsg = 'Could not save. Try again.'; fillPush(); });
      return;
    }
    if (t.hasAttribute('data-alerttest')) { if (window.lbAlertTest) window.lbAlertTest(); return; }
    if (t.hasAttribute('data-alertmode')) {
      const m = t.getAttribute('data-alertmode') === 'voice' ? 'voice' : 'alarm';
      try { localStorage.setItem('lbAlertMode', m); } catch (x) {}
      t.parentNode.querySelectorAll('[data-alertmode]').forEach(b => b.classList.toggle('on', b === t));
      if (window.lbAlertTest) window.lbAlertTest();
      return;
    }
    if (t.dataset.dock) { try { if (t.dataset.dock === 'on') localStorage.removeItem('lbDockOff'); else localStorage.setItem('lbDockOff', '1'); } catch (x) {} location.reload(); return; }
    if (t.dataset.chatmode) {
      const m = t.dataset.chatmode;
      try { localStorage.setItem('lbChatMode', m); } catch (x) {}
      location.href = 'intent://chatmode?m=' + m + '#Intent;scheme=lalabella;package=com.mysystemlla.twa;end';
      drawSettings(); return;
    }
    if (t.dataset.mode) { if (window.LBTheme) window.LBTheme.set(t.dataset.mode); drawSettings(); return; }
    if (t.dataset.iconpick || t.dataset.iconset) {   // keep what was typed in the new-shortcut form across the redraw
      const v = id => { const e = document.getElementById(id); return e ? e.value : null; };
      if (v('lbcName') !== null) custDraft = { i: v('lbcIcon') || '', n: v('lbcName') || '', l: v('lbcLink') || '' };
    }
    if (t.dataset.iconpick) {
      iconPick = iconPick === t.dataset.iconpick ? null : t.dataset.iconpick; drawSettings(); return;
    }
    if (t.dataset.iconset) {
      const ico = t.dataset.iconset, target = t.dataset.for;
      if (target === '__new') custDraft.i = ico;
      else {
        const c = readCustom(); c.forEach(x => { if (x && x.h === target) x.i = ico; });
        try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(c)); } catch (x) {}
        if (REG[target] && REG[target].item) REG[target].item[1] = ico;
        [QUICK, CUSTOM_OTHER].forEach(arr => arr.forEach(q => { if (q[0] === target) q[1] = ico; }));
        try { renderAll(); } catch (x) {}
      }
      iconPick = null; drawSettings(); return;
    }
    if (t.dataset.tab) { setTab = t.dataset.tab; renaming = null; custErr = ''; iconPick = null; drawSettings(); return; }
    if (t.dataset.rename) { renaming = t.dataset.rename; drawSettings(); const r = document.getElementById('lbsetRen'); if (r) { r.focus(); r.select(); } return; }
    if (t.dataset.rensave) { saveRename(t.dataset.rensave); return; }
    if (t.dataset.cdel) {
      if (!confirm('Delete this shortcut?')) return;
      const h = t.dataset.cdel;
      try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(readCustom().filter(c => c.h !== h))); } catch (x) {}
      const q = QUICK.findIndex(z => z[0] === h); if (q !== -1) QUICK.splice(q, 1);
      const o = CUSTOM_OTHER.findIndex(z => z[0] === h); if (o !== -1) CUSTOM_OTHER.splice(o, 1);
      delete REG[h];
      updatePrefs(setTab, p => {
        p.added = (p.added || []).filter(x => x !== h); p.hidden = p.hidden.filter(x => x !== h); p.order = p.order.filter(x => x !== h); if (p.rename) delete p.rename[h]; });
      return;
    }
    if (t.hasAttribute('data-cadd')) { addCustom(); return; }
    if (t.dataset.show) {
      const h = t.dataset.show, on = t.checked;
      updatePrefs(setTab, p => { p.hidden = p.hidden.filter(x => x !== h); if (!on) p.hidden.push(h); });
      return;
    }
    if (t.dataset.move) {
      const h = t.dataset.h, d = parseInt(t.dataset.move, 10);
      updatePrefs(setTab, p => {
        const order = arranged(setTab).map(x => x.item[0]);
        p.order.forEach(x => { if (order.indexOf(x) === -1) order.push(x); });  // keep links hidden from this user
        const k = order.indexOf(h), j = k + d;
        if (k === -1 || j < 0 || j >= order.length) return;
        order.splice(k, 1); order.splice(j, 0, h);
        p.order = order;
      });
      return;
    }
    if (t.dataset.remove) {
      const h = t.dataset.remove;
      updatePrefs(setTab, p => {
        p.added = p.added.filter(x => x !== h);
        p.hidden = p.hidden.filter(x => x !== h);
        p.order = p.order.filter(x => x !== h);
      });
      return;
    }
    if (t.hasAttribute('data-addmany')) {
      const hs = Array.prototype.map.call(document.querySelectorAll('#lbsetBody [data-pick]:checked'), x => x.getAttribute('data-pick'));
      if (!hs.length) { alert('Tick at least one tool first.'); return; }
      updatePrefs(setTab, p => { hs.forEach(h => { if (p.added.indexOf(h) === -1) p.added.push(h); p.order = p.order.filter(x => x !== h).concat(h); }); });
      return;
    }
    if (t.hasAttribute('data-add')) {
      const sel = document.getElementById('lbsetAdd');
      const h = sel && sel.value;
      if (!h) return;
      updatePrefs(setTab, p => {
        if (p.added.indexOf(h) === -1) p.added.push(h);
        p.order = p.order.filter(x => x !== h).concat(h);
      });
      return;
    }
    if (t.hasAttribute('data-reset')) {
      if (!confirm('Reset ' + SECTION_TITLES[setTab] + ' to the default menu?')) return;
      const all = readPrefs(); delete all[setTab]; writePrefs(all);
      renderAll(); drawSettings();
    }
  }

  function closeSettings() {
    const b = document.getElementById('lbsetBack');
    if (b) b.remove();
    document.removeEventListener('keydown', escClose);
  }
  function escClose(e) { if (e.key === 'Escape') closeSettings(); }

  function openSettings() {
    settingsStyle();
    closeSettings();
    const back = document.createElement('div');
    back.className = 'lbset-back'; back.id = 'lbsetBack';
    back.setAttribute('data-lb-theme-skip', '');
    back.innerHTML = '<div class="lbset" role="dialog" aria-modal="true" aria-label="Settings">' +
      '<div class="lbset-head"><b>⚙️ Settings</b><button type="button" class="lbset-x" aria-label="Close">✕</button></div>' +
      '<div id="lbsetBody"></div></div>';
    document.body.appendChild(back);
    back.addEventListener('click', e => { if (e.target === back || e.target.closest('.lbset-x')) closeSettings(); });
    back.querySelector('.lbset').addEventListener('click', onSettingsClick);
    back.querySelector('.lbset').addEventListener('input', e => {
      if (e.target && (e.target.id === 'lbcName' || e.target.id === 'lbcLink')) {
        const hid = document.getElementById('lbcIcon'), btn = document.getElementById('lbcIconBtn');
        if (hid && !hid.value && btn) { const n = document.getElementById('lbcName'), l = document.getElementById('lbcLink'); btn.firstChild.nodeValue = guessIcon(n && n.value, l && l.value) + ' '; }
        return;
      }
      if (e.target.hasAttribute && e.target.hasAttribute('data-text')) { const lb = document.getElementById('lbsetTextVal'); if (lb) lb.textContent = (parseInt(e.target.value, 10) || 100) + '%'; return; }
      if (e.target.hasAttribute && e.target.hasAttribute('data-alertvol')) {
        const v = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
        try { localStorage.setItem('lbAlertVol', String(v)); } catch (x) {}
        const lb = document.getElementById('lbsetVolVal'); if (lb) lb.textContent = v ? v + '%' : 'Silent';
        return;
      }
      if (e.target.hasAttribute && e.target.hasAttribute('data-seasonvol')) {
        const v = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0)); window.lbSeason.setVol(v);
        const lb = document.getElementById('lbsetSeaVal'); if (lb) lb.textContent = v ? v + '%' : 'Silent';
        return;
      }
      if (e.target.hasAttribute && e.target.hasAttribute('data-alpha')) {
        const v = parseInt(e.target.value, 10) || 0;
        window.LBLook.set({ alpha: v });
        const lb = document.getElementById('lbsetAlphaVal'); if (lb) lb.textContent = v + '%';
      }
    });
    back.querySelector('.lbset').addEventListener('change', e => {
      if (e.target.hasAttribute && e.target.hasAttribute('data-alertvol')) { if (window.lbAlertTest) window.lbAlertTest(); return; }
      if (e.target.hasAttribute && e.target.hasAttribute('data-seasonvol')) { window.lbSeason.play('click'); return; }
      if (e.target.hasAttribute && e.target.hasAttribute('data-text')) { window.LBLook.set({ text: parseInt(e.target.value, 10) || 100 }); return; }
      if (e.target.hasAttribute && e.target.hasAttribute('data-wallfile')) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        lookErr = '';
        window.LBLook.addWall(f).then(i => { window.LBLook.set({ wall: 'u' + i }); drawSettings(); })
          .catch(err => { lookErr = (err && err.message) || 'Could not add that picture.'; drawSettings(); });
      }
    });
    back.querySelector('.lbset').addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.id === 'lbsetRen' && renaming) { e.preventDefault(); saveRename(renaming); }
      else if (/^lbc(Icon|Name|Link)$/.test(e.target.id)) { e.preventDefault(); addCustom(); }
    });
    document.addEventListener('keydown', escClose);
    drawSettings();
  }
  window.lbOpenSettings = openSettings;

  function renderAll() { document.querySelectorAll('[data-lb-menu]').forEach(render); }
  window.lbRenderMenu = renderAll;
  renderAll();
  // The menu is drawn before login finishes (e.g. logging in on the home
  // page), so redraw whenever the signed-in user changes — otherwise
  // admin-only links would stay hidden until a full reload.
  window.addEventListener('lb:user-changed', renderAll);
  window.addEventListener('lb:theme-changed', drawSettings);
  window.addEventListener('lb:look-changed', renderAll);
  window.addEventListener('storage', e => { if (e.key === 'lalabellaUser' || e.key === PREFS_KEY) renderAll(); });

  // Joyboy floating chat bubble — loaded here, once, instead of a
  // <script> tag pasted into every page, so turning it on/off (or
  // changing which pages carry it) everywhere is a one-file change.
  // Every page that loads nav.js already loaded shared/config.js first
  // (LB_CONFIG, which joyboy-bubble.js needs, is always script-tag #1),
  // so this is safe to inject unconditionally here.
  if (!document.getElementById('joyboy-bubble-btn') && !document.querySelector('script[src="joyboy-bubble.js"]')) {
    const jb = document.createElement('script');
    jb.src = 'joyboy-bubble.js';
    document.body.appendChild(jb);
  }

  // Staff chat floating bubble — same one-file-change reasoning as
  // Joyboy above. Skipped on chatbox.html itself: that page already
  // IS the full chat, a floating copy of it there would be redundant.
  if (!/chatbox\.html$/i.test(location.pathname) &&
      !document.getElementById('lbcb-btn') && !document.querySelector('script[src="shared/chat-bubble.js"]')) {
    const cb = document.createElement('script');
    cb.src = 'shared/chat-bubble.js';
    document.body.appendChild(cb);
  }

  // Site-wide reminder alarm (floating, keeps ringing until Done/Later). See shared/reminder-alarm.js.
  if (!window.LBReminderAlarm && !document.querySelector('script[src="shared/reminder-alarm.js"]')) {
    const ra = document.createElement('script');
    ra.src = 'shared/reminder-alarm.js';
    document.body.appendChild(ra);
  }

  // Browser-tab icon (favicon) = the Lalabella logo, on every page that has no icon of its own.
  if (!document.querySelector('link[rel~="icon"]')) {
    const fi = document.createElement('link');
    fi.rel = 'icon'; fi.type = 'image/png'; fi.href = '/icons/icon-192.png';
    document.head.appendChild(fi);
  }

  // Push notifications (new messages / orders even when the app is closed). See shared/push.js.
  if (!window.LBPush && !document.querySelector('script[src="shared/push.js"]')) {
    const pu = document.createElement('script');
    pu.src = 'shared/push.js';
    document.body.appendChild(pu);
  }

  // Android home-screen widget link (drawer item). See shared/widget-link.js.
  if (!window.LBWidget && !document.querySelector('script[src="shared/widget-link.js"]')) {
    const wg = document.createElement('script');
    wg.src = 'shared/widget-link.js';
    document.body.appendChild(wg);
  }

  // Android app version + "new version ready" notice (menu footer). See shared/app-update.js.
  if (!window.LBAppUpdate && !document.querySelector('script[src="shared/app-update.js"]')) {
    const au = document.createElement('script');
    au.src = 'shared/app-update.js';
    document.body.appendChild(au);
  }

  // Android app: Staff Chat / Messages opens the Messenger app (or its download page). See shared/messenger-link.js.
  if (!window.LBMessengerLink && !document.querySelector('script[src^="shared/messenger-link.js"]')) {
    const ml = document.createElement('script');
    ml.src = 'shared/messenger-link.js?v=2';
    document.body.appendChild(ml);
  }

  // Installable app (PWA): service worker + install button. See shared/pwa.js.
  if (!window.LBPwa && !document.querySelector('script[src="shared/pwa.js"]')) {
    const pw = document.createElement('script');
    pw.src = 'shared/pwa.js';
    document.body.appendChild(pw);
  }

  // Side dock: one slim glass handle on the screen edge that slides out the chat, Nova, the orders bell and your own
  // shortcuts (replaces the separate floating buttons). "⟲" in its tray switches back. See shared/side-dock.js.
  try { if (/[?&]dock=on\b/.test(location.search)) localStorage.removeItem('lbDockOff'); } catch (e) {}
  // 'lb-dock' is always on: the old floating buttons are retired for good. 'lb-dock-off' = the user switched the dock itself off in Settings (nothing floats).
  document.documentElement.classList.add('lb-dock');
  try { if (localStorage.getItem('lbDockOff') === '1') document.documentElement.classList.add('lb-dock-off'); } catch (e) {}
  if (!window.LBSideDock && !document.querySelector('script[src^="shared/side-dock.js"]')) {
    const sd = document.createElement('script');
    sd.src = 'shared/side-dock.js?v=3';
    document.body.appendChild(sd);
  }

  // Drag-to-move for the floating chat bubble and Nova mic. See shared/drag-float.js.
  if (!window.LBDragFloat && !document.querySelector('script[src="shared/drag-float.js"]')) {
    const df = document.createElement('script');
    df.src = 'shared/drag-float.js';
    document.body.appendChild(df);
  }

  // Floating unassigned-orders bell (draggable). On pages that have their own #lalaBellBtn it only adds the new-order pop-up. See shared/order-bell.js.
  if (!window.LBOrderBell && !document.querySelector('script[src^="shared/order-bell.js"]')) {
    const ob = document.createElement('script');
    ob.src = 'shared/order-bell.js?v=3';
    document.body.appendChild(ob);
  }

  // Chocolate pictures (thumbnail in pick lists, tap for big picture) on chocolate pages. See shared/choc-photos.js.
  if (moduleOf(page) === 'chocolate' && !window.LBChocPhotos && !document.querySelector('script[src="shared/choc-photos.js"]')) {
    const cp = document.createElement('script');
    cp.src = 'shared/choc-photos.js?v=3';
    document.body.appendChild(cp);
  }

  // Flower / Item pictures (thumbnail in pick lists, tap for big picture). See shared/flower-photos.js, shared/item-photos.js.
  [['flower', 'LBFlowerPhotos', 'shared/flower-photos.js'], ['item', 'LBItemPhotos', 'shared/item-photos.js']].forEach(function (m) {
    if (moduleOf(page) === m[0] && !window[m[1]] && !document.querySelector('script[src="' + m[2] + '"]')) {
      const s = document.createElement('script'); s.src = m[2] + '?v=3'; document.body.appendChild(s);
    }
  });

  // System "brain" (reminders + smart alerts) — loaded here once, same
  // one-file-change reasoning as the bubbles above. See shared/brain.js.
  if (!window.LBBrain && !document.querySelector('script[src="shared/brain.js"]')) {
    const br = document.createElement('script');
    br.src = 'shared/brain.js';
    document.body.appendChild(br);
  }

  // Little living animation behind your name in the menu (fish / snow /
  // fire / petals). Self-contained — see shared/profile-fx.js.
  if (!window.LBProfileFx && !document.querySelector('script[src="shared/profile-fx.js"]')) {
    const fx = document.createElement('script');
    fx.src = 'shared/profile-fx.js';
    document.body.appendChild(fx);
  }

  // Unread-chat dot on the hamburger profile header — chat-bubble.js
  // dispatches this event whenever the unread total changes (and so
  // will chatbox.html's own page script, once it's wired the same
  // way), so this is the only place that needs to know how to draw
  // the dot.
  window.addEventListener('lb:chat-unread', e => {
    document.querySelectorAll('.lb-menu-profile').forEach(p => {
      p.classList.toggle('lb-menu-has-unread', !!(e.detail && e.detail.total > 0));
    });
  });
})();

// Nov 2026: stop the browser's "Saved info" list from popping over our search boxes (it covered the stock count list).
// Every text / search / number box gets autocomplete="off", except login forms (username + password keep autofill).
(function () {
  function mark(root) {
    try {
      (root.querySelectorAll ? root.querySelectorAll('input:not([autocomplete])') : []).forEach(function (el) {
        var t = String(el.type || 'text').toLowerCase();
        if (['text', 'search', 'number', 'tel', ''].indexOf(t) === -1) return;
        if (/user|login|email|pass/i.test((el.name || '') + ' ' + (el.id || ''))) return;
        var f = el.form; if (f && f.querySelector('input[type=password]')) return;
        el.setAttribute('autocomplete', 'off');
      });
    } catch (e) {}
  }
  function go() { mark(document); try { new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes && m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.tagName === 'INPUT') mark(n.parentNode || document); else mark(n); } }); }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
