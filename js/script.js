/* ============================================================================
   MINIMUM SPANNING TREE  —  browser version of NetworkSolver.java
   ----------------------------------------------------------------------------
   1. PRIM          the algorithm, a direct port of minSpanningTree()
   2. GRAPH         every visual decision about the drawing, in one place
   3. UI            connection rows, paste box, results
   To restyle the drawing, only section 2 needs to change.
   ========================================================================== */

/* ---------------------------------------------------------------- state --- */
const state = {
  n: 0,          // nothing is filled in until the user sets it
  edges: []
};

/* ============================================================================
   1.  PRIM'S ALGORITHM   (NetworkSolver.java: minSpanningTree)
   ========================================================================== */
function buildMatrix(n, edges) {
  const g = Array.from({ length: n }, () => new Array(n).fill(0));
  edges.forEach(e => {
    if (e.a >= 1 && e.a <= n && e.b >= 1 && e.b <= n && e.a !== e.b) {
      g[e.a - 1][e.b - 1] = e.w;
      g[e.b - 1][e.a - 1] = e.w;
    }
  });
  return g;
}

function prim(n, g) {
  const inTree = new Array(n).fill(false);
  inTree[0] = true;                       // the Java starts from node 1
  const tree = [];
  let total = 0;

  for (let count = 1; count < n; count++) {
    let minFrom = -1, minTo = -1, minWeight = Infinity;
    for (let i = 0; i < n; i++) {
      if (!inTree[i]) continue;
      for (let j = 0; j < n; j++) {
        if (!inTree[j] && g[i][j] > 0 && g[i][j] < minWeight) {
          minWeight = g[i][j];
          minFrom = i;
          minTo = j;
        }
      }
    }
    if (minTo === -1) return { connected: false, tree, total };
    inTree[minTo] = true;
    total += minWeight;
    tree.push({ from: minFrom + 1, to: minTo + 1, w: minWeight });
  }
  return { connected: true, tree, total };
}

/* ============================================================================
   2.  GRAPH RENDERING   —  the only place that decides how it looks
   ========================================================================== */
const GRAPH = {
  width: 900,
  height: 520,
  padding: 62,
  paper: '#faf7f0',
  node: { radiusFor: n => (n > 11 ? 17 : n > 8 ? 19 : 21), fill: '#e9a13b', stroke: '#8a5a12', text: '#0a0c10', fontSize: 17 },
  edge: { color: '#a7b0bd', width: 1.4 },
  tree: { color: '#c2410c', width: 2.6 },
  weight: { color: '#3f3527', size: 16, halo: '#faf7f0', haloWidth: 5, dy: -8 }
};

/* Positions of the seven nodes, copied from the layout in the course notes. */
const LAYOUT_PRESET = {
  7: [
    [0.095, 0.47], [0.355, 0.11], [0.315, 0.68], [0.475, 0.36],
    [0.665, 0.11], [0.685, 0.73], [0.905, 0.40]
  ]
};

function computeLayout(n, w, h) {
  const preset = LAYOUT_PRESET[n];
  if (preset) {
    // keep the arrangement of the notes, but stretch it to fill the sheet
    const xs = preset.map(p => p[0]), ys = preset.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const padX = 74, padY = 62;
    return preset.map(([x, y]) => ({
      x: padX + ((x - minX) / (maxX - minX)) * (w - 2 * padX),
      y: padY + ((y - minY) / (maxY - minY)) * (h - 2 * padY)
    }));
  }
  // otherwise: evenly spaced on an ellipse, first node at the top
  const cx = w / 2, cy = h / 2;
  const pad = Math.max(38, GRAPH.padding - n * 1.6);
  const rx = w / 2 - pad;
  const ry = h / 2 - pad;
  const out = [];
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    out.push({ x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) });
  }
  return out;
}

