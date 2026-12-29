/* LALABELLA — Inventory count list as PDF or Excel, with picture and code (Dec 29 2026, Bench:
 * "gawan mo ng list inventory PDF at Excel kasama picture at code para ma-print, mag-iinventory ako … dun sa mismong page").
 * LBInvExport.pdf({ title, branch, rows:[{ name, code, group, unit, system, photo }] })
 * LBInvExport.xlsx({ … same … })
 * PDF: jsPDF + autoTable (A4, tick box, picture, item, code, unit, system, blank Counted, notes, grouped by category).
 * Excel: ExcelJS (pictures inside the cells, Counted column, Difference = Counted − System by formula).
 * Libraries load from cdnjs the first time. Pictures that cannot be read (other sites) are left out ("no pic"). */
(function () {
  if (window.LBInvExport) return;
  var LIBS = {
    jspdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    auto: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js',
    exceljs: 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'
  };
  function load(url) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('Could not load ' + url)); }; document.head.appendChild(s); }); }
  function today() { return new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10); }
  function nice(d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function num(q) { var n = Number(q); return isFinite(n) ? Math.round(n * 1000) / 1000 : (q || 0); }
  function fname(o, ext) { return ('Lalabella-' + (o.title || 'Inventory') + '-' + (o.branch || '') + '-' + today()).replace(/[^A-Za-z0-9_-]+/g, '-') + ext; }
  function sorted(o) {
    var rows = (o.rows || []).map(function (r) { return Object.assign({}, r, { group: String(r.group || 'Other').trim() || 'Other' }); });
    rows.sort(function (a, b) { return a.group.localeCompare(b.group) || String(a.name || '').localeCompare(String(b.name || '')); });
    return rows;
  }
  // a small JPEG of each picture (same-site and Supabase pictures can be read; others are skipped)
  var cache = {};
  function thumb(url) {
    if (!url) return Promise.resolve(null);
    if (cache[url]) return cache[url];
    cache[url] = new Promise(function (ok) {
      var im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer';
      var t = setTimeout(function () { ok(null); }, 9000);
      im.onload = function () {
        clearTimeout(t);
        try {
          var s = 120 / Math.max(im.naturalWidth || 1, im.naturalHeight || 1), w = Math.max(1, Math.round(im.naturalWidth * Math.min(1, s))), h = Math.max(1, Math.round(im.naturalHeight * Math.min(1, s)));
          var c = document.createElement('canvas'); c.width = 120; c.height = 120; var x = c.getContext('2d');
          x.fillStyle = '#fff'; x.fillRect(0, 0, 120, 120); x.drawImage(im, (120 - w) / 2, (120 - h) / 2, w, h);
          ok(c.toDataURL('image/jpeg', 0.8));
        } catch (e) { ok(null); }
      };
      im.onerror = function () { clearTimeout(t); ok(null); };
      im.src = url;
    });
    return cache[url];
  }
  function thumbs(rows, msg) {
    var done = 0, list = rows.slice(), out = new Array(rows.length), i = 0;
    function next() {
      if (i >= list.length) return Promise.resolve();
      var k = i++;
      return thumb(list[k].photo).then(function (d) { out[k] = d; done++; if (msg) msg('Pictures ' + done + ' / ' + list.length + '…'); return next(); });
    }
    return Promise.all([next(), next(), next(), next(), next(), next()]).then(function () { return out; });
  }
  function busy(text) {
    var b = document.getElementById('lbInvBusy');
    if (!b) { b = document.createElement('div'); b.id = 'lbInvBusy'; b.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;background:#3a2835;color:#fff;border-radius:999px;padding:10px 18px;font:700 13px system-ui;box-shadow:0 8px 24px rgba(0,0,0,.25)'; document.body.appendChild(b); }
    if (text == null) { b.remove(); return; } b.textContent = '⏳ ' + text;
  }

  function pdf(o) {
    var rows = sorted(o); if (!rows.length) { alert('No items to put in the list.'); return; }
    busy('Getting the PDF tool…');
    return (window.jspdf ? Promise.resolve() : load(LIBS.jspdf)).then(function () { return window.jspdf.jsPDF.API.autoTable ? null : load(LIBS.auto); })
      .then(function () { return thumbs(rows, busy); })
      .then(function (pics) {
        busy('Making the PDF…');
        var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), d = today();
        doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('Lalabella - ' + (o.title || 'Inventory') + ' count', 10, 14);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
        var groups = {}; rows.forEach(function (r) { groups[r.group] = (groups[r.group] || 0) + 1; });
        doc.text('Branch: ' + (o.branch || '-') + '   ·   ' + rows.length + ' items in ' + Object.keys(groups).length + ' categories   ·   printed ' + nice(d), 10, 20);
        doc.text('Count date: ______________      Counted by: ______________________      Checked by: ______________________', 10, 27);
        var body = [], meta = [], n = 0, last = null;
        rows.forEach(function (r, i) {
          if (r.group !== last) { last = r.group; body.push([{ content: r.group.toUpperCase() + '  (' + groups[r.group] + ')', colSpan: 9, styles: { fillColor: [251, 227, 234], textColor: [142, 63, 98], fontStyle: 'bold' } }]); meta.push(null); }
          n++; body.push(['', String(n), pics[i] ? '' : 'no pic', String(r.name || ''), String(r.code || ''), String(r.unit || ''), String(num(r.system)), '', '']); meta.push(pics[i] || '');
        });
        doc.autoTable({
          startY: 31, head: [['', '#', 'Picture', 'Item', 'Code', 'Unit', 'System', 'Counted', 'Notes']], body: body, theme: 'grid',
          margin: { left: 10, right: 10, bottom: 14 },
          styles: { fontSize: 8.4, cellPadding: 1.5, valign: 'middle', lineColor: [140, 140, 140], lineWidth: 0.2, textColor: [20, 20, 20] },
          headStyles: { fillColor: [58, 40, 53], textColor: 255, fontStyle: 'bold' },
          columnStyles: { 0: { cellWidth: 7 }, 1: { cellWidth: 8, halign: 'center' }, 2: { cellWidth: 15, minCellHeight: 14, halign: 'center', textColor: [180, 180, 180], fontSize: 6.5 }, 3: { cellWidth: 62, fontStyle: 'bold' },
            4: { cellWidth: 26, fontSize: 7.6 }, 5: { cellWidth: 13, halign: 'center' }, 6: { cellWidth: 15, halign: 'center' }, 7: { cellWidth: 18, fillColor: [255, 249, 230] }, 8: { cellWidth: 26 } },
          didDrawCell: function (c) {
            if (c.section !== 'body') return; var m = meta[c.row.index]; if (m === null) return;
            if (c.column.index === 0) { doc.setDrawColor(0); doc.setLineWidth(0.35); doc.rect(c.cell.x + 1.6, c.cell.y + c.cell.height / 2 - 1.9, 3.8, 3.8); }
            if (c.column.index === 2 && m) { try { doc.addImage(m, 'JPEG', c.cell.x + 1.5, c.cell.y + (c.cell.height - 12) / 2, 12, 12); } catch (e) {} }
          },
          didDrawPage: function () { var p = doc.internal.getNumberOfPages(); doc.setFontSize(7.5); doc.setTextColor(120); doc.text('Lalabella · ' + (o.title || '') + ' · ' + (o.branch || '') + ' · ' + nice(d), 10, 290); doc.text('Page ' + p, 200, 290, { align: 'right' }); doc.setTextColor(20); }
        });
        var y = doc.lastAutoTable.finalY + 12; if (y > 280) { doc.addPage(); y = 20; }
        doc.setFontSize(9); doc.text('Counted by (sign): ____________________     Checked by (sign): ____________________     Date: ____________', 10, y);
        doc.save(fname(o, '.pdf')); busy(null);
      }).catch(function (e) { busy(null); alert('Could not make the PDF: ' + (e && e.message ? e.message : e)); });
  }

  function xlsx(o) {
    var rows = sorted(o); if (!rows.length) { alert('No items to put in the list.'); return; }
    busy('Getting the Excel tool…');
    return (window.ExcelJS ? Promise.resolve() : load(LIBS.exceljs))
      .then(function () { return thumbs(rows, busy); })
      .then(function (pics) {
        busy('Making the Excel file…');
        var wb = new window.ExcelJS.Workbook(), ws = wb.addWorksheet('Inventory ' + (o.branch || ''), { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } } });
        ws.columns = [{ width: 4 }, { width: 5 }, { width: 10 }, { width: 36 }, { width: 15 }, { width: 18 }, { width: 8 }, { width: 9 }, { width: 10 }, { width: 11 }, { width: 22 }];
        ws.addRow(['Lalabella — ' + (o.title || 'Inventory') + ' count · ' + (o.branch || '')]).font = { bold: true, size: 15, color: { argb: 'FFA34F72' } };
        ws.addRow([rows.length + ' items · printed ' + nice(today()) + ' · type the count in "Counted"; Difference fills itself.']).font = { italic: true, color: { argb: 'FF666666' } };
        ws.addRow(['Count date: ____________      Counted by: ________________      Checked by: ________________']);
        ws.addRow([]);
        var h = ws.addRow(['✓', '#', 'Picture', 'Item', 'Code', 'Category', 'Unit', 'System', 'Counted', 'Difference', 'Notes']);
        h.eachCell(function (c) { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3A2835' } }; c.alignment = { horizontal: 'center', vertical: 'middle' }; });
        ws.views = [{ state: 'frozen', ySplit: 5, xSplit: 3 }]; ws.pageSetup.printTitlesRow = '5:5';
        var border = { top: { style: 'thin', color: { argb: 'FF999999' } }, left: { style: 'thin', color: { argb: 'FF999999' } }, bottom: { style: 'thin', color: { argb: 'FF999999' } }, right: { style: 'thin', color: { argb: 'FF999999' } } };
        var n = 0, last = null, groups = {}; rows.forEach(function (r) { groups[r.group] = (groups[r.group] || 0) + 1; });
        rows.forEach(function (r, i) {
          if (r.group !== last) {
            last = r.group; var g = ws.addRow([r.group.toUpperCase() + '  (' + groups[r.group] + ')']); ws.mergeCells(g.number, 1, g.number, 11);
            g.getCell(1).font = { bold: true, color: { argb: 'FF8E3F62' } }; g.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBE3EA' } };
          }
          n++;
          var row = ws.addRow(['☐', n, '', r.name || '', r.code || '', r.group, r.unit || '', num(r.system), null, null, '']), rn = row.number;
          row.getCell(10).value = { formula: 'IF(I' + rn + '="","",I' + rn + '-H' + rn + ')' };
          row.height = 46;
          row.eachCell({ includeEmpty: true }, function (c, col) { c.border = border; c.alignment = { vertical: 'middle', horizontal: [1, 2, 7, 8, 9, 10].indexOf(col) !== -1 ? 'center' : undefined, wrapText: col === 4 || col === 11 }; });
          row.getCell(1).font = { size: 14 }; row.getCell(9).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF9E6' } };
          if (pics[i]) { var id = wb.addImage({ base64: pics[i], extension: 'jpeg' }); ws.addImage(id, { tl: { col: 2.08, row: rn - 1 + 0.06 }, ext: { width: 56, height: 56 }, editAs: 'oneCell' }); }
        });
        return wb.xlsx.writeBuffer();
      })
      .then(function (buf) {
        if (!buf) return;
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        a.download = fname(o, '.xlsx'); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); busy(null);
      }).catch(function (e) { busy(null); alert('Could not make the Excel file: ' + (e && e.message ? e.message : e)); });
  }
  window.LBInvExport = { pdf: pdf, xlsx: xlsx };
})();
