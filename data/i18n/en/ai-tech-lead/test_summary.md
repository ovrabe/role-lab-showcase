# Summary of the request routing test

Prepared by: Tom, developer in the AI team. The test ran on 9–11 November 2026.

We ran each variant on the same 400 requests from October. Support staff had routed them by hand into five queues beforehand; we take their routing as correct. We calculated the monthly price for the current volume, about 12,000 requests a month.

| Variant | Description | Overall accuracy | Price per month |
|---|---|---|---|
| A | Large general model | 90.5% | €568 |
| B | Small fine-tuned model | 94.3% | €156 |
| C | Small model with keyword rules | 91.5% | €164 |

## Recommendation

I propose variant B. It has the highest accuracy and is the cheapest, so we will also save compared with today's manual routing. The breakdown by category is in the results file.