const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(name, attrs) {
  const el = document.createElementNS(SVGNS, name);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

/* Draws the whole network. model = { n, matrix, tree } */
function renderGraph(model) {
  const svg = document.getElementById('graph');
  const W = GRAPH.width;
  // the drawing takes the shape of the sheet it sits on, so it always fills it
  const box = svg.getBoundingClientRect();
  const H = box.width > 40
    ? Math.max(340, Math.min(1100, Math.round(W * box.height / box.width)))
    : GRAPH.height;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.innerHTML = '';

  const { n, matrix } = model;
  const pos = computeLayout(n, W, H);
  const nr = GRAPH.node.radiusFor(n);

  // which links belong to the tree
  const inTree = new Set();
  (model.tree || []).forEach(e => {
    inTree.add(e.from + '-' + e.to);
    inTree.add(e.to + '-' + e.from);
  });

  const edgeLayer = svgEl('g', {});
  const labelLayer = svgEl('g', {});
  const nodeLayer = svgEl('g', {});
  svg.appendChild(edgeLayer);
  svg.appendChild(labelLayer);
  svg.appendChild(nodeLayer);

  const labels = [];

  // edges: each pair once
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const w = matrix[i][j];
      if (!(w > 0)) continue;
      const a = pos[i], b = pos[j];
      const isTree = inTree.has((i + 1) + '-' + (j + 1));
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const r = nr;

      edgeLayer.appendChild(svgEl('line', {
        x1: a.x + ux * r, y1: a.y + uy * r,
        x2: b.x - ux * r, y2: b.y - uy * r,
        stroke: isTree ? GRAPH.tree.color : GRAPH.edge.color,
        'stroke-width': isTree ? GRAPH.tree.width : GRAPH.edge.width,
        'stroke-linecap': 'round'
      }));

      // weight: just above the middle of the link, with a paper-coloured halo
      labels.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + GRAPH.weight.dy, text: w });
    }
  }

  // nudge labels that land on top of each other, so none of them pile up
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        const A = labels[i], B = labels[j];
        const dx = B.x - A.x, dy = B.y - A.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const minD = 18;
        if (d < minD) {
          const push = (minD - d) / 2 + 0.2;
          const ux = dx / d, uy = dy / d;
          A.x -= ux * push; A.y -= uy * push;
          B.x += ux * push; B.y += uy * push;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  labels.forEach(lb => {
    const t = svgEl('text', {
      x: Math.min(Math.max(lb.x, 16), W - 16),
      y: Math.min(Math.max(lb.y, 16), H - 10),
      'text-anchor': 'middle',
      'font-family': 'IBM Plex Sans,Segoe UI,Arial,sans-serif',
      'font-size': GRAPH.weight.size,
      'font-weight': 600,
      fill: GRAPH.weight.color,
      stroke: GRAPH.weight.halo,
      'stroke-width': GRAPH.weight.haloWidth,
      'paint-order': 'stroke',
      'stroke-linejoin': 'round'
    });
    t.textContent = lb.text;
    labelLayer.appendChild(t);
  });

  // nodes
  for (let i = 0; i < n; i++) {
    const p = pos[i];
    nodeLayer.appendChild(svgEl('circle', {
      cx: p.x, cy: p.y, r: nr,
      fill: GRAPH.node.fill, stroke: GRAPH.node.stroke, 'stroke-width': 1
    }));
    const t = svgEl('text', {
      x: p.x, y: p.y + 4.2,
      'text-anchor': 'middle',
      'font-family': 'IBM Plex Sans,Segoe UI,Arial,sans-serif',
      'font-size': GRAPH.node.fontSize,
      'font-weight': 700,
      fill: GRAPH.node.text
    });
    t.textContent = i + 1;
    nodeLayer.appendChild(t);
  }
}

/* ============================================================================
   3.  INTERFACE
   ========================================================================== */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const ready = () => state.n >= 2;
const hasGraph = () => ready() && state.edges.length > 0;

function nodeOptions(selected) {
  let out = '';
  for (let i = 1; i <= state.n; i++) {
    out += '<option value="' + i + '"' + (i === selected ? ' selected' : '') + '>' + i + '</option>';
  }
  return out;
}

function renderRows() {
  const host = $('#rows');
  host.innerHTML = '';
  syncButtons();
  if (!ready()) return;

  state.edges.forEach((e, idx) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML =
      '<span class="idx">' + String(idx + 1).padStart(2, '0') + '</span>' +
      '<select data-i="' + idx + '" data-k="a" aria-label="from node">' + nodeOptions(e.a) + '</select>' +
      '<span class="arrow">&ndash;</span>' +
      '<select data-i="' + idx + '" data-k="b" aria-label="to node">' + nodeOptions(e.b) + '</select>' +
      '<input type="number" min="1" max="9999" step="1" data-i="' + idx + '" data-k="w" value="' + (e.w === '' ? '' : e.w) + '" aria-label="weight">' +
      '<button class="del" type="button" data-del="' + idx + '" title="Remove connection" aria-label="remove">&times;</button>';
    host.appendChild(row);
  });
}

