# Synthetic hot-cohort replay

One local Node process and in-memory Glide fixture. Each dataset contains 80% prelinked CP-417 rows, copied from a qualifying batch with unique test IDs and a one-dollar cost. Timings exclude seeding and deployment. They are not ServiceNow SLAs.

| Claims | In cohort | Scan ms | Calculation ms | Drift in cents |
|---:|---:|---:|---:|---:|
| 1000 | 800 | 5 | 22 | 0 |
| 10000 | 8000 | 34 | 169 | 0 |
| 100000 | 80000 | 457 | 2729 | 0 |
