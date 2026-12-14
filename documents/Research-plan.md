# Research plan — RouteOptima
**Category:** III. Information Technology | **Authors:** [Student A], [Student B] | **Institution:** [Confirm] | **Grade:** [Confirm]

## Question and hypothesis
Can an adaptive ACO + 2-opt method reduce total distance by ≥18% relative to an input-order baseline while respecting capacity, pickup windows, complete coverage and shift return? Exploratory comparison: quantify distance and runtime versus nearest neighbor, GA and plain ACO. The 18% threshold was proposed in the initial design; the protocol was not formally preregistered.

## Variables and procedure
Independent variable: method. Dependent variables: distance, feasibility, runtime, vehicle count. Controls: same stop set, capacity, constant speed, horizon, seed and 60 candidate evaluations (including common initialization). Twenty deterministic scenarios: five each at 50/100/150/200 stops, generated with seeds 100–119; five solver seeds each. Dataset families include uniform, clustered and mixed locations. Demand 1–3; ready 0–29 min; due 240–359 min; service 1 min; 10 vehicles; capacity ceil(total demand/7); 40 km/h and 360-minute shift. Record every run, including failures. Independent replay validates constraints. Report per-scenario mean and approximate t interval over 20 scenario means, and paired comparisons with ACO. Candidate evaluations do not equal CPU budgets.

## Field validation (not completed)
Obtain teacher permission and an operator's anonymized stop coordinates, existing route order, actual travel distances, passenger counts and time restrictions. Remove names/addresses. Compare to realistic baseline with road distances, review results with operator; collect usability feedback if permitted. Never share pupils' identifying data. External Solomon benchmark is a proposed second validation stage, not part of current measured results.

## Economics
Use actual operating days, fuel consumption, fuel price and implementation/maintenance quotes. Compare annual net savings, payback and first-year ROI, clearly separating estimates from observed measurements. The default app values are illustrative only.

## Risk and responsible AI
No physical devices or external AI services. Generated code and documentation must be reviewed and disclosed; no personal information. Do not represent the prototype as a routing safety or navigation tool. Report negative results and known prior art.
