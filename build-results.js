// Refresh the browser's offline research data after running the benchmark.
const fs = require('node:fs');
const results = JSON.parse(fs.readFileSync('results.json', 'utf8'));
fs.writeFileSync('results.js', '// Generated from results.json. Do not edit manually.\nconst BENCH = ' + JSON.stringify(results) + ';\n');
