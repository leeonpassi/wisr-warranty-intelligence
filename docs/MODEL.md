# Synthetic model replay

Raw Llama 3.2 results before WISR evidence checks. Three passes reuse the same 60 holdout notes. Each slice has 15 examples from three phrase families. Wilson intervals describe individual notes and do not account for related wording.

| Run | Supported precision (95%) | Recall (95%) | Negated positives | Invalid | Median ms | Gate |
|---|---|---|---|---|---|---|
| 0 | 9/9 (70.1%–100.0%) | 9/15 (35.7%–80.2%) | 0 | 0 | 1015.0 | hold |
| 1 | 8/8 (67.6%–100.0%) | 8/15 (30.1%–75.2%) | 0 | 0 | 829.5 | hold |
| 2 | 9/9 (70.1%–100.0%) | 9/15 (35.7%–80.2%) | 0 | 0 | 704.5 | hold |

Label or quote changed across runs for 23/60 holdout notes. The keyword rule produced 10 true positives among 45 positive guesses and 15 negated positives.

Example error in run 0. “After transport. Pump impeller cannot rotate under bench testing.” was labeled negated. Expected confirmed.