/* ---- validation ---------------------------------------------------------- */
function validate() {
  const errors = [], warnings = [];
  const seen = new Map();

  state.edges.forEach((e, idx) => {
    const line = 'Row ' + (idx + 1);
    if (e.a === e.b) errors.push({ i: idx, field: 'ab', msg: line + ': a connection needs two different nodes.' });
    if (e.w === '' || e.w === null || !Number.isFinite(Number(e.w))) {
      errors.push({ i: idx, field: 'w', msg: line + ': the weight is empty.' });
    } else if (!Number.isInteger(Number(e.w)) || Number(e.w) < 1) {
      errors.push({ i: idx, field: 'w', msg: line + ': the weight must be a whole number, at least 1.' });
    } else if (Number(e.w) > 9999) {
      errors.push({ i: idx, field: 'w', msg: line + ': the weight must be 9999 or less.' });
    }
    if (e.a !== e.b) {
      const lo = Math.min(e.a, e.b), hi = Math.max(e.a, e.b);
      const key = lo + '-' + hi;
      if (seen.has(key)) warnings.push('Nodes ' + lo + ' and ' + hi + ' appear twice; the last weight is the one used.');
      seen.set(key, idx);
    }
  });

  return { errors, warnings };
}

function paintMessages() {
  const { errors, warnings } = validate();
  const errBox = $('#error-box'), noteBox = $('#note-box');

  $$('#rows .bad').forEach(el => el.classList.remove('bad'));
  errors.forEach(err => {
    const row = $('#rows').children[err.i];
    if (!row) return;
    if (err.field === 'w') { const el = row.querySelector('input[data-k="w"]'); if (el) el.classList.add('bad'); }
    if (err.field === 'ab') row.querySelectorAll('select').forEach(el => el.classList.add('bad'));
  });

  if (errors.length) {
    errBox.className = 'alert err show';
    errBox.innerHTML = '<b>' + errors.length + (errors.length === 1 ? ' problem' : ' problems') + '</b><ul>' +
      errors.slice(0, 5).map(x => '<li>' + x.msg + '</li>').join('') +
      (errors.length > 5 ? '<li>&hellip; and ' + (errors.length - 5) + ' more</li>' : '') + '</ul>';
  } else {
    errBox.className = 'alert err';
    errBox.innerHTML = '';
  }
  if (warnings.length) {
    noteBox.className = 'alert warn show';
    noteBox.innerHTML = warnings.slice(0, 2).map(w => '&middot; ' + w).join('<br>');
  } else {
    noteBox.className = 'alert warn';
    noteBox.innerHTML = '';
  }
  return errors;
}

/* ---- results ------------------------------------------------------------- */
function reachableFrom(n, g, start) {
  const seen = new Array(n).fill(false);
  const stack = [start];
  seen[start] = true;
  while (stack.length) {
    const u = stack.pop();
    for (let v = 0; v < n; v++) {
      if (!seen[v] && g[u][v] > 0) { seen[v] = true; stack.push(v); }
    }
  }
  return seen;
}

function resetResults() {
  $('#stat-total').className = 'stat';
  $('#stat-total').innerHTML = '<div class="k">Minimum total weight</div><div class="v">&mdash;</div><div class="note">sum of the links in the tree</div>';
  $('#stat-links').className = 'stat';
  $('#stat-links').innerHTML = '<div class="k">Links in the tree</div><div class="v">&mdash;</div><div class="note">a spanning tree has exactly N &minus; 1</div>';
  $('#stat-status').className = 'stat';
  $('#stat-status').innerHTML = '<div class="k">Status</div><div class="v small">&mdash;</div><div class="note">' +
    (ready() ? 'press Solve to run Prim' : 'set the number of nodes first') + '</div>';
  $('#tree-table').innerHTML = '<p class="mono-dim" style="font-size:15px;margin:6px 0">' +
    (ready() ? 'Add at least one connection, then press Solve.' : 'Set the number of nodes to begin.') + '</p>';
  $('#edges-meta').textContent = '';
  $('#matrix').innerHTML = '<p class="mono-dim" style="font-size:15px;margin:6px 0">' +
    (ready() ? 'No connections yet.' : 'Set the number of nodes to see the matrix.') + '</p>';
  const svg = $('#graph');
  svg.innerHTML = '';
  $('#graph-meta').textContent = 'n = ' + (ready() ? state.n : 0) + ' \u00b7 m = 0';
  const empty = $('#canvas-empty');
  empty.style.display = 'flex';
  empty.innerHTML = ready()
    ? '<span>Add connections to draw the network</span><span class="sub">each row on the left becomes a link</span>'
    : '<span>The network is drawn here</span><span class="sub">set the number of nodes, then add connections</span>';
}

