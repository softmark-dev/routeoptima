'use strict';
const E = RouteOptima, $ = id => document.getElementById(id), colors = ['#168363', '#347ec5', '#a87423', '#a65f94', '#397e84', '#b05b39', '#7a71ba', '#697c38', '#a53b58', '#4b617a'];
let raw, current = null, baseline = null, check = null;
const fmt = (n, d = 1) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
function settings(s) {
    raw = s;
    for (const [id, k] of [['fleet', 'fleet'], ['cap', 'capacity'], ['speed', 'speed'], ['horizon', 'horizon']])
        $(id).value = s[k];
}
function demo() {
    settings(E.scenario(Number($('size').value), 104));
    $('file').value = '';
}
function cfg() {
    return E.prepare({ ...raw, fleet: Number($('fleet').value), capacity: Number($('cap').value), speed: Number($('speed').value), horizon: Number($('horizon').value) });
}
function download(name, text) {
    const u = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function csvCell(x) {
    let s = String(x ?? '');
    if (typeof x === 'string' && /^[=+\-@\t\r]/.test(s))
        s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
}
function exportCSV(name, rows) {
    download(name, rows.map(r => r.map(csvCell).join(',')).join('\n'));
}
function tdrow(container, values) {
    let tr = document.createElement('tr');
    for (const value of values) {
        let td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
    }
    container.append(tr);
}
function svg(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs))
        el.setAttribute(k, v);
    return el;
}
// Draw the routes on a schematic SVG coordinate grid.
function draw(s, q) {
    const map = $('map');
    map.replaceChildren();
    const x = s.pts.map(p => p.x), y = s.pts.map(p => p.y), minx = Math.min(...x), maxx = Math.max(...x), miny = Math.min(...y), maxy = Math.max(...y), scale = Math.min(600 / Math.max(.001, maxx - minx), 320 / Math.max(.001, maxy - miny)), xy = i => [340 + (s.pts[i].x - (maxx + minx) / 2) * scale, 200 - (s.pts[i].y - (maxy + miny) / 2) * scale];
    for (let a = 20; a < 680; a += 40)
        map.append(svg('line', { x1: a, y1: 0, x2: a, y2: 400, stroke: '#dce5d9', 'stroke-width': 1 }));
    for (let a = 20; a < 400; a += 40)
        map.append(svg('line', { x1: 0, y1: a, x2: 680, y2: a, stroke: '#dce5d9', 'stroke-width': 1 }));
    $('legend').replaceChildren();
    const served = new Set();
    q.routes.forEach((r, k) => {
        const color = colors[k % colors.length];
        map.append(svg('polyline', { points: [0, ...r, 0].map(i => xy(i).join(',')).join(' '), fill: 'none', stroke: color, 'stroke-width': 2.1, 'stroke-opacity': .8, 'stroke-linejoin': 'round' }));
        for (const i of r) {
            served.add(i);
            const [cx, cy] = xy(i), c = svg('circle', { cx, cy, r: s.n > 100 ? 3.2 : 5, fill: color, stroke: 'white', 'stroke-width': 1 });
            let title = svg('title', {});
            title.textContent = s.pts[i].id + ' · vehicle ' + (k + 1);
            c.append(title);
            map.append(c);
        }
        const entry = document.createElement('span'), dot = document.createElement('i');
        dot.style.background = color;
        entry.append(dot, document.createTextNode('V' + (k + 1)));
        $('legend').append(entry);
    });
    for (let i = 1; i <= s.n; i++)
        if (!served.has(i)) {
            const [cx, cy] = xy(i);
            map.append(svg('circle', { cx, cy, r: 5, fill: '#c23b30' }));
        }
    const [cx, cy] = xy(0);
    map.append(svg('rect', { x: cx - 8, y: cy - 8, width: 16, height: 16, rx: 3, fill: '#172b27', stroke: 'white', 'stroke-width': 2 }));
    const t = svg('text', { x: cx + 12, y: cy - 9, fill: '#172b27', 'font-size': 12, 'font-weight': 700 });
    t.textContent = 'DEPOT';
    map.append(t);
}
// Update the route summary, validator, tables and map.
function show(s, q, b) {
    current = { s, q, b };
    baseline = b;
    check = q.check || E.validate(s, q.routes);
    const bc = E.validate(s, b.routes);
    $('baseKm').textContent = bc.valid ? fmt(b.distance) + ' km' : 'Infeasible';
    $('baseStatus').textContent = bc.valid ? 'Feasible input-order plan' : bc.errors.join('; ');
    $('optKm').textContent = check.valid ? fmt(q.distance) + ' km' : 'Infeasible';
    $('methodLabel').textContent = $('method').selectedOptions[0].textContent;
    $('saving').textContent = bc.valid && check.valid && b.distance > 0 ? fmt(100 * (b.distance - q.distance) / b.distance) + '%' : '—';
    $('scenarioLabel').textContent = raw.name + ' · ' + s.n + ' stops';
    $('validity').textContent = check.valid ? 'All constraints passed' : 'Invalid plan';
    $('validity').classList.toggle('bad', !check.valid);
    $('validationText').textContent = check.valid ? `${check.served}/${s.n} stops served exactly once · ${q.routes.length}/${s.fleet} vehicles · capacity, pickup windows and depot return verified${q.elapsed !== undefined ? ' · ' + fmt(q.elapsed, 2) + ' ms' : ''}.` : check.errors.join('; ') + ' — do not use this plan.';
    $('routes').replaceChildren();
    $('visits').replaceChildren();
    check.details.forEach((d, k) => {
        tdrow($('routes'), ['Vehicle ' + (k + 1), d.visits.length, d.load + ' / ' + s.capacity, fmt(d.km) + ' km', fmt(d.time) + ' min']);
        d.visits.forEach(v => tdrow($('visits'), [k + 1, v.id, fmt(v.time, 2)]));
    });
    draw(s, q);
    $('export').disabled = !check.valid;
    $('usePlan').disabled = !(check.valid && bc.valid && b.distance > 0 && q.distance <= b.distance);
}
async function run() {
    $('run').disabled = true;
    $('error').textContent = '';
    try {
        await new Promise(r => setTimeout(r, 15));
        const s = cfg(), m = $('method').value, seed = Number($('seed').value), budget = Number($('budget').value);
        if (!Number.isInteger(seed))
            throw Error('Seed must be an integer.');
        const b = E.baseline(s), q = m === 'Baseline' ? b : m === 'Nearest' ? E.nearest(s) : E.solve(s, m, seed, budget);
        show(s, q, b);
    }
    catch (e) {
        $('error').textContent = e.message;
        current = null;
        $('export').disabled = true;
        $('usePlan').disabled = true;
        for (const id of ['baseKm', 'optKm', 'saving'])
            $(id).textContent = '—';
        $('validity').textContent = 'Not calculated';
        $('validity').classList.add('bad');
        $('map').replaceChildren();
        $('routes').replaceChildren();
        $('visits').replaceChildren();
        $('legend').replaceChildren();
        $('validationText').textContent = 'Correct the input and run again.';
    }
    finally {
        $('run').disabled = false;
    }
}
$('run').onclick = run;
$('reset').onclick = () => {
    demo();
    run();
};
$('size').onchange = () => {
    demo();
    run();
};
$('file').onchange = async () => {
    const f = $('file').files[0];
    if (!f)
        return;
    try {
        if (f.size > 200000)
            throw Error('CSV must be smaller than 200 KB.');
        const stops = E.parseCSV(await f.text());
        const candidate = { ...raw, name: 'Imported local CSV', stops };
        E.prepare({ ...candidate, fleet: Number($('fleet').value), capacity: Number($('cap').value), speed: Number($('speed').value), horizon: Number($('horizon').value) });
        raw = candidate;
        run();
    }
    catch (e) {
        $('error').textContent = 'Import rejected; previous scenario retained. ' + e.message;
    }
};
$('example').onclick = () => {
    const s = E.scenario(25, 104);
    download('example-stops.csv', 'id,x,y,demand,ready,due,service\n' + s.stops.map(p => [p.id, p.x, p.y, p.demand, p.ready, p.due, p.service].join(',')).join('\n'));
};
$('export').onclick = () => {
    if (!current || !check.valid)
        return;
    exportCSV('route-plan.csv', [['vehicle', 'stop', 'pickup_min', 'demand'], ...check.details.flatMap((d, k) => d.visits.map(v => [k + 1, v.id, v.time.toFixed(3), current.s.stops.find(p => p.id === v.id).demand]))]);
};
$('downloadBench').onclick = () => {
    const keys = Object.keys(BENCH.rows[0]);
    exportCSV('benchmark-results.csv', [keys, ...BENCH.rows.map(r => keys.map(k => r[k]))]);
};
// Show the recorded benchmark results, not simulated measurements.
function research() {
    const h = BENCH.stats.find(s => s.method === 'Hybrid');
    $('finding').textContent = `Hybrid achieved ${fmt(h.meanSaving, 2)}% mean reduction versus input order, with ${h.valid}/${h.runs} feasible plans. Its paired mean improvement over ACO was just ${fmt(BENCH.pairedHybridVsACO.mean, 2)}%; evidence for a substantial new improvement is weak.`;
    const max = Math.max(...BENCH.stats.map(s => s.medianMs));
    for (const s of BENCH.stats) {
        const a = BENCH.rows.filter(x => x.method === s.method && x.feasible && x.nearestFeasible);
        const near = a.reduce((v, x) => v + 100 * (x.nearestKm - x.km) / x.nearestKm, 0) / a.length;
        tdrow($('benchRows'), [s.method, s.valid + '/' + s.runs, fmt(s.meanSaving, 2) + '%', fmt(s.ciLow, 1) + '–' + fmt(s.ciHigh, 1) + '%', fmt(near, 2) + '%', fmt(s.medianMs, 2), fmt(s.p95Ms, 2)]);
        for (const [id, pct, label] of [['savingBars', s.meanSaving, fmt(s.meanSaving, 1) + '%'], ['timeBars', 100 * s.medianMs / max, fmt(s.medianMs, 1) + ' ms']]) {
            const row = document.createElement('div');
            row.className = 'barline';
            const name = document.createElement('span');
            name.textContent = s.method;
            const track = document.createElement('div');
            track.className = 'track';
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.width = Math.max(0, pct) + '%';
            track.append(bar);
            const num = document.createElement('span');
            num.textContent = label;
            row.append(name, track, num);
            $(id).append(row);
        }
    }
    $('environment').textContent = BENCH.environment.node + ' · ' + BENCH.environment.cpu + ' · ' + BENCH.environment.notes;
}
// Calculate hypothetical annual fuel savings, emissions and payback.
function impact() {
    const ids = ['daily', 'pct', 'days', 'fuel', 'price', 'initial', 'annual', 'factor'];
    const v = ids.map(id => $(id).value === '' ? NaN : Number($(id).value));
    const [d, p, days, l, price, i, a, f] = v;
    const valid = v.every(x => Number.isFinite(x) && x >= 0) && p <= 100 && days >= 1 && days <= 365;
    if (!valid) {
        $('impactError').textContent = 'Enter nonnegative values, 0–100% reduction and 1–365 operating days.';
        for (const id of ['net', 'avoided', 'liters', 'co2', 'payback', 'roi', 'gross'])
            $(id).textContent = '—';
        return;
    }
    $('impactError').textContent = '';
    const km = d * p / 100 * days, lit = km * l / 100, g = lit * price, n = g - a;
    $('net').textContent = fmt(n, 0) + ' MDL';
    $('avoided').textContent = fmt(km, 0) + ' km';
    $('liters').textContent = fmt(lit, 0) + ' L';
    $('co2').textContent = fmt(lit * f / 1000, 2) + ' t';
    $('payback').textContent = n > 0 ? fmt(i / n * 12) + ' months' : 'No payback';
    $('roi').textContent = i > 0 ? fmt(100 * (n - i) / i) + '%' : 'N/A';
    $('gross').textContent = fmt(g, 0) + ' MDL';
}
document.querySelectorAll('.impact input').forEach(e => e.addEventListener('input', impact));
$('usePlan').onclick = () => {
    if (!current || !check.valid)
        return;
    const { b, q } = current;
    $('daily').value = b.distance.toFixed(2);
    $('pct').value = (100 * (b.distance - q.distance) / b.distance).toFixed(2);
    impact();
};
demo();
research();
impact();
run();
