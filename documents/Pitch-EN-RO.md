# Three-minute demonstration outline — draft to rehearse

## English
Hello, our project is RouteOptima, a prototype for sustainable school transport planning. It addresses Sustainable Development Goals 11, 12 and 13. The problem we investigate is unnecessary travel distance in vehicle routing, which can increase fuel consumption and costs.

Our research question is whether an adaptive ant colony algorithm with 2-opt can reduce route distance while respecting all pickup constraints. Here is the planner: we choose a scenario, a vehicle capacity and an algorithm. Each colored line is a vehicle route; the system checks that every stop is served exactly once, that capacity and pickup windows are respected, and that the vehicle returns on time. The map is schematic, not a real street map.

We compared GA, ACO and our hybrid method across 20 synthetic scenarios and five seeds, totaling 300 runs. All plans were feasible. The hybrid reduced distance by 74.63% against an unoptimized input order, but this is a weak baseline. Compared with nearest neighbor, the improvement was only 0.47%; compared with ACO, only 0.12%. This is important because it prevents us from overstating our results.

The impact calculator translates a chosen distance reduction into potential fuel savings, costs and emissions. These are projections, not measured school savings. Our next step is to validate the approach against anonymized real school routes and established benchmarks. Thank you.

## Română
Bună ziua! Proiectul nostru se numește RouteOptima, un prototip pentru planificarea transportului școlar sustenabil. El contribuie la obiectivele de dezvoltare durabilă 11, 12 și 13. Problema studiată este distanța parcursă inutil în planificarea rutelor, care poate crește consumul de combustibil și costurile.

Întrebarea noastră de cercetare este dacă un algoritm adaptiv de tip Ant Colony Optimization, combinat cu 2-opt, poate reduce distanța păstrând toate constrângerile. În aplicație alegem un scenariu, capacitatea vehiculelor și algoritmul. Fiecare linie colorată reprezintă o rută. Sistemul verifică vizitarea fiecărei stații o singură dată, capacitatea, intervalele orare și întoarcerea la punctul de plecare. Harta este schematică, nu o hartă stradală reală.

Am comparat algoritmul genetic, ACO și metoda hibridă în 20 de scenarii sintetice, cu cinci semințe aleatoare pentru fiecare, în total 300 de rulări. Toate soluțiile au respectat constrângerile. Reducerea distanței față de ordinea inițială neoptimizată a fost de 74,63%, dar aceasta este o referință slabă. Față de metoda celui mai apropiat vecin, îmbunătățirea a fost doar 0,47%, iar față de ACO doar 0,12%. Rezultatele nu trebuie exagerate.

Calculatorul de impact estimează consumul de combustibil, economiile și emisiile evitate. Acestea sunt estimări, nu economii măsurate în teren. Următorul pas este validarea pe trasee școlare anonimizate și seturi de date standard. Vă mulțumim!

## Likely jury questions
- Why not Google Maps? This prototype studies constrained optimization algorithms, not live navigation.
- Why such high savings? Shuffled input order is deliberately weak; nearest-neighbor comparison is far more informative.
- Is it novel? The tested stagnation rule is a variation; significant novelty or superiority has not been established.
- Are results reproducible? Yes: Node scripts and seeds are included; timing is machine dependent.
- What did each student implement? Answer with actual personal work only; disclose AI assistance.
