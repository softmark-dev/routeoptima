# RouteOptima: a comparative study of capacity- and time-constrained school transport routing
**Authors:** [Student A] and [Student B] | **Institution:** [Confirm] | **Status:** AI-assisted preliminary research draft, 14 December 2026.

## Abstract
This prototype examines a simplified vehicle-routing problem with capacity and service-start time windows. A browser-based planner compares a genetic algorithm (GA), ant colony optimization (ACO) and ACO with stagnation-triggered 2-opt. Three hundred seeded solver runs across twenty synthetic scenarios all passed an independent constraint validator. Mean distance reduction against a deliberately unoptimized input-order baseline was approximately 74.5–74.6%; against nearest neighbor the gain was below 0.5%. The hybrid improved on ACO by 0.12% on average. These findings establish functionality in synthetic scenarios but not practical savings or a substantial novel improvement.

## 1. Introduction and literature
Efficient routing can support UN SDG 11.2 (sustainable transport), SDG 12.2 (resource efficiency) and SDG 13 (climate action). The underlying VRPTW is an established optimization problem. Solomon benchmark instances are maintained by SINTEF [4]. Hybrid ACO methods and GA/ACO comparisons already exist [5,6]; our stagnation-triggered reversal is an experimental design variation, not a claim of new mathematical technique. The practical problem is plausible, but local operator demand remains unverified.

## 2. Model and algorithms
Each stop has location (x,y), pickup demand, service duration and earliest/latest service-start times. All vehicles depart from the origin at t=0 and return before a fixed shift horizon. The objective is minimum total Euclidean distance, subject to each stop being visited exactly once, homogeneous vehicle capacity, a maximum number of vehicles, and time windows. A greedy split decoder starts a new vehicle whenever the next stop cannot be appended feasibly. GA uses tournament selection, order crossover and reversal mutation, retaining twelve best candidates. ACO chooses feasible stops probabilistically using pheromones divided by squared distance-plus-constant, evaporates trails and reinforces the best route. Hybrid switches to a sampled within-route 2-opt reversal on alternating evaluations after four non-improving evaluations. The independent replay recomputes distances, timing, loads and coverage. This is a heuristic: an infeasible result does not prove that no valid solution exists.

## 3. Experiment design
See Research-plan.md for exact parameters. 20 synthetic scenarios × 5 seeds × 3 algorithms = 300 runs. All methods share the better of the input-order and nearest-neighbor initial plans. The budget is 60 evaluated candidates per run, not equal CPU time. Benchmarks were executed in a single Node.js process in fixed method order. The data generator and benchmark code are supplied. Scenario-level averages are used for approximate confidence intervals to avoid treating repeated seeds as independent scenarios. No field trial or external benchmark validation took place.

## 4. Results
| Method | Feasible | Reduction vs input order | Approx. 95% CI | Gain vs nearest | Median ms | P95 ms |
|---|---:|---:|---:|---:|---:|---:|
| GA | 100/100 | 74.46% | 69.27–79.64% | 0.02% | 1.16 | 3.01 |
| ACO | 100/100 | 74.60% | 69.55–79.65% | 0.34% | 21.10 | 52.29 |
| Hybrid | 100/100 | 74.63% | 69.56–79.70% | 0.47% | 14.24 | 32.08 |

Hybrid paired mean improvement over ACO: 0.123% across 100 matched runs. Runtime values are exploratory; method order, JIT and workload influence them. Nearest neighbor is already highly effective for the generated data. The large reduction against shuffled input reflects baseline weakness. The ≥18% synthetic baseline hypothesis was met; no material benefit over a competent baseline is demonstrated. No confusion matrix is relevant because this is optimization, not classification. Raw rows are in results.csv, with reproduction seeds, per-run timing, route count, feasibility and savings.

## 5. Economic evaluation
Illustrative ten-vehicle fleet: 400 km/day, 18% reduction assumption, 180 operating days, 10 L/100 km, 23 MDL/L. Avoided distance 12,960 km/year; fuel 1,296 L/year; gross savings 29,808 MDL/year. Assumed initial cost 2,500 MDL and annual cost 600 MDL give net annual savings 29,208 MDL, simple payback 1.03 months and first-year ROI 1,068.32%. Estimated direct CO₂ avoided 3.47 tonnes using assumed 2.68 kg/L. This is a what-if model, not a forecast or measured saving. OptimoRoute's example $49 per driver/month yields $5,880/year for ten drivers; no equivalent-features or FX claim. Prototype software runs locally at zero licensing/hosting charge; development and operational effort are not free.

## 6. Limitations, ethics and conclusion
The scenarios have broad time windows, no road network, no traffic and synthetic distances. They do not measure real school outcomes. Three algorithms are functional and independently checked; the marginal gain suggests adaptive local search is not yet justified by distance savings alone. Future work: test actual route matrices, tighter constraints, established datasets and controlled timing, then quantify local costs. No cloud AI or personal data are required. Generative AI assisted source and research draft preparation; authors must verify, cite and explain their actual work. Do not invent contributions or field observations.

## References
1. UN. SDG 11. https://sdgs.un.org/goals/goal11
2. UN. SDG 12. https://sdgs.un.org/goals/goal12
3. UN. SDG 13. https://sdgs.un.org/goals/goal13
4. SINTEF. Solomon 100-customer VRPTW benchmark. https://www.sintef.no/projectweb/top/vrptw/100-customers/
5. A hybrid ant colony algorithm based on multiple strategies for the vehicle routing problem with time windows (2021). https://doi.org/10.1007/s40747-021-00401-1
6. Research on Vehicle Routing Problem with Time Windows Based on Improved Genetic Algorithm and Ant Colony Algorithm (2025). https://www.mdpi.com/2079-9292/14/4/647
Commercial price reference: https://optimoroute.com/pricing/ (checked 14 December 2026).