function renderTreeTable(res) {
  const host = $('#tree-table');
  if (!res.connected) {
    host.innerHTML = '<p class="mono-dim" style="font-size:15px;margin:6px 0">No spanning tree: the graph is not connected.</p>';
    $('#edges-meta').textContent = '';
    return;
  }
  let html = '<table><thead><tr><th>Step</th><th>Edge</th><th class="r">Weight</th><th class="r">Total</th></tr></thead><tbody>';
  let run = 0;
  res.tree.forEach((e, i) => {
    run += e.w;
    html += '<tr><td class="idx">' + String(i + 1).padStart(2, '0') + '</td>' +
      '<td>Node ' + e.from + ' &ndash; Node ' + e.to + '</td>' +
      '<td class="r w">' + e.w + '</td>' +
      '<td class="r tot">' + run + '</td></tr>';
  });
  html += '</tbody></table>';
  host.innerHTML = html;
  $('#edges-meta').textContent = res.tree.length + ' of ' + (state.n - 1);
}

function renderMatrix(n, g, res) {
  const inTree = new Set();
  (res && res.tree ? res.tree : []).forEach(e => {
    inTree.add(e.from + '-' + e.to);
    inTree.add(e.to + '-' + e.from);
  });
  let html = '<table class="mx"><thead><tr><th></th>';
  for (let j = 1; j <= n; j++) html += '<th>' + j + '</th>';
  html += '</tr></thead><tbody>';
  for (let i = 0; i < n; i++) {
    html += '<tr><th class="rowh">' + (i + 1) + '</th>';
    for (let j = 0; j < n; j++) {
      const v = g[i][j];
      let cls = 'diag';
      if (i !== j) cls = v > 0 ? 'link' : 'zero';
      if (i !== j && inTree.has((i + 1) + '-' + (j + 1))) cls += ' tree';
      html += '<td class="' + cls + '">' + (i === j ? '·' : (v > 0 ? v : 0)) + '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  $('#matrix').innerHTML = html;
}

function renderResults() {
  if (!ready()) { resetResults(); return null; }

  const g = buildMatrix(state.n, state.edges);
  if (!hasGraph()) {
    resetResults();
    renderMatrix(state.n, g, null);
    return null;
  }

  const res = prim(state.n, g);

  const total = $('#stat-total'), links = $('#stat-links'), status = $('#stat-status');
  if (res.connected) {
    total.className = 'stat';
    total.innerHTML = '<div class="k">Minimum total weight</div><div class="v">' + res.total + '</div><div class="note">sum of the links in the tree</div>';
    links.className = 'stat';
    links.innerHTML = '<div class="k">Links in the tree</div><div class="v">' + res.tree.length + ' <span style="color:var(--faint);font-size:15px">/ ' + (state.n - 1) + '</span></div><div class="note">N &minus; 1 for ' + state.n + ' nodes</div>';
    status.className = 'stat ok';
    status.innerHTML = '<div class="k">Status</div><div class="v small">Connected</div><div class="note">every node is reached from node 1</div>';
  } else {
    const seen = reachableFrom(state.n, g, 0);
    const missing = [];
    for (let i = 1; i < state.n; i++) if (!seen[i]) missing.push(i + 1);
    total.className = 'stat fail';
    total.innerHTML = '<div class="k">Minimum total weight</div><div class="v">&mdash;</div><div class="note">no spanning tree exists</div>';
    links.className = 'stat';
    links.innerHTML = '<div class="k">Links in the tree</div><div class="v">&mdash;</div><div class="note">N &minus; 1 = ' + (state.n - 1) + ' needed</div>';
    status.className = 'stat fail';
    status.innerHTML = '<div class="k">Status</div><div class="v small">Not connected</div><div class="note">' +
      (missing.length ? 'no path to node ' + missing.slice(0, 4).join(', ') + (missing.length > 4 ? '&hellip;' : '') : 'no links') + '</div>';
  }

  renderTreeTable(res);
  renderMatrix(state.n, g, res);
  renderGraph({ n: state.n, matrix: g, tree: res.tree });

  $('#graph-meta').textContent = 'n = ' + state.n + ' \u00b7 m = ' + state.edges.length;
  $('#canvas-empty').style.display = 'none';
  return res;
}

function refresh() {
  const errors = paintMessages();
  renderResults();
  syncButtons();
  return errors;
}

function pasting() {
  return $('#paste-box').open && $('#paste-text').value.trim() !== '';
}

function syncButtons() {
  $('#add-row').disabled = !ready();
  $('#solve').disabled = !ready() && !pasting();
  $('#clear-all').disabled = state.edges.length === 0;
  $('#link-count').textContent = state.edges.length + (state.edges.length === 1 ? ' link' : ' links');
  $('#rows-head').hidden = state.edges.length === 0 || !ready();
  $('#rows-empty').style.display = ready() ? 'none' : 'block';
}

/* ---- events -------------------------------------------------------------- */
$('#rows').addEventListener('change', ev => {
  const el = ev.target;
  if (!el.dataset || el.dataset.i === undefined) return;
  const i = +el.dataset.i, k = el.dataset.k;
  state.edges[i][k] = k === 'w' ? (el.value === '' ? '' : parseInt(el.value, 10)) : parseInt(el.value, 10);
  refresh();
});
$('#rows').addEventListener('input', ev => {
  const el = ev.target;
  if (el.dataset && el.dataset.k === 'w') {
    state.edges[+el.dataset.i].w = el.value === '' ? '' : parseInt(el.value, 10);
    refresh();
  }
});
$('#rows').addEventListener('click', ev => {
  const btn = ev.target.closest('button[data-del]');
  if (!btn) return;
  state.edges.splice(+btn.dataset.del, 1);
  renderRows();
  refresh();
});

$('#add-row').addEventListener('click', () => {
  if (!ready()) return;
  const used = new Set(state.edges.map(e => Math.min(e.a, e.b) + '-' + Math.max(e.a, e.b)));
  let a = 1, b = 2;
  outer:
  for (let i = 1; i <= state.n; i++) {
    for (let j = i + 1; j <= state.n; j++) {
      if (!used.has(i + '-' + j)) { a = i; b = j; break outer; }
    }
  }
  state.edges.push({ a, b, w: 10 });
  renderRows();
  refresh();
  const last = $('#rows').lastElementChild;
  if (last) {
    const w = last.querySelector('input[data-k="w"]');
    if (w) { w.focus(); w.select(); }
  }
});

$('#clear-all').addEventListener('click', () => {
  state.edges = [];
  $('#paste-text').value = '';
  $('#paste-status').textContent = '';
  renderRows();
  refresh();
});

function setNodeCount(n) {
  if (!Number.isFinite(n) || n < 2) {
    if (state.n >= 2) { $('#node-count').value = state.n; }
    return;
  }
  n = Math.min(15, n);
  const before = state.edges.length;
  state.edges = state.edges.filter(e => e.a <= n && e.b <= n);
  const removed = before - state.edges.length;
  state.n = n;
  $('#node-count').value = n;
  renderRows();
  refresh();
  if (removed) {
    const box = $('#note-box');
    box.className = 'alert warn show';
    box.innerHTML = removed + (removed === 1 ? ' connection' : ' connections') + ' removed, ' +
      (removed === 1 ? 'it used a node' : 'they used nodes') + ' above ' + n + '.';
  }
}

$('#n-minus').addEventListener('click', () => setNodeCount(Math.max(2, (state.n || 2) - 1)));
$('#n-plus').addEventListener('click', () => setNodeCount((state.n || 1) + 1));
$('#node-count').addEventListener('change', ev => {
  const v = parseInt(ev.target.value, 10);
  if (!Number.isFinite(v)) { ev.target.value = state.n || ''; return; }
  setNodeCount(v);
});

$('#solve').addEventListener('click', () => {
  if (pasting()) { solveList(); return; }
  if (!ready()) return;
  refresh();
  $('.results').scrollIntoView({ behavior: 'smooth' });
});

$('#close-paste').addEventListener('click', () => { $('#paste-box').open = false; });

/* ---- paste a list -------------------------------------------------------- */
function parseList(text) {
  const edges = [], errors = [];
  // Arabic and Persian digits become 0-9
  const clean = text.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) & 15))
    .replace(/[\u2013\u2014\u2212]/g, '-');
  // a square matrix (zero diagonal) is read as an adjacency matrix
  const grid = clean.trim().split(/\r?\n/).map(l => l.trim().split(/[\s,;]+/));
  const size = grid.length;
  if (size > 1 && grid.every((r, i) => r.length === size && r.every(v => /^\d+$/.test(v)) && Number(r[i]) === 0)) {
    if (size > 15) return { edges, errors: ['The matrix can have 15 nodes at most.'] };
    for (let i = 0; i < size; i++) for (let k = i + 1; k < size; k++) {
      const w = Number(grid[i][k]);
      if (w !== Number(grid[k][i])) errors.push('Matrix: ' + (i + 1) + '-' + (k + 1) + ' and ' + (k + 1) + '-' + (i + 1) + ' are different.');
      else if (w > 9999) errors.push('Matrix: the weight must be 9999 or less.');
      else if (w) edges.push({ a: i + 1, b: k + 1, w });
    }
    return { edges, errors };
  }
  clean.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    const where = 'Line ' + (i + 1) + ': ';
    if (!line || line.startsWith('#') || !/\d/.test(line)) return;   // blank, comment or header
    if (/\d\.\d/.test(line) || /(^|[\s,;(])-\d/.test(line)) { errors.push(where + 'use positive whole numbers only.'); return; }
    const nums = (line.match(/\d+/g) || []).map(Number);
    if (nums.length % 3) { errors.push(where + 'expected "from to weight".'); return; }
    for (let k = 0; k < nums.length; k += 3) {
      const a = nums[k], b = nums[k + 1], w = nums[k + 2];
      if (a < 1 || b < 1 || a > 15 || b > 15) errors.push(where + 'nodes must be from 1 to 15.');
      else if (a === b) errors.push(where + 'a node cannot link to itself.');
      else if (w < 1 || w > 9999) errors.push(where + 'the weight must be from 1 to 9999.');
      else edges.push({ a, b, w });
    }
  });
  return { edges, errors };
}

