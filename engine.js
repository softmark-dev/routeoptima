(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports)
        module.exports = api;
    else
        root.RouteOptima = api;
})(globalThis, () => {
    'use strict';
    const methods = ['GA', 'ACO', 'Hybrid'];
    // Seeded random generator: the same seed gives reproducible experiments.
    function rng(seed) {
        let x = seed >>> 0;
        return () => {
            x = (x + 0x6D2B79F5) >>> 0;
            let t = x;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function shuffle(a, r) {
        a = [...a];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(r() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }
    // Validate the input and precompute distances between every pair of stops.
    function prepare(s) {
        if (!Number.isInteger(s.fleet) || s.fleet < 1 || s.fleet > 50 || ![s.capacity, s.speed, s.horizon].every(x => Number.isFinite(x) && x > 0) || s.stops.length < 1 || s.stops.length > 200)
            throw Error('Invalid fleet, capacity, speed, horizon or stop count (1–200).');
        const ids = new Set();
        for (const p of s.stops) {
            if (!p.id || p.id === 'DEPOT' || ids.has(p.id) || ![p.x, p.y, p.demand, p.ready, p.due, p.service].every(Number.isFinite) || p.demand <= 0 || p.ready < 0 || p.due < p.ready || p.due > s.horizon || p.service < 0)
                throw Error('Invalid or duplicate stop: ' + p.id);
            ids.add(p.id);
        }
        const pts = [{ id: 'DEPOT', x: 0, y: 0, demand: 0, ready: 0, due: s.horizon, service: 0 }, ...s.stops];
        const d = pts.map(a => Float64Array.from(pts, b => Math.hypot(a.x - b.x, a.y - b.y)));
        return { ...s, pts, d, n: s.stops.length };
    }
    // Check one possible pickup, including capacity, service time and return deadline.
    function step(s, last, i, time, load) {
        const p = s.pts[i], arrival = Math.max(time + s.d[last][i] * 60 / s.speed, p.ready), end = arrival + p.service;
        return { arrival, end, load: load + p.demand, ok: load + p.demand <= s.capacity + 1e-8 && arrival <= p.due + 1e-8 && end + s.d[i][0] * 60 / s.speed <= s.horizon + 1e-8 };
    }
    // Convert a stop ordering into separate vehicle routes; start a new route if a constraint fails.
    function decode(s, order) {
        const routes = [];
        let route = [], last = 0, time = 0, load = 0, dist = 0, missed = [];
        function close() {
            if (route.length) {
                dist += s.d[last][0];
                routes.push(route);
                route = [];
                last = 0;
                time = 0;
                load = 0;
            }
        }
        for (const i of order) {
            let q = step(s, last, i, time, load);
            if (!q.ok) {
                close();
                q = step(s, 0, i, 0, 0);
            }
            if (!q.ok) {
                missed.push(i);
                continue;
            }
            dist += s.d[last][i];
            route.push(i);
            last = i;
            time = q.end;
            load = q.load;
        }
        close();
        const excess = Math.max(0, routes.length - s.fleet);
        return { order: [...order], routes, distance: dist, missed, score: dist + 1e6 * (missed.length + excess), feasible: missed.length === 0 && excess === 0 };
    }
    // Independently check the completed solution by replaying every route from the depot.
    function validate(s, routes) {
        let errors = [], seen = new Set(), distance = 0, details = [];
        if (routes.length > s.fleet)
            errors.push('Fleet limit exceeded');
        for (const [k, route] of routes.entries()) {
            let time = 0, load = 0, km = 0, prev = s.pts[0], visits = [];
            for (const i of route) {
                const p = s.pts[i];
                if (!p || i === 0) {
                    errors.push('Unknown stop');
                    continue;
                }
                if (seen.has(i))
                    errors.push('Duplicate ' + p.id);
                seen.add(i);
                const leg = Math.hypot(prev.x - p.x, prev.y - p.y);
                km += leg;
                time = Math.max(time + leg * 60 / s.speed, p.ready);
                if (time > p.due + 1e-7)
                    errors.push('Late ' + p.id);
                visits.push({ id: p.id, time });
                time += p.service;
                load += p.demand;
                prev = p;
            }
            const ret = Math.hypot(prev.x, prev.y);
            km += ret;
            time += ret * 60 / s.speed;
            if (load > s.capacity + 1e-7)
                errors.push('Capacity vehicle ' + (k + 1));
            if (time > s.horizon + 1e-7)
                errors.push('Late depot return ' + (k + 1));
            distance += km;
            details.push({ km, load, time, visits });
        }
        if (seen.size !== s.n)
            errors.push('Missing ' + (s.n - seen.size) + ' stops');
        return { valid: errors.length === 0, errors, distance, details, served: seen.size };
    }
    // Build a stop order using either nearest-neighbor selection or pheromone-weighted sampling.
    function construct(s, r, pher, greedy = false) {
        let remaining = Array.from({ length: s.n }, (_, i) => i + 1), order = [], last = 0, time = 0, load = 0;
        while (remaining.length) {
            let candidates = [], sum = 0;
            for (let k = 0; k < remaining.length; k++) {
                const i = remaining[k], q = step(s, last, i, time, load);
                if (!q.ok)
                    continue;
                const w = greedy ? 1 / (.15 + s.d[last][i]) : pher[last][i] / ((.4 + s.d[last][i]) ** 2);
                candidates.push({ k, i, q, w });
                sum += w;
            }
            if (!candidates.length) {
                if (last !== 0) {
                    last = 0;
                    time = 0;
                    load = 0;
                    continue;
                }
                order.push(...remaining);
                break;
            }
            let pick = candidates[0];
            if (greedy) {
                for (const c of candidates)
                    if (c.w > pick.w)
                        pick = c;
            }
            else {
                let target = r() * sum;
                for (const c of candidates) {
                    pick = c;
                    target -= c.w;
                    if (target <= 0)
                        break;
                }
            }
            order.push(pick.i);
            remaining.splice(pick.k, 1);
            last = pick.i;
            time = pick.q.end;
            load = pick.q.load;
        }
        return order;
    }
    function baseline(s) {
        return decode(s, Array.from({ length: s.n }, (_, i) => i + 1));
    }
    function nearest(s) {
        return decode(s, construct(s, null, null, true));
    }
    function reverse(a, i, j) {
        const b = [...a];
        while (i < j) {
            [b[i], b[j]] = [b[j], b[i]];
            i++;
            j--;
        }
        return b;
    }
    function mutate(a, r) {
        let i = Math.floor(r() * a.length), j = Math.floor(r() * a.length);
        if (i > j)
            [i, j] = [j, i];
        return reverse(a, i, j);
    }
    // Combine two parent stop orders without duplicating stops.
    function crossover(a, b, r) {
        let i = Math.floor(r() * a.length), j = Math.floor(r() * a.length);
        if (i > j)
            [i, j] = [j, i];
        const slice = a.slice(i, j + 1), used = new Set(slice), rest = b.filter(x => !used.has(x));
        return [...rest.slice(0, i), ...slice, ...rest.slice(i)];
    }
    // Compare candidate routes; GA, ACO and Hybrid use the same evaluation budget.
    function solve(s, method, seed = 42, budget = 60) {
        if (!methods.includes(method) || !Number.isInteger(budget) || budget < 2 || budget > 500)
            throw Error('Invalid method or budget');
        const start = performance.now(), r = rng(seed), b = baseline(s), nn = nearest(s);
        let best = b.score < nn.score ? b : nn, history = [best.score], population = [b, nn], stale = 0, localMoves = 0;
        const pher = Array.from({ length: s.n + 1 }, () => new Float64Array(s.n + 1).fill(1));
        function reinforce(sol) {
            for (let i = 0; i <= s.n; i++)
                for (let j = 0; j <= s.n; j++)
                    pher[i][j] = Math.max(.05, pher[i][j] * .94);
            for (const route of sol.routes) {
                let p = 0;
                for (const i of [...route, 0]) {
                    pher[p][i] += Math.min(2, 80 / (1 + sol.distance));
                    p = i;
                }
            }
        }
        for (let count = 2; count < budget; count++) {
            let order;
            if (method === 'GA') {
                const select = () => {
                    const a = population[Math.floor(r() * population.length)], b = population[Math.floor(r() * population.length)];
                    return a.score < b.score ? a : b;
                };
                order = mutate(crossover(select().order, select().order, r), r);
            }
            else if (method === 'Hybrid' && stale >= 4 && count % 2 === 0) {
                const ranges = [];
                let offset = 0;
                for (const route of best.routes) {
                    if (route.length > 1)
                        ranges.push([offset, offset + route.length - 1]);
                    offset += route.length;
                }
                if (ranges.length && best.missed.length === 0) {
                    const [a, b] = ranges[Math.floor(r() * ranges.length)];
                    let i = a + Math.floor(r() * (b - a)), j = i + 1 + Math.floor(r() * (b - i));
                    order = reverse(best.routes.flat(), i, j);
                }
                else
                    order = mutate(best.order, r);
                localMoves++;
            }
            else
                order = construct(s, r, pher);
            const candidate = decode(s, order);
            if (candidate.score < best.score - 1e-9) {
                best = candidate;
                stale = 0;
            }
            else
                stale++;
            if (method === 'GA') {
                population.push(candidate);
                population.sort((a, b) => a.score - b.score);
                if (population.length > 12)
                    population.pop();
            }
            else
                reinforce(best);
            history.push(best.score);
        }
        const elapsed = performance.now() - start, check = validate(s, best.routes);
        return { ...best, feasible: check.valid, check, method, seed, budget, elapsed, localMoves, history };
    }
    // Generate reproducible artificial stops; these are not actual school addresses.
    function scenario(n, seed) {
        const r = rng(seed), stops = [];
        for (let i = 0; i < n; i++) {
            let x = (r() - .5) * 12, y = (r() - .5) * 12;
            if (seed % 3 === 1) {
                const c = i % 4;
                x = (c % 2 ? 3 : -3) + (r() - .5) * 4;
                y = (c < 2 ? 3 : -3) + (r() - .5) * 4;
            }
            else if (seed % 3 === 2 && i % 2 === 0) {
                x = 3 + (r() - .5) * 3;
                y = -3 + (r() - .5) * 3;
            }
            stops.push({ id: 'S' + (i + 1), x: +x.toFixed(3), y: +y.toFixed(3), demand: 1 + Math.floor(r() * 3), ready: Math.floor(r() * 30), due: 240 + Math.floor(r() * 120), service: 1 });
        }
        const total = stops.reduce((a, p) => a + p.demand, 0);
        return { name: `Synthetic ${n} stops · seed ${seed}`, fleet: 10, capacity: Math.ceil(total / 7), speed: 40, horizon: 360, stops: shuffle(stops, r) };
    }
    function parseCSV(text) {
        const lines = text.trim().split(/\r?\n/).filter(x => x.trim());
        if (lines.shift()?.trim().toLowerCase().replace(/^\ufeff/, '') !== 'id,x,y,demand,ready,due,service')
            throw Error('Expected CSV header: id,x,y,demand,ready,due,service');
        return lines.map((line, i) => {
            const cells = line.split(',').map(x => x.trim());
            if (cells.length !== 7 || cells.some(x => x === ''))
                throw Error('Invalid CSV row ' + (i + 2));
            const [id, ...v] = cells;
            const [x, y, demand, ready, due, service] = v.map(Number);
            return { id, x, y, demand, ready, due, service };
        });
    }
    return { methods, rng, prepare, baseline, nearest, solve, validate, scenario, parseCSV };
});
