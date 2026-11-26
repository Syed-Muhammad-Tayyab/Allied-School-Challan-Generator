/* ==========================================================================
   ChallanForge — School Fee Challan Generator
   Developed by Syed Muhammad Tayyab
   Built on FeeForge · https://github.com/Syed-Muhammad-Tayyab/FeeForge

   Everything runs in the browser. Data is saved to localStorage.
   Libraries (bundled in /lib): SheetJS (CSV/Excel), jsPDF + html2canvas (PDF).
   ========================================================================== */
(() => {
  'use strict';

  const STORE_KEY = 'challanforge:v1';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  const PAPERS = {
    a4: { w: 210, h: 297, name: 'A4' },
    a5: { w: 210, h: 148, name: 'A5' },
    legal: { w: 215.9, h: 355.6, name: 'Legal' }
  };
  const MIN_COPY_H = 66; // mm — smallest height one copy can be printed at
  const ALL_COPIES = ['Student Copy', 'Parents Copy', 'School Copy', 'Bank Copy']; // printed top → bottom
  const LAYOUTS = { single: { perPage: 1, maxCopies: 4 }, double: { perPage: 2, maxCopies: 2 } };

  /** Permanently fixed school identity — cannot be edited, removed or replaced
      (re-applied on every load, restore and reset, and used directly when printing). */
  const LOCKED = Object.freeze({
    schoolName: 'Allied School',
    campus: 'Rafiqabad Campus',
    address: 'Rafiqabad, Narang Mandi'
  });
  const LOGO_SRC = 'assets/allied-school-logo.png';
  let logoOK = false;

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */
  const today = new Date();
  const thisMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const nextM = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const nextMonth = `${nextM.getFullYear()}-${String(nextM.getMonth() + 1).padStart(2, '0')}`;

  const defaultSettings = () => ({
    ...LOCKED,
    contacts: '03424205442/03076160780',
    feeTitle: 'Monthly Fee',
    billMonth: nextMonth,
    dueDay: 5,
    lateFine: 20,
    startChallan: 21336,
    defaultClass: 'Nursery',
    layoutMode: 'double',
    copySel: ['Parents Copy', 'School Copy'],
    stampOn: 'first',
    stampLabel: 'Stamp',
    paper: 'a4',
    columns: [
      { key: 'fare', label: 'Fare', def: 0 },
      { key: 'fee', label: 'Fee', def: 3000 },
      { key: 'books', label: 'Books', def: 0 },
      { key: 'addfee', label: 'Add Fee', def: 0 },
      { key: 'reg', label: 'Registration', def: 0 },
      { key: 'arrears', label: 'Oct Fee', def: 0 }
    ],
    classFees: [
      { cls: 'Play Group', fee: '' }, { cls: 'Nursery', fee: 3000 }, { cls: 'Prep', fee: '' },
      { cls: 'One', fee: '' }, { cls: 'Two', fee: '' }, { cls: 'Three', fee: '' },
      { cls: 'Four', fee: '' }, { cls: 'Five', fee: '' }
    ]
  });

  let state = load();
  let S = state.settings;

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY));
      if (raw && raw.settings && Array.isArray(raw.students)) {
        raw.settings = Object.assign(defaultSettings(), raw.settings, LOCKED);
        return raw;
      }
    } catch (_) { /* ignore */ }
    return { settings: defaultSettings(), students: [] };
  }

  let saveTimer;
  function flushSave() {
    clearTimeout(saveTimer);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { /* ignore */ }
  }
  window.addEventListener('pagehide', flushSave);
  window.addEventListener('beforeunload', flushSave);
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
      catch (err) { toast('Could not save to browser storage: ' + err.message, true); }
    }, 250);
  }

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const isBlank = (v) => v === '' || v === null || v === undefined;

  function toNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    const s = String(v ?? '').replace(/rs\.?|pkr|\/-|,|\s/gi, '').replace(/\/=?$/, '');
    if (s === '' || s === '-') return NaN;
    return Number(s);
  }
  const fmtNum = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const ordinal = (d) => {
    const n = d % 100;
    if (n >= 11 && n <= 13) return 'th';
    return ({ 1: 'st', 2: 'nd', 3: 'rd' })[d % 10] || 'th';
  };

  /** Parse dd-mm-yyyy, dd/mm/yy, yyyy-mm-dd, Date objects. Returns {d,m,y} or null. */
  function parseDate(v) {
    if (v instanceof Date && !isNaN(v)) {
      const t = new Date(v.getTime() + 12 * 3600 * 1000); // guard against tz rounding
      return { d: t.getDate(), m: t.getMonth() + 1, y: t.getFullYear() };
    }
    const s = String(v ?? '').trim();
    let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return { y: +m[1], m: +m[2], d: +m[3] };
    m = s.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})$/);
    if (m) {
      let y = +m[3]; if (y < 100) y += 2000;
      return { d: +m[1], m: +m[2], y };
    }
    m = s.match(/^(\d{1,2})[-/ ]([a-z]{3,})[-/ ,]*(\d{2,4})$/i);
    if (m) {
      const mi = monthIndex(m[2]);
      if (mi >= 0) { let y = +m[3]; if (y < 100) y += 2000; return { d: +m[1], m: mi + 1, y }; }
    }
    return null;
  }
  function fmtDate(v) {
    const p = parseDate(v);
    if (!p || p.m < 1 || p.m > 12 || p.d < 1 || p.d > 31) return String(v ?? '').trim();
    return `${String(p.d).padStart(2, '0')}-${String(p.m).padStart(2, '0')}-${p.y}`;
  }
  function monthIndex(v) {
    const s = String(v ?? '').trim().toLowerCase();
    if (!s) return -1;
    if (/^\d{1,2}$/.test(s) && +s >= 1 && +s <= 12) return +s - 1;
    return MONTHS.findIndex((mn) => mn.toLowerCase().startsWith(s.slice(0, 3)) && s.length >= 3);
  }
  const fmtMonth = (v) => { const i = monthIndex(v); return i >= 0 ? MONTHS[i] : String(v ?? '').trim(); };

  function billParts() {
    const [y, m] = String(S.billMonth || thisMonth).split('-').map(Number);
    return { year: y || today.getFullYear(), monthName: MONTHS[(m || 1) - 1] };
  }
  const layoutCfg = () => LAYOUTS[S.layoutMode] || LAYOUTS.double;
  const copyList = () => {
    const sel = Array.isArray(S.copySel) ? S.copySel : [];
    const c = ALL_COPIES.filter((x) => sel.includes(x)).slice(0, layoutCfg().maxCopies);
    return c.length ? c : ['Parents Copy', 'School Copy'].slice(0, layoutCfg().maxCopies);
  };

  /* ------------------------------------------------------------------ */
  /* Fee resolution                                                      */
  /* ------------------------------------------------------------------ */
  function classFee(cls) {
    const k = norm(cls);
    const row = S.classFees.find((c) => norm(c.cls) === k);
    const n = row ? toNum(row.fee) : NaN;
    return isNaN(n) ? null : n;
  }
  function defaultFor(st, col) {
    if (col.key === 'fee') {
      const cf = classFee(st.cls || S.defaultClass);
      if (cf !== null) return cf;
    }
    const n = toNum(col.def);
    return isNaN(n) ? 0 : n;
  }
  function colValue(st, col) {
    const n = toNum(st.v ? st.v[col.key] : '');
    return isNaN(n) ? defaultFor(st, col) : n;
  }
  const totalOf = (st) => S.columns.reduce((sum, c) => sum + colValue(st, c), 0);
  const indexOf = (st) => state.students.indexOf(st);
  function challanOf(st) {
    if (!isBlank(st.challan)) return String(st.challan);
    const start = toNum(S.startChallan);
    return String((isNaN(start) ? 1 : start) + Math.max(0, indexOf(st)));
  }
  function annualMonthOf(st) {
    if (!isBlank(st.annualMonth)) return fmtMonth(st.annualMonth);
    const p = parseDate(st.adDate);
    return p && p.m >= 1 && p.m <= 12 ? MONTHS[p.m - 1] : '';
  }

  /* ------------------------------------------------------------------ */
  /* Challan HTML                                                        */
  /* ------------------------------------------------------------------ */
  const blankLine = (n) => '&nbsp;'.repeat(n);

  function copyHTML(st, label, copyIdx) {
    const { year, monthName } = billParts();
    const cols = S.columns;
    const vals = cols.map((c) => colValue(st, c));
    const total = vals.reduce((a, b) => a + b, 0);
    const showStamp = S.stampOn === 'all' || (S.stampOn === 'first' && copyIdx === 0);
        const name = st.name || '';
    const nameSize = name.length > 26 ? 13 : name.length > 21 ? 14.5 : name.length > 17 ? 15.5 : 17;
    const ad = fmtDate(st.adDate);
    const am = annualMonthOf(st);
    const dueDay = Math.min(31, Math.max(1, parseInt(S.dueDay, 10) || 5));
    const fine = toNum(S.lateFine);

    const ths = cols.map((c) => `<th>${esc(c.label)}</th>`).join('');
    const tds = vals.map((v, i) =>
      `<td class="${cols[i].key === 'fee' ? 'big' : ''}">${fmtNum(v)}</td>`).join('');

    return `
    <div class="copy">
      <div class="c-title">${logoOK ? `<img class="t-logo" src="${LOGO_SRC}" alt="">` : ''}<span class="t-wrap"><span class="t-name">${esc(LOCKED.schoolName)}</span><span class="t-campus">(${esc(LOCKED.campus)})</span></span></div>
      <div class="c-row"><span class="u">${esc(LOCKED.address)}</span><span class="u">${esc(S.feeTitle)} (${monthName} ${year})</span><span></span></div>
      <div class="c-row"><span class="u">Contacts # ${esc(S.contacts)}</span><span></span><span></span></div>
      <div class="c-row"><span class="u">AD: date: ${ad ? esc(ad) : blankLine(18)}</span><span></span><span class="u">Annual Fee Month: ${am ? esc(am) : blankLine(14)}</span></div>
      <div class="c-row c-name">
        <span><span class="lbl">Name: </span><span class="val-name" style="font-size:${nameSize}pt">${name ? esc(name) : blankLine(30)}</span></span>
        <span><span class="lbl">Class: </span><span class="val">${esc(st.cls || S.defaultClass)}</span></span>
        <span class="val">Challan#: ${esc(challanOf(st))}</span>
      </div>
      <div class="c-tablewrap">
        <table class="c-table${cols.length > 7 ? ' many' : ''}">
          ${colgroup(cols)}
          <thead><tr>${ths}<th>Total</th><th>Remarks</th></tr></thead>
          <tbody><tr>${tds}<td class="big">${fmtNum(total)}</td><td class="rem">${esc(st.remarks)}</td></tr>
          ${showStamp ? `<tr class="c-stamp">${'<td></td>'.repeat(cols.length + 1)}<td><span>${esc(S.stampLabel || 'Stamp')}</span></td></tr>` : ''}</tbody>
        </table>
      </div>
      <div class="c-row c-foot">
        <span>Due Date: <span class="due">${dueDay}<sup>${ordinal(dueDay)}</sup></span><span class="u">&nbsp;${monthName}&nbsp;</span></span>
        <span><span class="u">Late Fee Fine: Rs: ${isNaN(fine) ? 0 : fmtNum(fine)}/</span><span class="small">=Per Day</span></span>
        <span class="u copy-label">${esc(label)}</span>
      </div>
    </div>`;
  }

  /** Near-even column widths like the printed slip, with a little extra room for long headings. */
  function colgroup(cols) {
    const labels = [...cols.map((c) => c.label), 'Total', 'Remarks'];
    const w = labels.map((l, i) => 10 + Math.min(String(l).length, 14) * 0.6 + (i === labels.length - 1 ? 3 : 0));
    const sum = w.reduce((a, b) => a + b, 0);
    return `<colgroup>${w.map((x) => `<col style="width:${((x / sum) * 100).toFixed(2)}%">`).join('')}</colgroup>`;
  }

  const slipHTML = (st) => copyList().map((label, i) => copyHTML(st, label, i)).join('<div class="cut"></div>');

  /** Every page is A4 portrait split into 4 equal sections (one copy per section).
      Option 1: 1 student per page (up to 4 copies). Option 2: 2 students per page (2 copies each). */
  function layout() {
    const p = PAPERS.a4;
    const cfg = layoutCfg();
    const n = copyList().length;
    return { p, n, perPage: cfg.perPage, copyH: p.h / 4, tooSmall: false };
  }

  function applyPageCSS() {
    const { p, copyH } = layout();
    const root = document.documentElement.style;
    root.setProperty('--pw', p.w + 'mm');
    root.setProperty('--ph', p.h + 'mm');
    root.setProperty('--copyH', copyH.toFixed(2) + 'mm');
    $('#pageSizeStyle').textContent = `@page { size: ${p.w}mm ${p.h}mm; margin: 0; }`;
  }

  function printableStudents() {
    const onlySel = $('#onlySelected').checked;
    return state.students.filter((s) => (s.name || '').trim() && (!onlySel || s.sel !== false));
  }

  function pagesHTML(list) {
    const { perPage } = layout();
    let html = '';
    for (let i = 0; i < list.length; i += perPage) {
      const chunk = list.slice(i, i + perPage);
      html += `<div class="page">${chunk.map((st) => `<div class="slip">${slipHTML(st)}</div>`).join('<div class="cut"></div>')}</div>`;
    }
    return html;
  }

  function renderPages() {
    applyPageCSS();
    const list = printableStudents();
    const box = $('#pages');
    if (!list.length) {
      box.innerHTML = '<div class="empty"><p><b>Nothing to print yet.</b></p><p>Add or import students in the <b>Students</b> tab (and make sure they are selected).</p></div>';
    } else {
      box.innerHTML = pagesHTML(list);
    }
    renderStats(list);
  }

  function renderLive() {
    applyPageCSS();
    const st = state.students.find((s) => (s.name || '').trim()) ||
      { name: 'M. Hammad Naveed', cls: S.defaultClass, adDate: '09-02-2026', v: {}, remarks: '' };
    $('#livePreview').innerHTML = `<div class="page" style="height:auto">${slipHTML(st)}</div>`;
  }

  function renderStats(list) {
    const { perPage, p } = layout();
    const sum = list.reduce((a, s) => a + totalOf(s), 0);
    $('#stats').innerHTML = `
      <div class="stat"><b>${state.students.length}</b><span>Students</span></div>
      <div class="stat"><b>${list.length}</b><span>To print</span></div>
      <div class="stat"><b>Rs ${sum.toLocaleString('en-PK')}</b><span>Total billed</span></div>
      <div class="stat"><b>${Math.ceil(list.length / perPage)}</b><span>${p.name} pages · ${perPage}/page</span></div>
      <div class="stat"><b>${copyList().length}</b><span>${esc(copyList().join(' · '))}</span></div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Setup tab                                                           */
  /* ------------------------------------------------------------------ */
  function bindSettings() {
    $$('[data-s]').forEach((el) => {
      const k = el.dataset.s;
      if (k in LOCKED) { el.remove(); return; }
      el.value = S[k] ?? '';
      el.addEventListener('input', () => {
        S[k] = el.type === 'number' ? el.value : el.value;
        save(); scheduleRefresh();
      });
    });
  }

  function renderCopyControls() {
    const cfg = layoutCfg();
    if (!Array.isArray(S.copySel)) S.copySel = ['Parents Copy', 'School Copy'];
    // keep only what this layout allows (first ones in print order)
    S.copySel = ALL_COPIES.filter((c) => S.copySel.includes(c)).slice(0, cfg.maxCopies);
    if (!S.copySel.length) S.copySel = ['Parents Copy'];
    $$('input[name=layoutMode]').forEach((r) => { r.checked = r.value === (S.layoutMode in LAYOUTS ? S.layoutMode : 'double'); });
    const full = S.copySel.length >= cfg.maxCopies;
    $('#copyChecks').innerHTML = ALL_COPIES.map((c) => {
      const on = S.copySel.includes(c);
      return `<label class="${on ? 'on' : full ? 'off' : ''}"><input type="checkbox" data-copy="${esc(c)}" ${on ? 'checked' : ''}/>${esc(c)}</label>`;
    }).join('');
    $('#copyHint').textContent = `(${S.copySel.length} of ${cfg.maxCopies} selected · printed top to bottom)`;
  }

  function bindCopyControls() {
    $$('input[name=layoutMode]').forEach((r) => r.addEventListener('change', () => {
      const before = (S.copySel || []).length;
      S.layoutMode = r.value;
      renderCopyControls();
      if (S.copySel.length < before) toast(`Option 2 prints 2 copies per student — kept ${S.copySel.join(' & ')}.`);
      save(); scheduleRefresh();
    }));
    $('#copyChecks').addEventListener('change', (e) => {
      const c = e.target.dataset.copy;
      if (!c) return;
      const sel = new Set(S.copySel);
      if (e.target.checked) sel.add(c); else sel.delete(c);
      if (!sel.size) { e.target.checked = true; return toast('Select at least one copy.', true); }
      if (sel.size > layoutCfg().maxCopies) { e.target.checked = false; return toast('Option 2 allows only 2 copies. Switch to Option 1 for up to 4.', true); }
      S.copySel = [...sel];
      renderCopyControls();
      save(); scheduleRefresh();
    });
  }

  function renderColumns() {
    const tb = $('#columnsTable tbody');
    tb.innerHTML = S.columns.map((c, i) => `
      <tr data-i="${i}">
        <td><input data-c="label" value="${esc(c.label)}" /></td>
        <td><input data-c="def" type="number" value="${esc(c.def)}" /></td>
        <td>${c.key === 'fee' ? '<span class="drag" title="Main fee column">★</span>' : `<button class="icon-btn" data-del-col="${i}" title="Remove column">✕</button>`}</td>
      </tr>`).join('');
  }

  function renderClassFees() {
    const tb = $('#classFeeTable tbody');
    tb.innerHTML = S.classFees.map((c, i) => `
      <tr data-i="${i}">
        <td><input data-cf="cls" value="${esc(c.cls)}" /></td>
        <td><input data-cf="fee" type="number" value="${esc(c.fee)}" placeholder="default: ${esc((S.columns.find((x) => x.key === 'fee') || {}).def ?? 0)}" /></td>
        <td><button class="icon-btn" data-del-cf="${i}" title="Remove class">✕</button></td>
      </tr>`).join('');
    renderClassList();
  }

  function renderClassList() {
    const set = new Set(S.classFees.map((c) => c.cls).filter(Boolean));
    state.students.forEach((s) => s.cls && set.add(s.cls));
    $('#classList').innerHTML = [...set].map((c) => `<option value="${esc(c)}">`).join('');
    const sel = $('#classFilter');
    const cur = sel.value;
    sel.innerHTML = '<option value="">All classes</option>' +
      [...new Set(state.students.map((s) => s.cls || S.defaultClass))].sort()
        .map((c) => `<option ${c === cur ? 'selected' : ''}>${esc(c)}</option>`).join('');
  }

  function bindSetupTables() {
    $('#columnsTable').addEventListener('input', (e) => {
      const tr = e.target.closest('tr'); const f = e.target.dataset.c;
      if (!tr || !f) return;
      S.columns[+tr.dataset.i][f] = e.target.value;
      save(); scheduleRefresh(true);
    });
    $('#columnsTable').addEventListener('click', (e) => {
      const i = e.target.dataset.delCol;
      if (i === undefined) return;
      S.columns.splice(+i, 1);
      save(); renderColumns(); renderStudents(); scheduleRefresh();
    });
    $('#addColumnBtn').addEventListener('click', () => {
      if (S.columns.length >= 9) return toast('A challan fits at most 9 fee columns.', true);
      S.columns.push({ key: 'c' + uid(), label: 'New Column', def: 0 });
      save(); renderColumns(); renderStudents(); scheduleRefresh();
      $('#columnsTable tbody tr:last-child input').select();
    });

    $('#classFeeTable').addEventListener('input', (e) => {
      const tr = e.target.closest('tr'); const f = e.target.dataset.cf;
      if (!tr || !f) return;
      S.classFees[+tr.dataset.i][f] = e.target.value;
      save(); renderClassList(); scheduleRefresh(true);
    });
    $('#classFeeTable').addEventListener('click', (e) => {
      const i = e.target.dataset.delCf;
      if (i === undefined) return;
      S.classFees.splice(+i, 1);
      save(); renderClassFees(); scheduleRefresh(true);
    });
    $('#addClassBtn').addEventListener('click', () => {
      S.classFees.push({ cls: '', fee: '' });
      save(); renderClassFees();
      $('#classFeeTable tbody tr:last-child input').focus();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Students tab                                                        */
  /* ------------------------------------------------------------------ */
  function newStudent(data = {}) {
    return {
      id: uid(), sel: true, name: '', cls: '', challan: '', adDate: '', annualMonth: '', remarks: '', v: {},
      ...data
    };
  }

  function rowHTML(st, i) {
    const cells = S.columns.map((c) => {
      const raw = st.v && !isBlank(st.v[c.key]) ? st.v[c.key] : '';
      return `<td><input class="num" type="number" data-f="v:${esc(c.key)}" value="${esc(raw)}" placeholder="${fmtNum(defaultFor(st, c))}" /></td>`;
    }).join('');
    return `<tr data-id="${st.id}" class="${st.sel === false ? 'unsel' : ''}">
      <td><input type="checkbox" data-f="sel" ${st.sel === false ? '' : 'checked'} /></td>
      <td class="idx">${i + 1}</td>
      <td><input class="w-name" data-f="name" value="${esc(st.name)}" placeholder="Student name" /></td>
      <td><input data-f="cls" list="classList" value="${esc(st.cls)}" placeholder="${esc(S.defaultClass)}" style="width:110px" /></td>
      <td><input class="num" data-f="challan" value="${esc(st.challan)}" placeholder="${esc(challanOf(st))}" /></td>
      <td><input data-f="adDate" value="${esc(st.adDate)}" placeholder="dd-mm-yyyy" style="width:110px" /></td>
      <td><input data-f="annualMonth" value="${esc(st.annualMonth)}" placeholder="${esc(annualMonthOf(st) || 'auto')}" style="width:105px" /></td>
      ${cells}
      <td class="total">${fmtNum(totalOf(st))}</td>
      <td><input data-f="remarks" value="${esc(st.remarks)}" style="width:130px" /></td>
      <td><button class="icon-btn" data-del="${st.id}" title="Delete">✕</button></td>
    </tr>`;
  }

  function renderStudents() {
    $('#studentsTable thead').innerHTML = `<tr>
      <th><input type="checkbox" id="chkAll" title="Select all" /></th><th>#</th><th>Student name</th><th>Class</th>
      <th>Challan #</th><th>AD date</th><th>Annual fee month</th>
      ${S.columns.map((c) => `<th>${esc(c.label)}</th>`).join('')}
      <th>Total</th><th>Remarks</th><th></th></tr>`;
    $('#studentsTable tbody').innerHTML = state.students.map(rowHTML).join('');
    $('#emptyState').style.display = state.students.length ? 'none' : 'block';
    $('#tabCount').textContent = state.students.length;
    const all = state.students.length && state.students.every((s) => s.sel !== false);
    $('#chkAll').checked = !!all;
    renderClassList();
    applyFilter();
  }

  function applyFilter() {
    const q = norm($('#searchBox').value);
    const cls = $('#classFilter').value;
    $$('#studentsTable tbody tr').forEach((tr) => {
      const st = state.students.find((s) => s.id === tr.dataset.id);
      if (!st) return;
      const hay = norm(`${st.name} ${st.cls || S.defaultClass} ${challanOf(st)} ${st.remarks}`);
      const ok = (!q || hay.includes(q)) && (!cls || (st.cls || S.defaultClass) === cls);
      tr.style.display = ok ? '' : 'none';
    });
  }

  function refreshRow(tr, st) {
    tr.querySelector('.total').textContent = fmtNum(totalOf(st));
    S.columns.forEach((c) => {
      const inp = tr.querySelector(`[data-f="v:${CSS.escape(c.key)}"]`);
      if (inp) inp.placeholder = fmtNum(defaultFor(st, c));
    });
    tr.querySelector('[data-f="annualMonth"]').placeholder = annualMonthOf(st) || 'auto';
  }

  function bindStudents() {
    const tbody = $('#studentsTable tbody');
    tbody.addEventListener('input', (e) => {
      const tr = e.target.closest('tr'); const f = e.target.dataset.f;
      if (!tr || !f || f === 'sel') return;
      const st = state.students.find((s) => s.id === tr.dataset.id);
      if (!st) return;
      if (f.startsWith('v:')) { st.v = st.v || {}; st.v[f.slice(2)] = e.target.value; }
      else st[f] = e.target.value;
      refreshRow(tr, st);
      save(); scheduleRefresh();
    });
    tbody.addEventListener('change', (e) => {
      const tr = e.target.closest('tr'); const f = e.target.dataset.f;
      if (!tr || !f) return;
      const st = state.students.find((s) => s.id === tr.dataset.id);
      if (f === 'sel') { st.sel = e.target.checked; tr.classList.toggle('unsel', !st.sel); save(); }
      if (f === 'adDate' && st.adDate) { st.adDate = fmtDate(st.adDate); e.target.value = st.adDate; refreshRow(tr, st); save(); }
      if (f === 'cls') renderClassList();
    });
    tbody.addEventListener('click', (e) => {
      const id = e.target.dataset.del;
      if (!id) return;
      state.students = state.students.filter((s) => s.id !== id);
      save(); renderStudents(); scheduleRefresh();
    });
    $('#studentsTable thead').addEventListener('change', (e) => {
      if (e.target.id === 'chkAll') setSel(e.target.checked);
    });

    $('#searchBox').addEventListener('input', applyFilter);
    $('#classFilter').addEventListener('change', applyFilter);
    $('#selAllBtn').addEventListener('click', () => setSel(true));
    $('#selNoneBtn').addEventListener('click', () => setSel(false));
    $('#delSelBtn').addEventListener('click', () => {
      const n = state.students.filter((s) => s.sel !== false).length;
      if (!n) return toast('No students selected.');
      if (!confirm(`Delete ${n} selected student(s)?`)) return;
      state.students = state.students.filter((s) => s.sel === false);
      save(); renderStudents(); scheduleRefresh();
    });
    $('#clearBtn').addEventListener('click', () => {
      if (!state.students.length) return;
      if (!confirm('Remove ALL students from the list?')) return;
      state.students = [];
      save(); renderStudents(); scheduleRefresh();
    });
    $('#addRowBtn').addEventListener('click', () => {
      state.students.push(newStudent());
      save(); renderStudents();
      const last = $('#studentsTable tbody tr:last-child [data-f="name"]');
      last && last.focus();
    });
    $('#quickAdd').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const name = f.name.value.trim();
      if (!name) return;
      state.students.push(newStudent({
        name, cls: f.cls.value.trim(), adDate: fmtDate(f.adDate.value), challan: f.challan.value.trim(),
        v: f.fee.value !== '' ? { fee: f.fee.value } : {}
      }));
      save(); renderStudents(); scheduleRefresh();
      const keepCls = f.cls.value;
      f.reset(); f.cls.value = keepCls; f.name.focus();
      toast(`Added ${name}`);
    });
  }

  function setSel(v) {
    state.students.forEach((s) => { s.sel = v; });
    save(); renderStudents(); scheduleRefresh();
  }

  /* ------------------------------------------------------------------ */
  /* Import (CSV / Excel / ODS / TXT / JSON / paste)                     */
  /* ------------------------------------------------------------------ */
  const ALIASES = {
    name: ['name', 'student', 'student name', 'students name', 'student s name', 'name of student', 'full name', 'std name', 'pupil'],
    cls: ['class', 'grade', 'cls', 'class name', 'standard', 'std', 'class section'],
    challan: ['challan', 'challan no', 'challan number', 'challan#', 'challanno', 'voucher', 'voucher no', 'invoice', 'invoice no', 'receipt no', 'slip no'],
    adDate: ['ad date', 'ad', 'ad dt', 'addate', 'admission date', 'date of admission', 'doa', 'admission', 'adm date', 'date'],
    annualMonth: ['annual fee month', 'annual month', 'annual fee due month'],
    remarks: ['remarks', 'remark', 'note', 'notes', 'comment', 'comments'],
    _ignore: ['total', 'grand total', 'payable', 'net total', 'sr', 'sr no', 's no', 'sno', 'serial', 'roll no', 'father name', 'father', 'father s name', 'fathers name', 'f name', 'phone', 'contact', 'mobile']
  };
  const COL_ALIASES = {
    fare: ['fare', 'transport', 'van', 'van fare', 'van fee', 'bus', 'bus fee', 'conveyance', 'transport fee'],
    fee: ['fee', 'fees', 'tuition', 'tuition fee', 'monthly fee', 'monthly'],
    books: ['books', 'book', 'book pack', 'books fee', 'stationery'],
    addfee: ['add fee', 'additional fee', 'addfee', 'add', 'extra', 'extra fee', 'other', 'other charges'],
    reg: ['registration', 'reg', 'reg fee', 'registration fee'],
    arrears: ['arrears', 'previous', 'previous fee', 'balance', 'dues', 'pending', 'last month', 'oct fee']
  };

  function guessField(header) {
    const h = norm(header);
    if (!h) return '';
    for (const c of S.columns) if (norm(c.label) === h) return 'v:' + c.key;
    for (const [k, list] of Object.entries(ALIASES)) if (list.includes(h)) return k === '_ignore' ? '' : k;
    for (const [k, list] of Object.entries(COL_ALIASES)) {
      if (list.includes(h) && S.columns.some((c) => c.key === k)) return 'v:' + k;
    }
    if (/father|mother|guardian|parent|phone|mobile|cnic/.test(h)) return '';
    if (/\bname\b/.test(h)) return 'name';
    if (/class|grade/.test(h)) return 'cls';
    if (/challan|voucher|invoice|receipt/.test(h)) return 'challan';
    if (/admission|\bad\b/.test(h)) return 'adDate';
    if (/remark|note/.test(h)) return 'remarks';
    return '';
  }

  function detectHeaderRow(rows) {
    let best = -1; let bestScore = 0;
    for (let r = 0; r < Math.min(10, rows.length); r++) {
      const fields = rows[r].map(guessField).filter(Boolean);
      const score = fields.length + (fields.includes('name') ? 2 : 0);
      if (score > bestScore) { bestScore = score; best = r; }
    }
    return bestScore >= 2 ? best : -1;
  }

  const importCtx = { sheets: [], sheetIdx: 0, header: -1, map: [] };

  function cellToValue(c) {
    if (c instanceof Date) return fmtDate(c);
    return c;
  }

  function sheetsFromWorkbook(wb) {
    return wb.SheetNames.map((name) => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: '', blankrows: false })
        .map((r) => r.map(cellToValue))
        .filter((r) => r.some((c) => String(c).trim() !== ''));
      return { name, rows };
    }).filter((s) => s.rows.length);
  }

  function sheetsFromJSON(text) {
    let data = JSON.parse(text);
    if (data && !Array.isArray(data)) data = data.students || data.data || Object.values(data).find(Array.isArray) || [];
    if (!Array.isArray(data) || !data.length) throw new Error('No array of students found in JSON.');
    if (typeof data[0] !== 'object') return [{ name: 'JSON', rows: data.map((x) => [x]) }];
    const keys = [...new Set(data.flatMap((o) => Object.keys(o || {})))];
    return [{ name: 'JSON', rows: [keys, ...data.map((o) => keys.map((k) => (o[k] ?? '')))] }];
  }

  function readText(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result); r.onerror = () => rej(r.error);
      r.readAsText(file);
    });
  }
  function readBuffer(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result); r.onerror = () => rej(r.error);
      r.readAsArrayBuffer(file);
    });
  }

  async function handleFile(file) {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    try {
      let sheets;
      if (ext === 'json') {
        sheets = sheetsFromJSON(await readText(file));
      } else if (['csv', 'tsv', 'txt'].includes(ext)) {
        const text = (await readText(file)).replace(/^﻿/, '');
        sheets = sheetsFromWorkbook(XLSX.read(text, { type: 'string', raw: true }));
      } else {
        const buf = await readBuffer(file);
        sheets = sheetsFromWorkbook(XLSX.read(buf, { type: 'array', cellDates: true }));
      }
      if (!sheets.length) throw new Error('The file looks empty.');
      openImport(sheets, file.name);
    } catch (err) {
      console.error(err);
      toast(`Could not read "${file.name}": ${err.message}`, true);
    }
  }

  function openImport(sheets, label) {
    importCtx.sheets = sheets;
    importCtx.sheetIdx = 0;
    $('#importFileName').textContent = label ? `— ${label}` : '';
    $('#sheetSelWrap').style.display = sheets.length > 1 ? '' : 'none';
    $('#sheetSel').innerHTML = sheets.map((s, i) => `<option value="${i}">${esc(s.name)} (${s.rows.length} rows)</option>`).join('');
    $('#importMode').value = state.students.length ? 'append' : 'replace';
    selectSheet(0);
    showModal('#importModal');
  }

  function selectSheet(i) {
    importCtx.sheetIdx = i;
    const rows = importCtx.sheets[i].rows;
    importCtx.header = detectHeaderRow(rows);
    $('#headerRowSel').innerHTML = '<option value="-1">No header row (data starts at row 1)</option>' +
      rows.slice(0, 10).map((r, idx) => `<option value="${idx}">Row ${idx + 1}: ${esc(r.filter((c) => String(c).trim()).slice(0, 4).join(' | ')).slice(0, 60)}</option>`).join('');
    $('#headerRowSel').value = String(importCtx.header);
    buildMapping();
  }

  function buildMapping() {
    const rows = importCtx.sheets[importCtx.sheetIdx].rows;
    const h = importCtx.header;
    const width = Math.max(...rows.slice(0, 50).map((r) => r.length));
    const headers = h >= 0 ? rows[h] : [];
    const data = rows.slice(h + 1);
    importCtx.map = [];
    const used = new Set();
    for (let c = 0; c < width; c++) {
      let f = h >= 0 ? guessField(headers[c]) : '';
      if (h < 0) {
        const sample = data.slice(0, 20).map((r) => r[c]).filter((x) => String(x).trim() !== '');
        const numeric = sample.length && sample.every((x) => !isNaN(toNum(x)));
        if (c === 0 && !numeric) f = 'name';
        else if (!numeric && !used.has('cls') && used.has('name')) f = 'cls';
        else if (numeric && !used.has('v:fee') && S.columns.some((k) => k.key === 'fee')) f = 'v:fee';
      }
      if (f && used.has(f)) f = '';
      if (f) used.add(f);
      importCtx.map.push(f);
    }
    renderMapping();
  }

  function fieldOptions(sel) {
    const opts = [['', '— Ignore —'], ['name', 'Student name'], ['cls', 'Class'], ['challan', 'Challan #'],
      ['adDate', 'AD (admission) date'], ['annualMonth', 'Annual fee month'], ['remarks', 'Remarks'],
      ...S.columns.map((c) => ['v:' + c.key, `Fee column: ${c.label}`])];
    return opts.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
  }

  function renderMapping() {
    const rows = importCtx.sheets[importCtx.sheetIdx].rows;
    const h = importCtx.header;
    const headers = h >= 0 ? rows[h] : [];
    const data = rows.slice(h + 1);
    const map = importCtx.map;
    const colName = (i) => XLSX.utils.encode_col(i);
    $('#mapTable').innerHTML = `
      <thead>
        <tr>${map.map((f, i) => `<th><select data-map="${i}" class="${f ? 'mapped' : ''}">${fieldOptions(f)}</select></th>`).join('')}</tr>
        <tr>${map.map((_, i) => `<th>${esc(headers[i] ?? '') || 'Column ' + colName(i)}</th>`).join('')}</tr>
      </thead>
      <tbody>${data.slice(0, 8).map((r) => `<tr>${map.map((_, i) => `<td>${esc(r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>`;
    const nameCol = map.indexOf('name');
    const count = nameCol < 0 ? 0 : data.filter((r) => String(r[nameCol] ?? '').trim()).length;
    $('#importSummary').innerHTML = nameCol < 0
      ? '<b style="color:#dc2626">Choose which column holds the student name.</b>'
      : `<b>${count}</b> student(s) will be imported${data.length - count ? ` · ${data.length - count} row(s) without a name will be skipped` : ''}.`;
    $('#importConfirm').disabled = nameCol < 0 || !count;
  }

  function doImport() {
    const rows = importCtx.sheets[importCtx.sheetIdx].rows;
    const data = rows.slice(importCtx.header + 1);
    const map = importCtx.map;
    const out = [];
    for (const r of data) {
      const st = newStudent();
      map.forEach((f, i) => {
        if (!f) return;
        let val = r[i];
        if (val === undefined || val === null) val = '';
        if (f.startsWith('v:')) {
          const n = toNum(val);
          if (!isNaN(n)) st.v[f.slice(2)] = String(n);
        } else if (f === 'adDate') st.adDate = val === '' ? '' : fmtDate(val);
        else if (f === 'annualMonth') st.annualMonth = fmtMonth(val);
        else if (f === 'challan') st.challan = String(val).trim().replace(/^#/, '');
        else st[f] = String(val).replace(/\s+/g, ' ').trim();
      });
      if (st.name) out.push(st);
    }
    if ($('#importMode').value === 'replace') state.students = out;
    else state.students.push(...out);
    save(); hideModal('#importModal'); renderStudents(); scheduleRefresh();
    toast(`Imported ${out.length} student(s) ✔`);
  }

  function bindImport() {
    $('#fileInput').addEventListener('change', (e) => { handleFile(e.target.files[0]); e.target.value = ''; });
    $('#sheetSel').addEventListener('change', (e) => selectSheet(+e.target.value));
    $('#headerRowSel').addEventListener('change', (e) => { importCtx.header = +e.target.value; buildMapping(); });
    $('#mapTable').addEventListener('change', (e) => {
      const i = e.target.dataset.map;
      if (i === undefined) return;
      const f = e.target.value;
      if (f) importCtx.map = importCtx.map.map((x, j) => (x === f && j !== +i ? '' : x));
      importCtx.map[+i] = f;
      renderMapping();
    });
    $('#importConfirm').addEventListener('click', doImport);

    $('#pasteBtn').addEventListener('click', () => { $('#pasteText').value = ''; showModal('#pasteModal'); $('#pasteText').focus(); });
    $('#pasteConfirm').addEventListener('click', () => {
      const text = $('#pasteText').value.trim();
      if (!text) return toast('Paste at least one name.', true);
      const sheets = sheetsFromWorkbook(XLSX.read(text, { type: 'string', raw: true }));
      hideModal('#pasteModal');
      openImport(sheets, 'pasted list');
    });

    // drag & drop anywhere
    let depth = 0;
    window.addEventListener('dragenter', (e) => { if (e.dataTransfer?.types?.includes('Files')) { depth++; document.body.classList.add('dragging'); } });
    window.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) document.body.classList.remove('dragging'); });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
      e.preventDefault(); depth = 0; document.body.classList.remove('dragging');
      const f = e.dataTransfer?.files?.[0];
      if (f) { switchTab('students'); handleFile(f); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Templates / export / backup                                         */
  /* ------------------------------------------------------------------ */
  function templateRows() {
    const head = ['Student Name', 'Class', 'Challan No', 'AD Date', 'Annual Fee Month', ...S.columns.map((c) => c.label), 'Remarks'];
    const ex = ['M. Hammad Naveed', 'Nursery', '', '09-02-2026', '', ...S.columns.map(() => ''), ''];
    const ex2 = ['Ayesha Bibi', 'Prep', '', '15-03-2025', '', ...S.columns.map((c) => (c.key === 'books' ? 500 : '')), 'Books issued'];
    return [head, ex, ex2];
  }
  function downloadTemplate(kind) {
    const ws = XLSX.utils.aoa_to_sheet(templateRows());
    ws['!cols'] = templateRows()[0].map((h) => ({ wch: Math.max(12, h.length + 2) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `challan-students-template.${kind}`, { bookType: kind });
  }
  function exportList() {
    if (!state.students.length) return toast('No students to export.', true);
    const { monthName, year } = billParts();
    const rows = [['Sr', 'Student Name', 'Class', 'Challan No', 'AD Date', 'Annual Fee Month', ...S.columns.map((c) => c.label), 'Total', 'Remarks']];
    state.students.forEach((s, i) => rows.push([i + 1, s.name, s.cls || S.defaultClass, toNum(challanOf(s)) || challanOf(s), fmtDate(s.adDate), annualMonthOf(s),
      ...S.columns.map((c) => colValue(s, c)), totalOf(s), s.remarks]));
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = rows[0].map((h, i) => ({ wch: i === 1 ? 26 : Math.max(10, String(h).length + 2) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `${monthName.slice(0, 3)} ${year}`);
    XLSX.writeFile(wb, `Fee-Challans-${monthName}-${year}.xlsx`);
  }
  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function bindData() {
    $('#templateCsvBtn').addEventListener('click', () => downloadTemplate('csv'));
    $('#templateXlsxBtn').addEventListener('click', () => downloadTemplate('xlsx'));
    $('#exportBtn').addEventListener('click', exportList);
    $('#backupBtn').addEventListener('click', () => {
      downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }),
        `challanforge-backup-${new Date().toISOString().slice(0, 10)}.json`);
    });
    $('#restoreInput').addEventListener('change', async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      try {
        const data = JSON.parse(await readText(f));
        if (!data.settings || !Array.isArray(data.students)) throw new Error('Not a ChallanForge backup file.');
        if (!confirm(`Restore backup with ${data.students.length} student(s)? Current data will be replaced.`)) return;
        state = { settings: Object.assign(defaultSettings(), data.settings, LOCKED), students: data.students.map((s) => newStudent(s)) };
        S = state.settings;
        save(); initAll(); toast('Backup restored ✔');
      } catch (err) { toast(err.message, true); }
    });
    $('#resetBtn').addEventListener('click', () => {
      if (!confirm('Reset school, challan and fee settings to defaults? (Students are kept.)')) return;
      state.settings = defaultSettings(); S = state.settings;
      save(); initAll(); toast('Settings reset');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Print & PDF                                                         */
  /* ------------------------------------------------------------------ */
  async function doPrint() {
    renderPages();
    if (!printableStudents().length) return toast('No students to print.', true);
    switchTab('preview');
    try { await document.fonts.ready; } catch (_) { /* ignore */ }
    // Desktop app: use Electron's native print (fast, reliable) instead of window.print()
    if (window.desktop && window.desktop.isElectron) {
      await new Promise((r) => setTimeout(r, 120));
      const res = await window.desktop.print();
      if (res && res.ok === false && res.error) toast('Print failed: ' + res.error, true);
      return;
    }
    setTimeout(() => window.print(), 150);
  }

  async function doPDF() {
    const list = printableStudents();
    if (!list.length) return toast('No students to print.', true);
    // Desktop app: render the PDF natively in the main process — vector, fast,
    // and saved through a proper Save dialog (the browser download path is blocked in the app).
    if (window.desktop && window.desktop.isElectron) {
      const { monthName, year } = billParts();
      busy(true, 'Saving PDF…');
      try {
        switchTab('preview'); renderPages();
        try { await document.fonts.ready; } catch (_) { /* ignore */ }
        await new Promise((r) => setTimeout(r, 150));
        const res = await window.desktop.savePdf({ defaultName: `Fee-Challans-${monthName}-${year}.pdf` });
        if (res && res.ok) toast(`PDF saved — ${list.length} challan(s) ✔`);
        else if (res && res.canceled) { /* user cancelled */ }
        else toast('Could not save PDF: ' + ((res && res.error) || 'unknown error'), true);
      } finally { busy(false); }
      return;
    }
    const { p, perPage } = layout();
    const { jsPDF } = window.jspdf;
    busy(true, 'Preparing PDF…');
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;background:#fff;';
    document.body.appendChild(host);
    try {
      applyPageCSS();
      try { await document.fonts.ready; } catch (_) { /* ignore */ }
      const pdf = new jsPDF({ orientation: p.w > p.h ? 'landscape' : 'portrait', unit: 'mm', format: [p.w, p.h], compress: true });
      const pages = Math.ceil(list.length / perPage);
      for (let i = 0; i < pages; i++) {
        busy(true, `Rendering page ${i + 1} of ${pages}…`);
        host.innerHTML = pagesHTML(list.slice(i * perPage, (i + 1) * perPage));
        const canvas = await html2canvas(host.firstElementChild, { scale: 2, backgroundColor: '#ffffff', logging: false });
        if (i > 0) pdf.addPage([p.w, p.h], p.w > p.h ? 'landscape' : 'portrait');
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.82), 'JPEG', 0, 0, p.w, p.h, undefined, 'FAST');
        await new Promise((r) => setTimeout(r, 0));
      }
      const { monthName, year } = billParts();
      pdf.save(`Fee-Challans-${monthName}-${year}.pdf`);
      toast(`PDF ready — ${list.length} challan(s), ${pages} page(s) ✔`);
    } catch (err) {
      console.error(err);
      toast('PDF failed: ' + err.message + ' — use Print → Save as PDF instead.', true);
    } finally {
      host.remove(); busy(false);
    }
  }

  /* ------------------------------------------------------------------ */
  /* UI plumbing                                                         */
  /* ------------------------------------------------------------------ */
  let refreshTimer;
  function scheduleRefresh(placeholders) {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      if (placeholders) {
        renderStudents();
        renderClassFees();
        renderColumns();
      }
      const active = $('.tab.active').dataset.tab;
      if (active === 'setup') renderLive();
      if (active === 'preview') renderPages();
    }, placeholders ? 600 : 200);
  }

  function switchTab(name) {
    $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + name));
    if (name === 'preview') renderPages();
    if (name === 'setup') renderLive();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showModal(sel) { $(sel).hidden = false; }
  function hideModal(sel) { $(sel).hidden = true; }

  let toastTimer;
  function toast(msg, err) {
    const t = $('#toast');
    t.textContent = msg; t.classList.toggle('err', !!err); t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, err ? 5000 : 2600);
  }
  function busy(on, text) { $('#busy').hidden = !on; if (text) $('#busyText').textContent = text; }

  function bindUI() {
    $$('.tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
    $$('[data-goto]').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.goto)));
    $$('[data-close]').forEach((b) => b.addEventListener('click', () => { b.closest('.modal').hidden = true; }));
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) m.hidden = true; }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') $$('.modal').forEach((m) => { m.hidden = true; });
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); doPrint(); }
    });
    $('#onlySelected').addEventListener('change', renderPages);
    $('#zoom').addEventListener('input', (e) => { $('#pages').style.zoom = e.target.value / 100; });
    $('#printBtn').addEventListener('click', doPrint);
    $('#pdfBtn').addEventListener('click', doPDF);
  }

  function initAll() {
    bindSettingsValues();
    renderColumns();
    renderClassFees();
    renderStudents();
    renderLive();
    if ($('.tab.active').dataset.tab === 'preview') renderPages();
  }
  function bindSettingsValues() {
    Object.assign(S, LOCKED);
    $$('[data-s]').forEach((el) => { el.value = S[el.dataset.s] ?? ''; });
    $('#lockSchool').value = LOCKED.schoolName;
    $('#lockCampus').value = LOCKED.campus;
    $('#lockAddress').value = LOCKED.address;
    renderCopyControls();
  }

  // ---- boot ----
  bindSettings();
  bindSetupTables();
  bindCopyControls();
  bindStudents();
  bindImport();
  bindData();
  bindUI();
  initAll();
  if (document.fonts) document.fonts.ready.then(renderLive);

  // Official Allied School logo (assets/allied-school-logo.png): shown in the header and on every challan
  const logoProbe = new Image();
  logoProbe.onload = () => {
    logoOK = true;
    $('#brandLogo').hidden = false;
    renderLive();
    if ($('.tab.active').dataset.tab === 'preview') renderPages();
  };
  logoProbe.src = LOGO_SRC;

  // Exposed for debugging / automation
  window.ChallanForge = { get state() { return state; }, renderPages, handleFile };
})();
