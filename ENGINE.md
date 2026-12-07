# Pickle’s little learning machine

## Shared latent utilities

Each item has a utility `u_i ~ Normal(0, 4)`. Every game contributes a likelihood on this same utility vector. Events, not posterior parameters, are the durable source of truth. On a change, the worker reconstructs the MAP estimate with damped Newton steps and line search, then uses the inverse posterior Hessian as a Laplace Gaussian covariance. Nonlinear distinguishability factors use their actual observed Hessian during inference; positive-definite damping stabilizes optimization. Deterministic perturbations avoid a zero-gradient saddle. Small diagonal stabilization is a numerical safeguard, not additional feedback.

Removed items remain latent nuisance variables when historic feedback mentions them. The output marginalizes them out; it does not throw away information about surviving items. New items get independent priors. Undo removes the last event and replays. Changing an item’s wording retains its identity and feedback. Reset removes all events, not items.

The utility scale is fixed by likelihood temperature and the prior. The prior identifies the otherwise arbitrary global shift. This is a stationary-preference model with noisy observations, not a claim that preferences never change. Contradictions are permitted and can reduce ranking confidence. Repeated intentional identical answers are repeated evidence; there is no artificial confidence bonus.

## Reward-rational observations

A categorical RRC observation uses

`P(response | u) = exp(feature(response) · u) / sum_r exp(feature(r) · u)`.

Its gradient is the expected feature minus the observed feature, and its Hessian is the feature covariance. A single response is not expanded into a pile of independent pairwise votes.

| Game | Joint observation |
| --- | --- |
| Duel / Read Your Mind | Davidson three-outcome tie extension. Logits `[(u_a-u_b)/2, (u_b-u_a)/2, 0]`; conditional on not tying, exactly Bradley–Terry. |
| Tug of War | Five-level ordered logit on the utility difference, thresholds `[-1.8, -.45, .45, 1.8]`. |
| Pick a Winner | Multinomial logit over the displayed alternatives. |
| Best & Worst | One MaxDiff choice over all ordered best/worst pairs, feature `u_best-u_worst`. |
| Mini Ranking | Plackett–Luce: conditional choices without replacement. The factors are a chain-rule likelihood, not independent inferred pairs. |
| Easy Choice | Joint nonlinear RRC choice of the more distinguishable pair (squared gap logits), followed by a conditional tied binary choice in that pair. Distinguishability has a cautious 0.3 power weight. |
| Fix the Machine | A three-position conditional insertion choice for the highlighted item. “About right” supports the middle placement, not equality with both neighbors. |
| Draw the Line / Save Two | One subset-choice likelihood conditional on group size, with utility equal to the sum of selected utilities. No order within a group is asserted. |
| Mind the Gap | Joint centered Gaussian spatial measurement in an orthonormal Helmert basis. Distances and order both matter. |
| Tier List | Ordered logistic categories on each item’s utility, with fixed shared thresholds `[-1,0,1]`. Same-tier items have no internally asserted order. |
| Spend Your Coins | Joint centered logistic-normal allocation measurement, with a half-coin pseudocount to allow zero allocations. Helmert contrasts avoid treating correlated pair differences as independent. |
| Find Its Place | Conditional RRC choice among insertion positions, using normalized target/reference contrast features. Reference order is an estimate and is never separately recorded as user evidence. |

Spatial and allocation noise precisions are fixed at 0.8 and 0.65, respectively. Thresholds, noise scales, choice temperatures, and the prior are modeling assumptions, not fitted psychometric constants. Continuous games are informative but do not reveal a precise, universally calibrated cardinal importance scale.

Manual ranking arrows create a directional preference event. A drag creates conditional insertion feedback against nearby references (up to six), not a full new ranking of untouched references. Manual events update beliefs but are excluded from game-count and response-time statistics.

## Response timing

Only response duration is recorded. There are no pointer trajectories, keystroke logs, analytics, or attention tracking. Timing uses a monotonic clock while the game is visible. Navigation/visibility interruptions mark timing untrusted; untrusted durations never contribute preference-strength evidence.

For appropriate binary responses, a weak conditional drift-diffusion first-passage likelihood supplements the choice. With symmetric boundaries `±a`, diffusion noise one, and drift `v`, its drift-dependent density is proportional to