function showListErrors(errors) {
  const box = $('#error-box');
  box.className = 'alert err show';
  box.innerHTML = '<b>Please fix the list:</b><ul>' +
    errors.slice(0, 5).map(e => '<li>' + e + '</li>').join('') + '</ul>';
}

// reads the pasted list, draws the network and solves it; stops on any bad line
function solveList() {
  const { edges, errors } = parseList($('#paste-text').value);
  if (!edges.length && !errors.length) errors.push('No connections found. Write one per line: from to weight.');
  if (errors.length) { showListErrors(errors); return false; }
  const n = Math.max(2, ...edges.map(e => Math.max(e.a, e.b)));
  state.n = n;
  state.edges = edges;
  $('#node-count').value = n;
  renderRows();
  refresh();
  const box = $('#note-box');
  box.className = 'alert warn show';
  box.innerHTML = 'Solved ' + edges.length + ' connections on ' + n + ' nodes.';
  $('.results').scrollIntoView({ behavior: 'smooth' });
  return true;
}

$('#build-from-list').addEventListener('click', solveList);
function previewList() {
  const out = $('#paste-status');
  const { edges, errors } = parseList($('#paste-text').value);
  out.className = errors.length ? 'bad' : '';
  out.textContent = errors.length ? errors[0] : edges.length ? '\u2713 ' + edges.length + ' connections ready' : '';
  syncButtons();
}
$('#paste-text').addEventListener('input', previewList);
$('#example').addEventListener('click', () => {
  $('#paste-text').value = '1 2 16\n1 3 9\n1 4 35\n2 4 12\n3 4 15';
  previewList();
});
$('#paste-box').addEventListener('toggle', syncButtons);

$('#paste-text').addEventListener('keydown', ev => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') { ev.preventDefault(); $('#build-from-list').click(); }
});

/* ---- start --------------------------------------------------------------- */
renderRows();
refresh();

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (hasGraph()) renderResults(); }, 140);
});
