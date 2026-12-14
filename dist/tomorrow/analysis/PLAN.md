# The First Tomorrow · design note

Predictions recorded before the full population sweep. This is an exploratory computational experiment, without an external preregistration.

A single binary trace is available, initially switched off. Its update is arbitrary and heritable. Every decision uses the trace, with no simultaneous access to the incoming signal. No spatial, signed-flow or gravitational dynamics are simulated.

1. At copy probabilities 0.100 and 0.900, a two-bit predictor can achieve 90% accuracy in either world. Current position alone gives no advantage. The one-bit ceiling should differ — around 68.18% and 60.53% respectively. See THEORY.md for an independent check of the candidate formula.
2. At upkeep 0.140 per guess the best one-bit solution could return more net food than a constant strategy in the 0.100 world and less in the 0.900 world. Predict more selected one-bit strategies with positive theoretical profit at p = 0.100. The percentage of populations reaching this solution is an empirical result.
3. Compare the last population’s most common genome before testing (earliest individual resolves ties) to its memory-clamped twin, keeping the same signaling cost and same 512 unseen outcomes. Also compare its mean net reward to a free always-left policy with expected reward 0.5. Treat one population as one replicate. Keep failed runs. Use all 100 replicates in each parameter cell. The midpoint p = 0.5 is the chance control.
4. The available memory architecture is fixed. Selection can recruit it or ignore it. Prediction and history dependence are separate from subjective experience.
