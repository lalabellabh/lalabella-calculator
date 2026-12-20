/* LALABELLA — "Counted by" as a dropdown with a checkbox per person (Dec 20 2026, Bench).
 * Turns a text input into: a button that opens the staff list with a checkbox each, an "Other name" box and Done / ✕.
 * The original input stays (hidden) and always holds the picked names joined as "Name1 & Name2", so the page's own
 * save / print code keeps reading input.value as before.
 *
 * LBMultiName.attach('fCountedBy', { placeholder:'Pick who counted…' })   // once
 * LBMultiName.names('fCountedBy', ['Bench','Tony'])                        // the staff list (any time)
 * LBMultiName.set('fCountedBy', '')                                        // clear / set from a saved value
 */
(function () {
  if (window.LBMultiName) return;
  var S = {};
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css() {
    if (document.getElementById('lbmnCss')) return;
    var s = document.createElement('style'); s.id = 'lbmnCss';
    s.textContent = '.lbmn{position:relative}.lbmn-btn{width:100%;text-align:left;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px;font:inherit;font-size:14px;background:var(--glass-strong,#fff);color:var(--ink,#222);cursor:pointer;display:flex;justify-content:space-between;gap:8px;min-height:42px;align-items:center}' +
      '.lbmn-btn .ph{color:var(--ink-dim,#888)}.lbmn-p{display:none;position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:80;background:#fff;color:#222;border:1px solid #e5dde2;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.18);padding:8px;max-height:320px;overflow:auto}' +
      '.lbmn-h{display:flex;justify-content:space-between;align-items:center;padding:2px 4px 6px;border-bottom:1px solid #eee;margin-bottom:4px}.lbmn-h b{font-size:13px;color:#555}' +
      '.lbmn-x{border:0;background:#f3e1e6;color:#c5483a;width:30px;height:30px;border-radius:50%;font-size:16px;font-weight:800;cursor:pointer;line-height:1}' +
      '.lbmn label{display:flex;align-items:center;gap:9px;padding:7px 6px;border-radius:8px;cursor:pointer;font-size:14px!important;text-transform:none!important;letter-spacing:0!important;font-weight:600;color:#222;margin:0}.lbmn label:hover{background:#faf3f5}.lbmn label input{width:18px;height:18px;margin:0;flex:none}' +
      '.lbmn-o{display:flex;gap:6px;margin-top:6px;border-top:1px solid #eee;padding-top:8px}.lbmn-o input{flex:1;min-width:0;padding:8px 9px;border:1px solid #ddd;border-radius:8px;font-size:13px;color:#222;background:#fff}' +
      '.lbmn-o button{border:0;border-radius:8px;padding:8px 12px;font-weight:700;background:#2f7a4f;color:#fff;cursor:pointer}.lbmn-d{width:100%;margin-top:8px;border:0;border-radius:8px;padding:9px;font-weight:800;background:#e0457f;color:#fff;cursor:pointer}';
    document.head.appendChild(s);
  }
  function paint(id) {
    var st = S[id]; if (!st) return;
    st.list.innerHTML = st.names.map(function (n, i) { return '<label><input type="checkbox" data-i="' + i + '"' + (st.picked.indexOf(n) !== -1 ? ' checked' : '') + '> ' + esc(n) + '</label>'; }).join('') ||
      '<div style="padding:6px;color:#888;font-size:13px">No staff list — type a name below.</div>';
    var v = st.picked.join(' & ');
    st.txt.textContent = v || st.ph; st.txt.className = v ? '' : 'ph';
    st.input.value = v;
    try { st.input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
  }
  function addNames(id, list) {
    var st = S[id]; if (!st) return;
    (list || []).forEach(function (n) { n = String(n || '').trim(); if (n && !st.names.some(function (x) { return x.toLowerCase() === n.toLowerCase(); })) st.names.push(n); });
  }
  function attach(id, o) {
    o = o || {}; var input = document.getElementById(id); if (!input || S[id]) return;
    css();
    var box = document.createElement('div'); box.className = 'lbmn';
    box.innerHTML = '<button type="button" class="lbmn-btn"><span class="ph"></span><span>▾</span></button>' +
      '<div class="lbmn-p"><div class="lbmn-h"><b>' + esc(o.title || 'Who counted?') + '</b><button type="button" class="lbmn-x" title="Cancel">✕</button></div><div class="lbmn-l"></div>' +
      '<div class="lbmn-o"><input type="text" placeholder="Other name…"><button type="button">Add</button></div><button type="button" class="lbmn-d">Done</button></div>';
    input.type = 'hidden'; input.removeAttribute('list');
    input.parentNode.insertBefore(box, input.nextSibling);
    var st = S[id] = { input: input, names: [], picked: [], before: null, ph: o.placeholder || 'Pick who counted…', txt: box.querySelector('.lbmn-btn span'), list: box.querySelector('.lbmn-l'), panel: box.querySelector('.lbmn-p') };
    var other = box.querySelector('.lbmn-o input');
    // the list must sit above the next card (cards are glass layers with their own stacking), so lift our card while open
    var card = box.closest('.card, section, .panel') || box.parentNode;
    function show(on) {
      st.panel.style.display = on ? 'block' : 'none';
      if (card && card.style) { if (on) { st.z = card.style.zIndex; if (getComputedStyle(card).position === 'static') card.style.position = 'relative'; card.style.zIndex = '60'; } else card.style.zIndex = st.z || ''; }
    }
    st.show = show;
    box.querySelector('.lbmn-btn').onclick = function () { var on = st.panel.style.display !== 'block'; if (on) st.before = st.picked.slice(); show(on); };
    box.querySelector('.lbmn-d').onclick = function () { show(false); };
    box.querySelector('.lbmn-x').onclick = function () { if (st.before) st.picked = st.before.slice(); other.value = ''; paint(id); show(false); };
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) show(false); });
    st.list.addEventListener('change', function (e) {
      var i = e.target.getAttribute('data-i'); if (i == null) return; var n = st.names[Number(i)];
      st.picked = st.picked.filter(function (x) { return x !== n; }); if (e.target.checked) st.picked.push(n); paint(id);
    });
    function addOther() { var n = other.value.trim(); if (!n) return; addNames(id, [n]); var hit = st.names.find(function (x) { return x.toLowerCase() === n.toLowerCase(); }); if (st.picked.indexOf(hit) === -1) st.picked.push(hit); other.value = ''; paint(id); }
    box.querySelector('.lbmn-o button').onclick = addOther;
    other.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addOther(); } });
    if (input.value) set(id, input.value); else paint(id);
  }
  function set(id, v) { var st = S[id]; if (!st) return; st.picked = String(v || '').split(' & ').map(function (x) { return x.trim(); }).filter(Boolean); addNames(id, st.picked); paint(id); }
  window.LBMultiName = { attach: attach, names: function (id, list) { addNames(id, list); paint(id); }, set: set, open: function (id) { var st = S[id]; if (st) { st.before = st.picked.slice(); st.show(true); } } };
})();
