/* LALABELLA — Photo find (Dec 29 2026, Bench: "picturan ko tapos auto nya hahanapin kapareha para madali mag inventory … pang phone lang habang wala pa sila barcode").
 * LBPhotoMatch.open({ items:[{ name, code, group, unit, system, photo }], onPick(item) })
 * Take a picture → the closest 5 items by look (MobileNet v2 running on the phone itself, no paid AI, no key) → tap the right one.
 * The "fingerprint" of each item picture is made once and kept on the phone (IndexedDB), so the next finds are fast.
 * Items with no picture cannot be found this way. */
(function () {
  if (window.LBPhotoMatch) return;
  var TF = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  var MN = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js';
  var VER = 'mnv2a1-1';
  var model = null, mem = {};

  function load(url) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('Could not load the picture tool. Check the internet.')); }; document.head.appendChild(s); }); }
  function getModel(msg) {
    if (model) return Promise.resolve(model);
    msg('Getting the picture tool (first time only)…');
    return (window.tf ? Promise.resolve() : load(TF)).then(function () { return window.mobilenet ? null : load(MN); })
      .then(function () { return window.mobilenet.load({ version: 2, alpha: 1.0 }); }).then(function (m) { model = m; return m; });
  }
  // --- small IndexedDB store: photo url -> fingerprint
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok) {
      try { var r = indexedDB.open('lbPhotoMatch', 1); r.onupgradeneeded = function () { r.result.createObjectStore('fp'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); }
    });
    return dbp;
  }
  function getFp(url) {
    if (mem[url]) return Promise.resolve(mem[url]);
    return db().then(function (d) {
      if (!d) return null;
      return new Promise(function (ok) { try { var q = d.transaction('fp').objectStore('fp').get(VER + '|' + url); q.onsuccess = function () { var v = q.result; if (v) mem[url] = new Float32Array(v); ok(v ? mem[url] : null); }; q.onerror = function () { ok(null); }; } catch (e) { ok(null); } });
    });
  }
  function putFp(url, v) {
    mem[url] = v;
    return db().then(function (d) { if (!d) return; try { d.transaction('fp', 'readwrite').objectStore('fp').put(Array.from(v), VER + '|' + url); } catch (e) {} });
  }
  // --- picture → fingerprint
  function canvasOf(img, crop) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, s = Math.min(w, h) * (crop || 1);
    var c = document.createElement('canvas'); c.width = c.height = 224; var x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 224, 224);
    if (crop) x.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 224, 224);
    else { var k = 224 / Math.max(w, h); x.drawImage(img, (224 - w * k) / 2, (224 - h * k) / 2, w * k, h * k); }
    return c;
  }
  function fp(m, cnv) {
    var t = m.infer(cnv, true), a = t.dataSync(); t.dispose();
    var v = new Float32Array(a), n = 0; for (var i = 0; i < v.length; i++) n += v[i] * v[i]; n = Math.sqrt(n) || 1;
    for (i = 0; i < v.length; i++) v[i] /= n; return v;
  }
  function imgOf(src) {
    return new Promise(function (ok) {
      var im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer';
      var t = setTimeout(function () { ok(null); }, 12000);
      im.onload = function () { clearTimeout(t); ok(im); }; im.onerror = function () { clearTimeout(t); ok(null); }; im.src = src;
    });
  }
  function dot(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }

  // make sure every item picture has a fingerprint (only the missing ones are made)
  function index(m, items, msg) {
    var list = items.filter(function (it) { return it.photo; }), i = 0, done = 0, made = 0;
    function one() {
      if (i >= list.length) return Promise.resolve();
      var it = list[i++];
      return getFp(it.photo).then(function (v) {
        if (v) return;
        return imgOf(it.photo).then(function (im) { if (!im) return; try { var f = fp(m, canvasOf(im)); made++; return putFp(it.photo, f); } catch (e) {} });
      }).then(function () { done++; if (made && (done % 5 === 0 || done === list.length)) msg('Learning the item pictures ' + done + ' / ' + list.length + ' (first time only)…'); return one(); });
    }
    return Promise.all([one(), one(), one(), one()]);
  }

  // --- the screen
  var css = '#lbpm{position:fixed;inset:0;z-index:2147482000;background:rgba(30,18,26,.55);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif}' +
    '#lbpm .bx{background:#fff;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px 16px 22px;box-shadow:0 -10px 30px rgba(0,0,0,.2)}' +
    '#lbpm h3{margin:0 0 4px;font-size:17px;color:#3a2835}#lbpm .sub{font-size:12.5px;color:#7a6872;margin-bottom:12px}' +
    '#lbpm .x{float:right;border:0;background:#f6e0da;color:#9e2f4a;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer}' +
    '#lbpm .shot{width:100%;max-height:220px;object-fit:contain;border-radius:14px;background:#faf3f1;margin-bottom:10px;display:none}' +
    '#lbpm .take{display:block;width:100%;padding:15px;border:0;border-radius:14px;background:#a34f72;color:#fff;font:700 16px system-ui;cursor:pointer;margin-bottom:8px}' +
    '#lbpm .msg{font-size:13px;color:#7a6872;text-align:center;padding:8px 0}' +
    '#lbpm .hit{display:flex;gap:10px;align-items:center;padding:9px;border:1.5px solid #f0dde3;border-radius:14px;margin-bottom:8px;cursor:pointer;background:#fff}' +
    '#lbpm .hit:first-child{border-color:#d9a441;background:#fffaf0}#lbpm .hit:active{transform:scale(.98)}' +
    '#lbpm .hit img{width:64px;height:64px;object-fit:cover;border-radius:10px;flex:0 0 64px;background:#f6e0da}' +
    '#lbpm .hit b{display:block;font-size:14px;color:#3a2835;line-height:1.25}#lbpm .hit small{display:block;font-size:11.5px;color:#7a6872;margin-top:2px}' +
    '#lbpm .pc{margin-left:auto;font:700 13px monospace;color:#3d7a4f;white-space:nowrap}#lbpm .pc.lo{color:#b0852a}#lbpm .pc.vlo{color:#aaa}' +
    '#lbpm .none{display:block;width:100%;padding:11px;border:1.5px dashed #d8c3cb;border-radius:12px;background:#fff;color:#7a6872;font:600 13px system-ui;cursor:pointer}';

  function open(o) {
    var items = (o && o.items) || [], withPic = items.filter(function (it) { return it.photo; }).length;
    if (!document.getElementById('lbpmCss')) { var st = document.createElement('style'); st.id = 'lbpmCss'; st.textContent = css; document.head.appendChild(st); }
    var old = document.getElementById('lbpm'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'lbpm';
    w.innerHTML = '<div class="bx"><button class="x" type="button" aria-label="Close">✕</button><h3>🔎 Photo find</h3>' +
      '<div class="sub">Take a picture of one item. The system shows the items that look the same — tap the right one. (' + withPic + ' of ' + items.length + ' items have a picture.)</div>' +
      '<img class="shot" alt=""><button class="take" type="button">📷 Take picture</button>' +
      '<input type="file" accept="image/*" capture="environment" style="display:none"><div class="msg"></div><div class="res"></div></div>';
    document.body.appendChild(w);
    var bx = w.querySelector('.bx'), file = w.querySelector('input'), msgEl = w.querySelector('.msg'), res = w.querySelector('.res'), shot = w.querySelector('.shot');
    function msg(t) { msgEl.textContent = t || ''; }
    function close() { w.remove(); }
    w.querySelector('.x').onclick = close; w.addEventListener('click', function (e) { if (e.target === w) close(); });
    w.querySelector('.take').onclick = function () { file.value = ''; file.click(); };
    // start getting the tool and learning pictures while the camera opens
    var ready = getModel(msg).then(function (m) { return index(m, items, msg).then(function () { msg(''); return m; }); });
    ready.catch(function (e) { msg('⚠ ' + (e && e.message ? e.message : e)); });
    file.onchange = function () {
      var f = file.files && file.files[0]; if (!f) return;
      var url = URL.createObjectURL(f); shot.src = url; shot.style.display = 'block'; res.innerHTML = ''; msg('Looking…');
      Promise.all([ready, imgOf(url)]).then(function (a) {
        var m = a[0], im = a[1]; if (!im) { msg('⚠ Could not read the picture. Try again.'); return; }
        var q = [fp(m, canvasOf(im)), fp(m, canvasOf(im, 0.7))];
        var scored = [];
        return Promise.all(items.filter(function (it) { return it.photo; }).map(function (it) {
          return getFp(it.photo).then(function (v) { if (v) scored.push({ it: it, s: Math.max(dot(q[0], v), dot(q[1], v)) }); });
        })).then(function () {
          scored.sort(function (x, y) { return y.s - x.s; });
          var top = scored.slice(0, 5);
          if (!top.length) { msg('No item pictures to compare yet.'); return; }
          msg(top[0].s < 0.55 ? 'Not sure — check carefully, or search by name.' : 'Tap the right item:');
          res.innerHTML = top.map(function (h, i) {
            var p = Math.round(Math.max(0, h.s) * 100), cls = p >= 70 ? '' : p >= 55 ? ' lo' : ' vlo';
            return '<div class="hit" data-i="' + i + '"><img src="' + esc(h.it.photo) + '" alt="" referrerpolicy="no-referrer"><div><b>' + esc(h.it.name) + '</b><small>' + esc(h.it.code || '') + ' · ' + esc(h.it.group || '') +
              ' · system ' + esc(h.it.system == null ? 0 : h.it.system) + ' ' + esc(h.it.unit || '') + '</small></div><span class="pc' + cls + '">' + p + '%</span></div>';
          }).join('') + '<button class="none" type="button">None of these — take another picture</button>';
          res.querySelectorAll('.hit').forEach(function (el) { el.onclick = function () { var it = top[+el.dataset.i].it; close(); o.onPick && o.onPick(it); }; });
          res.querySelector('.none').onclick = function () { file.value = ''; file.click(); };
        });
      }).catch(function (e) { msg('⚠ ' + (e && e.message ? e.message : e)); });
    };
    return w;
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  window.LBPhotoMatch = { open: open };
})();
