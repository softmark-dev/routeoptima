const assert = require('node:assert/strict');
const E = require('./engine');
const s = E.prepare(E.scenario(50, 104));
for (const m of E.methods) {
    const a = E.solve(s, m, 42, 60), b = E.solve(s, m, 42, 60);
    assert(a.feasible);
    assert.deepEqual(a.routes, b.routes);
    assert.equal(a.distance, b.distance);
    assert(Math.abs(a.distance - a.check.distance) < 1e-7);
    assert(a.history.every((x, i) => !i || x <= a.history[i - 1]));
}
assert(!E.validate(s, [[1, 1]]).valid);
assert(!E.validate(s, []).valid);
const tiny = E.prepare({ fleet: 1, capacity: 1, speed: 40, horizon: 60, stops: [{ id: 'a', x: 1, y: 0, demand: 2, ready: 0, due: 60, service: 1 }] });
assert(!E.solve(tiny, 'Hybrid', 1, 10).feasible);
const late = E.prepare({ fleet: 1, capacity: 2, speed: 10, horizon: 60, stops: [{ id: 'a', x: 5, y: 0, demand: 1, ready: 0, due: 1, service: 1 }] });
assert(!E.solve(late, 'ACO', 1, 10).feasible);
assert.throws(() => E.prepare({ ...s, stops: [s.stops[0], s.stops[0]] }));
assert.throws(() => E.parseCSV('wrong'));
assert.equal(E.parseCSV('id,x,y,demand,ready,due,service\na,1,2,1,0,50,1').length, 1);
const results = require('./results.json');
assert.equal(results.rows.length, 300);
for (const x of results.rows) {
    assert(x.feasible && x.baselineFeasible && x.served === x.n && x.vehicles <= 10);
}
console.log('PASS: deterministic solver, independent distance/coverage, monotonic convergence, impossible capacity/window, duplicate IDs, malformed CSV and 300 recorded result rows.');
