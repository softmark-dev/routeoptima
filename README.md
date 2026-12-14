# RouteOptima — Sustainable School Transport

**Grade 12 informatics project | MoldSEF / Infomatrix | SDGs 11, 12 and 13**

**Students:** [Student 1], [Student 2]  
**Class / school:** [Complete before submission]

## What is RouteOptima?

RouteOptima is a website for exploring how school buses could travel shorter routes while respecting passenger capacity and pickup times. It compares different algorithms and calculates possible fuel, cost and CO₂ savings.

The project supports Sustainable Development Goal 11 (Sustainable Cities and Communities), Goal 12 (Responsible Consumption and Production) and Goal 13 (Climate Action).

## How to run it

Open `index.html` in a browser, or visit the repository's GitHub Pages website after it is enabled. No account, server, API key or installation is needed. Keep all the project files together when opening it locally.

1. Select a sample scenario or import a CSV of stops.
2. Choose an algorithm and click **Optimize routes**.
3. Compare the original and optimized distances and inspect the route diagram.
4. Explore the research results and economic impact calculator.

## How it works

- **Nearest neighbor:** picks the closest feasible next stop (comparison baseline).
- **Genetic algorithm:** combines and mutates candidate stop orders.
- **Ant colony optimization:** uses virtual pheromones to favor promising connections.
- **Hybrid ACO + 2-opt:** tries reversing part of a route when improvement stalls.

A separate validator checks that every stop is served once, vehicle capacity and pickup windows are respected, and vehicles return on time.

## Research

**Hypothesis:** the hybrid algorithm can reduce travel distance by at least 18% compared with an input-order route baseline while meeting constraints.

The preliminary experiment compared three algorithms across 20 synthetic scenarios, with five seeds per scenario (300 total runs). All 300 solutions were feasible. The hybrid reduced distance by 74.63% compared with the deliberately weak input-order baseline, but improved on standard ACO by only 0.12% on average. These results do not demonstrate significant practical improvement over a competent baseline.

The data is synthetic; the map uses straight-line distances, not real road navigation. Fuel and CO₂ estimates are hypothetical. Real-world school transport validation remains future work.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Website structure |
| `style.css` | Responsive website design |
| `app.js` | User interactions, route visualization and impact calculator |
| `engine.js` | Routing algorithms and validation |
| `benchmark.js` | Reproducible research experiments |
| `test.js` | Algorithm tests |
| `results.csv`, `results.json` | Recorded benchmark data |
| `results.js` | Generated browser copy of the benchmark data |
| `documents/` | Research plan, paper, abstract, logbook, poster and pitch drafts |

## Reproduce the experiment (optional)

With Node.js 22 installed, run these commands in the project folder:

```bash
node test.js
node benchmark.js
node build-results.js
```

The benchmark updates the CSV and JSON results; the last command updates the website's data. Runtime varies by device. The existing research documents refer to the included original benchmark snapshot; update them if reporting a new run.

## Project documentation

- [Research plan](documents/Research-plan.md)
- [Research paper](documents/Research-paper.md)
- [Laboratory logbook](documents/Lab-logbook.md)
- [Abstract (editable Word file)](documents/MoldSEF-abstract.docx)
- [Visual annex](documents/Visual-annex.pdf)
- [Poster draft](documents/A0-poster-draft.pdf)

## Acknowledgements and contributions

Generative AI assisted the initial prototype and draft documentation. The students must review and reproduce the work and record their actual contributions in the logbook. No personal passenger data or external AI service is used by the application. The project is a preliminary research prototype, not a field-validated navigation system.

The research paper lists scientific sources and commercial comparison references. All financial figures in the calculator are editable assumptions, not confirmed savings.