`cosh(a*v) * exp(-t*v²/2)`.

Pickle uses `a=.5`, a broad fixed nondecision allowance of 500 ms, a 2.2-second time scale, and a 0.1 power likelihood. Durations outside 800–12,000 ms and ties are excluded. Drift-independent terms cancel for inference. This is deliberately conservative: reading speed and interruption remain confounds, and the app does not claim to infer a user-specific DDM boundary or nondecision-time distribution.

Other games’ durations influence cost only. Cost is a shrinkage estimate of observed durations toward a three-observation game-specific prior. Very short or interrupted-length durations do not update that estimate.

## Greedy cost-sensitive active learning

For each enabled eligible game, propose two small item sets. Candidates combine uncertain rank positions, nearby standardized utility differences, and seeded exploration. For each candidate:

1. Generate possible discrete responses (all winner, tie, strength, best/worst, subset, insertion, and small-ranking responses). Continuous/category-rich games use representative response quadrature rather than exhaustive enumeration.
2. Integrate predictive response probabilities over 24 common seeded Gaussian posterior samples. This is an approximation to the posterior predictive, not a plug-in point probability.
3. Make a one-step local Gaussian posterior update for each response. Use Woodbury covariance updates and a Newton mean shift; nonlinear distinguishability uses positive-semidefinite Fisher curvature for this lookahead.
4. Compute expected normalized Kendall confidence after the response, then subtract current confidence. This is the estimated reduction in expected ranking error, in percentage points, clipped at zero when local approximation predicts harm.
5. Divide gain plus a small exploration floor by square-root expected duration (a time/effort compromise), multiply by the user’s preference weight and a recent-repeat penalty, then apply bounded seeded jitter.

Choose the highest-scoring candidate. Disabled games are never proposed. Costs, response quadrature, local Laplace updates, and limited candidate sampling make this an approximate greedy one-step policy, not an exact global optimum, mutual-information-only selector, rigid stage system, or POMDP solver. Reported usefulness is the actual predicted gain at selection, not a fabricated measured benefit. Undo, skip and changing game settings reselect without adding preference evidence.

## Confidence and rank uncertainty

For each pair,

`P(current estimated order is correct) = Phi(|mu_i-mu_j| / sqrt(C_ii+C_jj-2*C_ij))`.

Average over all pairs for Bayesian expected Kendall accuracy. Display `100 * (2 * accuracy - 1)`: 0% is the uninformed 50% baseline; 100% is limiting certainty. This is **not** the probability that the entire ranking is exactly correct. It is not forced to rise, rounded-up, or smoothed with a monotonic progress rule. Fewer than two active items display 0%.

Item rank means, standard deviations, and exact-position frequencies come from 384 reproducible joint posterior samples. Ranking ranges show mean rank ± one standard deviation, rounded and clipped to valid positions. They are rough uncertainty ranges, not simultaneous credible intervals or importance scores.

Confidence history records the actual model estimate after a submitted event. Adding items immediately changes current confidence; past points retain their historical meaning. Imported complete sessions retain historical statistics but replay their posterior from events.

## Verification and limitations

`bun test` exercises posterior direction, contradictory and tied feedback, exact baseline, covariance-aware Kendall confidence, every observation family, analytic derivatives, deterministic replay, additions/removals, undo semantics, disabled games, import/export, and simulated stochastic users with known utilities. The simulation requires substantial improvement over an uninformed ranking and a bounded pairwise calibration gap, not merely increasing displayed confidence.

`bun run test:browser` exercises all fourteen interfaces, manual feedback, skip/undo, list management, JSON export/import, persistence, escaped arbitrary item text, dark/mobile layouts, and a real service-worker-controlled offline reload including worker inference. It also checks for external runtime requests. Screenshots are generated for visual review.

Laplace is a single-Gaussian approximation. Highly nonlinear, multimodal, inconsistent, or changing preferences can make it overconfident or miss a mode. The fixed psychometric scales are not user-calibrated. Finite response quadrature is especially coarse for allocations, tiers, and spatial feedback. No empirical human-user calibration study has been performed. These limits should motivate careful future evaluation, not extra UI complexity or claims of exact certainty.
