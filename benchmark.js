const fs = require('node:fs');
const os = require('node:os');
const E = require('./engine');
const rows = [];
for (let k = 0; k < 20; k++) {
    const n = [50, 100, 150, 200][Math.floor(k / 5)], scenarioSeed = 100 + k, s = E.prepare(E.scenario(n, scenarioSeed)), b = E.baseline(s), nn = E.nearest(s);
    for (let seed = 1; seed <= 5; seed++)
        for (const method of E.methods) {
            const q = E.solve(s, method, seed, 60);
            rows.push({ scenario: k + 1, n, scenarioSeed, seed, method, budget: q.budget, baselineKm: b.distance, baselineFeasible: E.validate(s, b.routes).valid, nearestKm: nn.distance, nearestFeasible: E.validate(s, nn.routes).valid, km: q.distance, feasible: q.feasible, vehicles: q.routes.length, served: q.check.served, ms: q.elapsed, localMoves: q.localMoves, saving: b.feasible && q.feasible ? 100 * (b.distance - q.distance) / b.distance : null });
        }
}
const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
const stats = E.methods.map(method => {
    const all = rows.filter(r => r.method === method), valid = all.filter(r => r.feasible), paired = valid.filter(r => r.baselineFeasible);
    const scenarioMeans = Array.from({ length: 20 }, (_, i) => paired.filter(r => r.scenario === i + 1)).filter(a => a.length).map(a => avg(a.map(r => r.saving)));
    const m = avg(scenarioMeans), sd = Math.sqrt(scenarioMeans.reduce((a, x) => a + (x - m) ** 2, 0) / (scenarioMeans.length - 1));
    const ci = 2.093 * sd / Math.sqrt(scenarioMeans.length);
    return { method, runs: all.length, valid: valid.length, paired: paired.length, meanKm: avg(valid.map(r => r.km)), meanSaving: avg(paired.map(r => r.saving)), scenarioMean: m, ciLow: m - ci, ciHigh: m + ci, medianMs: all.map(r => r.ms).sort((a, b) => a - b)[49], p95Ms: all.map(r => r.ms).sort((a, b) => a - b)[94], meanLocalMoves: avg(all.map(r => r.localMoves)) };
});
const pair = rows.filter(r => r.method === 'Hybrid').map(h => {
    const a = rows.find(r => r.method === 'ACO' && r.scenario === h.scenario && r.seed === h.seed);
    return h.feasible && a.feasible ? 100 * (a.km - h.km) / a.km : null;
}).filter(x => x !== null);
const out = { environment: { node: process.version, cpu: os.cpus()[0].model, platform: os.platform(), budget: 60, notes: 'Single process, fixed order; timing is exploratory, not controlled hardware measurement.' }, stats, pairedHybridVsACO: { n: pair.length, mean: avg(pair) }, rows };
fs.writeFileSync('results.json', JSON.stringify(out, null, 2));
const keys = Object.keys(rows[0]);
fs.writeFileSync('results.csv', keys.join(',') + '\n' + rows.map(r => keys.map(k => r[k] ?? '').join(',')).join('\n') + '\n');
console.log(JSON.stringify({ stats, pairedHybridVsACO: out.pairedHybridVsACO, baselineFailures: rows.filter(x => !x.baselineFeasible).length }, null, 2));
