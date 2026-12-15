# Project Kompas: user acceptance testing report

23 October 2026, prepared by the head of support with the supplier Tikeo

## Summary

We tested 142 scenarios in all four countries. 136 passed; we found a bug in six. **Critical bugs: 0.** We recommend going live as planned on 2 November.

## Bugs found

Severity: critical = the system cannot be used, medium = a function does not work, but there is a workaround or it affects only a small part of the work, low = cosmetic defect.

| Bug | Severity | Country | Description | Status |
|---|---|---|---|---|
| BUG-41 | low | CZ | Accented characters in some names are displayed incorrectly in the e-mail signature. | Fixed in test, to be deployed 30 Oct. |
| BUG-43 | low | all | Sorting tickets by date in the agent overview is reversed. | To be fixed in the next release on 13 Nov. |
| BUG-44 | medium | SK | Exporting the weekly report to Excel does not work; the alternative export to CSV does. | To be fixed in the next release on 13 Nov. |
| BUG-47 | medium | HU | Searching for an order returns no result for orders in HUF. Affects all orders from the Hungarian e-shop. | To be fixed in the next release on 13 Nov. |
| BUG-48 | low | PL | Typo in two reply templates. | Fixed, to be deployed 30 Oct. |
| BUG-49 | medium | all | Alerts about an approaching reply deadline arrive one hour late (daylight saving time). | To be fixed in the next release on 13 Nov. |

## Note

Agents use order search by order number in about two thirds of tickets, mainly for complaints and delivery queries.
